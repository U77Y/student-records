import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db';
import { requireAuth, requirePermission } from '../middleware/auth';

export const certificatesRouter=Router();
const typeSchema=z.enum(['certificate','transcript','statement_of_results']);
const idSchema=z.string().uuid();

certificatesRouter.get('/templates',requireAuth,requirePermission('certificates.templates.manage'),async(req,res,next)=>{
  try{
    const rows=await pool.query(
      `SELECT t.id,t.certificate_type,t.department_id,d.code AS department_code,d.name AS department_name,
              t.clearance_name,t.sort_order,t.is_active
       FROM certificate_clearance_templates t
       JOIN departments d ON d.id=t.department_id AND d.institution_id=t.institution_id
       WHERE t.institution_id=$1 ORDER BY t.certificate_type,t.sort_order,d.name,t.clearance_name`,
      [req.session.user!.institutionId]
    );
    res.json({templates:rows.rows});
  }catch(error){next(error);}
});

const templateSchema=z.object({
  certificateType:typeSchema,departmentId:idSchema,
  clearanceName:z.string().trim().min(2).max(120),sortOrder:z.number().int().min(0).max(1000).default(0)
}).strict();
certificatesRouter.post('/templates',requireAuth,requirePermission('certificates.templates.manage'),async(req,res,next)=>{
  const parsed=templateSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'INVALID_CLEARANCE_TEMPLATE'});
  const actor=req.session.user!;
  try{
    const created=await pool.query(
      `INSERT INTO certificate_clearance_templates
       (institution_id,certificate_type,department_id,clearance_name,sort_order,created_by)
       VALUES($1,$2,$3,$4,$5,$6)
       RETURNING id,certificate_type,department_id,clearance_name,sort_order,is_active`,
      [actor.institutionId,parsed.data.certificateType,parsed.data.departmentId,
       parsed.data.clearanceName,parsed.data.sortOrder,actor.id]
    );
    await pool.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'certificate.clearance_template.created','certificate_clearance_template',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,created.rows[0].id,JSON.stringify(parsed.data)]
    );
    res.status(201).json({template:created.rows[0]});
  }catch(error:any){
    if(error.code==='23503')return res.status(404).json({error:'DEPARTMENT_NOT_FOUND'});
    if(error.code==='23505')return res.status(409).json({error:'CLEARANCE_TEMPLATE_ALREADY_EXISTS'});
    next(error);
  }
});

certificatesRouter.get('/requests',requireAuth,requirePermission('certificates.requests.read'),async(req,res,next)=>{
  const actor=req.session.user!;
  try{
    const studentOnly=actor.roleCodes.includes('student');
    const rows=await pool.query(
      `SELECT r.id,r.student_id,s.nemahai_student_id,s.registration_number,
              concat_ws(' ',s.first_name,s.middle_name,s.last_name) AS student_name,
              r.certificate_type,r.status,r.external_status,r.nactvet_reference,
              r.created_at,r.updated_at,
              COUNT(c.id)::int AS clearance_count,
              COUNT(c.id) FILTER(WHERE c.status='cleared')::int AS cleared_count
       FROM certificate_requests r
       JOIN student_records s ON s.id=r.student_id AND s.institution_id=r.institution_id
       LEFT JOIN certificate_clearances c ON c.request_id=r.id AND c.institution_id=r.institution_id
       WHERE r.institution_id=$1 AND ($2::boolean=FALSE OR r.student_id=$3)
       GROUP BY r.id,s.id ORDER BY r.created_at DESC LIMIT 200`,
      [actor.institutionId,studentOnly,actor.studentId||null]
    );
    res.json({requests:rows.rows});
  }catch(error){next(error);}
});

const requestSchema=z.object({
  studentId:idSchema,certificateType:typeSchema,
  requestReason:z.string().trim().max(500).optional().default('')
}).strict();
certificatesRouter.post('/requests',requireAuth,requirePermission('certificates.requests.create'),async(req,res,next)=>{
  const parsed=requestSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'INVALID_CERTIFICATE_REQUEST'});
  const actor=req.session.user!;
  if(actor.roleCodes.includes('student')&&actor.studentId!==parsed.data.studentId)
    return res.status(403).json({error:'STUDENT_MAY_ONLY_REQUEST_OWN_DOCUMENTS'});
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    const templates=await client.query(
      `SELECT id,department_id,clearance_name FROM certificate_clearance_templates
       WHERE institution_id=$1 AND certificate_type=$2 AND is_active=TRUE
       ORDER BY sort_order,created_at,id`,
      [actor.institutionId,parsed.data.certificateType]
    );
    if(!templates.rowCount){await client.query('ROLLBACK');return res.status(409).json({error:'CLEARANCE_TEMPLATE_NOT_CONFIGURED'});}
    const student=await client.query(
      'SELECT id FROM student_records WHERE id=$1 AND institution_id=$2',
      [parsed.data.studentId,actor.institutionId]
    );
    if(!student.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'STUDENT_NOT_FOUND'});}
    const request=await client.query(
      `INSERT INTO certificate_requests(institution_id,student_id,certificate_type,request_reason,requested_by)
       VALUES($1,$2,$3,$4,$5) RETURNING id,status,created_at`,
      [actor.institutionId,parsed.data.studentId,parsed.data.certificateType,parsed.data.requestReason||null,actor.id]
    );
    const requestId=request.rows[0].id;
    for(const template of templates.rows){
      const clearance=await client.query(
        `INSERT INTO certificate_clearances(institution_id,request_id,template_id,department_id,clearance_name)
         VALUES($1,$2,$3,$4,$5) RETURNING id`,
        [actor.institutionId,requestId,template.id,template.department_id,template.clearance_name]
      );
      await client.query(
        `INSERT INTO certificate_request_events(institution_id,request_id,clearance_id,event_type,to_status,actor_user_id,details)
         VALUES($1,$2,$3,'clearance.created','pending',$4,$5::jsonb)`,
        [actor.institutionId,requestId,clearance.rows[0].id,actor.id,JSON.stringify({departmentId:template.department_id,clearanceName:template.clearance_name})]
      );
    }
    await client.query(
      `INSERT INTO certificate_request_events(institution_id,request_id,event_type,to_status,actor_user_id,details)
       VALUES($1,$2,'request.created','clearance_pending',$3,$4::jsonb)`,
      [actor.institutionId,requestId,actor.id,JSON.stringify({studentId:parsed.data.studentId,certificateType:parsed.data.certificateType})]
    );
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'certificate.request.created','certificate_request',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,requestId,JSON.stringify({studentId:parsed.data.studentId,certificateType:parsed.data.certificateType,clearanceCount:templates.rowCount})]
    );
    await client.query('COMMIT');
    res.status(201).json({request:{...request.rows[0],clearanceCount:templates.rowCount}});
  }catch(error){await client.query('ROLLBACK').catch(()=>undefined);next(error);}
  finally{client.release();}
});

certificatesRouter.get('/requests/:id',requireAuth,requirePermission('certificates.requests.read'),async(req,res,next)=>{
  const id=idSchema.safeParse(req.params.id);if(!id.success)return res.status(400).json({error:'INVALID_CERTIFICATE_REQUEST_ID'});
  const actor=req.session.user!;
  try{
    const result=await pool.query(
      `SELECT r.*,s.nemahai_student_id,s.registration_number,
              concat_ws(' ',s.first_name,s.middle_name,s.last_name) AS student_name
       FROM certificate_requests r JOIN student_records s ON s.id=r.student_id AND s.institution_id=r.institution_id
       WHERE r.id=$1 AND r.institution_id=$2 AND ($3::boolean=FALSE OR r.student_id=$4)`,
      [id.data,actor.institutionId,actor.roleCodes.includes('student'),actor.studentId||null]
    );
    if(!result.rowCount)return res.status(404).json({error:'CERTIFICATE_REQUEST_NOT_FOUND'});
    const clearances=await pool.query(
      `SELECT c.id,c.department_id,d.code AS department_code,d.name AS department_name,
              c.clearance_name,c.status,c.reviewed_by,c.reviewed_at,c.notes
       FROM certificate_clearances c JOIN departments d ON d.id=c.department_id AND d.institution_id=c.institution_id
       WHERE c.request_id=$1 AND c.institution_id=$2 ORDER BY d.name,c.clearance_name`,
      [id.data,actor.institutionId]
    );
    const events=await pool.query(
      `SELECT id,event_type,from_status,to_status,actor_user_id,details,created_at
       FROM certificate_request_events WHERE request_id=$1 AND institution_id=$2 ORDER BY created_at,id`,
      [id.data,actor.institutionId]
    );
    res.json({request:result.rows[0],clearances:clearances.rows,events:events.rows});
  }catch(error){next(error);}
});

const clearanceReviewSchema=z.object({decision:z.enum(['cleared','hold']),notes:z.string().trim().min(5).max(1000)}).strict();
certificatesRouter.post('/requests/:id/clearances/:clearanceId/review',requireAuth,requirePermission('certificates.clearance.review'),async(req,res,next)=>{
  const id=idSchema.safeParse(req.params.id),clearanceId=idSchema.safeParse(req.params.clearanceId),parsed=clearanceReviewSchema.safeParse(req.body);
  if(!id.success||!clearanceId.success||!parsed.success)return res.status(400).json({error:'INVALID_CLEARANCE_REVIEW'});
  const actor=req.session.user!,client=await pool.connect();
  try{
    await client.query('BEGIN');
    const target=await client.query(
      `SELECT c.id,c.status,c.department_id,r.status AS request_status
       FROM certificate_clearances c JOIN certificate_requests r
         ON r.id=c.request_id AND r.institution_id=c.institution_id
       JOIN user_departments ud ON ud.department_id=c.department_id AND ud.institution_id=c.institution_id AND ud.user_id=$4
       WHERE c.id=$1 AND c.request_id=$2 AND c.institution_id=$3 FOR UPDATE OF c,r`,
      [clearanceId.data,id.data,actor.institutionId,actor.id]
    );
    if(!target.rowCount){await client.query('ROLLBACK');return res.status(403).json({error:'CLEARANCE_NOT_ASSIGNED_TO_YOUR_DEPARTMENT'});}
    if(['approved','submitted_to_nactvet','verified','rejected','cancelled'].includes(target.rows[0].request_status)){
      await client.query('ROLLBACK');return res.status(409).json({error:'CERTIFICATE_REQUEST_IS_LOCKED'});
    }
    const previous=target.rows[0].status;
    const updated=await client.query(
      `UPDATE certificate_clearances SET status=$1,reviewed_by=$2,reviewed_at=NOW(),notes=$3
       WHERE id=$4 RETURNING id,status,reviewed_at`,
      [parsed.data.decision,actor.id,parsed.data.notes,clearanceId.data]
    );
    await client.query(
      `INSERT INTO certificate_request_events(institution_id,request_id,clearance_id,event_type,from_status,to_status,actor_user_id,details)
       VALUES($1,$2,$3,'clearance.reviewed',$4,$5,$6,$7::jsonb)`,
      [actor.institutionId,id.data,clearanceId.data,previous,parsed.data.decision,actor.id,JSON.stringify({notes:parsed.data.notes})]
    );
    const remaining=await client.query(
      `SELECT COUNT(*)::int AS total,COUNT(*) FILTER(WHERE status='cleared')::int AS cleared
       FROM certificate_clearances WHERE request_id=$1 AND institution_id=$2`,
      [id.data,actor.institutionId]
    );
    const nextStatus=remaining.rows[0].total>0&&remaining.rows[0].total===remaining.rows[0].cleared?'cleared':'clearance_pending';
    await client.query('UPDATE certificate_requests SET status=$1,updated_at=NOW() WHERE id=$2',[nextStatus,id.data]);
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'certificate.clearance.reviewed','certificate_clearance',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,clearanceId.data,JSON.stringify({requestId:id.data,decision:parsed.data.decision,notes:parsed.data.notes})]
    );
    await client.query('COMMIT');res.json({clearance:updated.rows[0],requestStatus:nextStatus});
  }catch(error){await client.query('ROLLBACK').catch(()=>undefined);next(error);}
  finally{client.release();}
});

certificatesRouter.post('/requests/:id/approve',requireAuth,requirePermission('certificates.requests.approve'),async(req,res,next)=>{
  const id=idSchema.safeParse(req.params.id);if(!id.success)return res.status(400).json({error:'INVALID_CERTIFICATE_REQUEST_ID'});
  const actor=req.session.user!,client=await pool.connect();
  try{
    await client.query('BEGIN');
    const request=await client.query(
      'SELECT status FROM certificate_requests WHERE id=$1 AND institution_id=$2 FOR UPDATE',
      [id.data,actor.institutionId]
    );
    if(!request.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'CERTIFICATE_REQUEST_NOT_FOUND'});}
    if(request.rows[0].status!=='cleared'){await client.query('ROLLBACK');return res.status(409).json({error:'ALL_REQUIRED_CLEARANCES_MUST_BE_CLEARED'});}
    await client.query(
      'UPDATE certificate_requests SET status=\'approved\',approved_by=$1,approved_at=NOW(),updated_at=NOW() WHERE id=$2',
      [actor.id,id.data]
    );
    await client.query(
      `INSERT INTO certificate_request_events(institution_id,request_id,event_type,from_status,to_status,actor_user_id)
       VALUES($1,$2,'request.approved','cleared','approved',$3)`,
      [actor.institutionId,id.data,actor.id]
    );
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id)
       VALUES($1,$2,'certificate.request.approved','certificate_request',$3)`,
      [actor.institutionId,actor.id,id.data]
    );
    await client.query('COMMIT');res.json({status:'approved',approvedBy:actor.id});
  }catch(error){await client.query('ROLLBACK').catch(()=>undefined);next(error);}
  finally{client.release();}
});

const submitSchema=z.object({nactvetReference:z.string().trim().min(3).max(120),notes:z.string().trim().max(1000).optional().default('')}).strict();
certificatesRouter.post('/requests/:id/submit',requireAuth,requirePermission('certificates.requests.submit'),async(req,res,next)=>{
  const id=idSchema.safeParse(req.params.id),parsed=submitSchema.safeParse(req.body);
  if(!id.success||!parsed.success)return res.status(400).json({error:'INVALID_NACTVET_SUBMISSION'});
  const actor=req.session.user!,client=await pool.connect();
  try{
    await client.query('BEGIN');
    const request=await client.query('SELECT status,external_status FROM certificate_requests WHERE id=$1 AND institution_id=$2 FOR UPDATE',[id.data,actor.institutionId]);
    if(!request.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'CERTIFICATE_REQUEST_NOT_FOUND'});}
    const allowed=request.rows[0].status==='approved'||(request.rows[0].status==='submitted_to_nactvet'&&request.rows[0].external_status==='correction_required');
    if(!allowed){await client.query('ROLLBACK');return res.status(409).json({error:'CERTIFICATE_REQUEST_NOT_APPROVED_OR_CORRECTION_REQUIRED'});}
    const from=request.rows[0].status;
    await client.query(
      `UPDATE certificate_requests SET status='submitted_to_nactvet',external_status='pending',
       nactvet_reference=$1,submitted_by=$2,submitted_at=NOW(),external_notes=$3,updated_at=NOW() WHERE id=$4`,
      [parsed.data.nactvetReference,actor.id,parsed.data.notes||null,id.data]
    );
    await client.query(
      `INSERT INTO certificate_request_events(institution_id,request_id,event_type,from_status,to_status,actor_user_id,details)
       VALUES($1,$2,'nactvet.submitted',$3,'submitted_to_nactvet',$4,$5::jsonb)`,
      [actor.institutionId,id.data,from,actor.id,JSON.stringify({nactvetReference:parsed.data.nactvetReference,notes:parsed.data.notes})]
    );
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'certificate.nactvet.submitted','certificate_request',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,id.data,JSON.stringify({nactvetReference:parsed.data.nactvetReference})]
    );
    await client.query('COMMIT');res.json({status:'submitted_to_nactvet',externalStatus:'pending',nactvetReference:parsed.data.nactvetReference});
  }catch(error){await client.query('ROLLBACK').catch(()=>undefined);next(error);}
  finally{client.release();}
});

const externalSchema=z.object({
  externalStatus:z.enum(['verified','rejected','correction_required']),
  notes:z.string().trim().min(5).max(1000)
}).strict();
certificatesRouter.post('/requests/:id/external-status',requireAuth,requirePermission('certificates.external.verify'),async(req,res,next)=>{
  const id=idSchema.safeParse(req.params.id),parsed=externalSchema.safeParse(req.body);
  if(!id.success||!parsed.success)return res.status(400).json({error:'INVALID_NACTVET_STATUS'});
  const actor=req.session.user!,client=await pool.connect();
  try{
    await client.query('BEGIN');
    const request=await client.query(
      'SELECT status,external_status FROM certificate_requests WHERE id=$1 AND institution_id=$2 FOR UPDATE',
      [id.data,actor.institutionId]
    );
    if(!request.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'CERTIFICATE_REQUEST_NOT_FOUND'});}
    if(request.rows[0].status!=='submitted_to_nactvet'){await client.query('ROLLBACK');return res.status(409).json({error:'REQUEST_NOT_SUBMITTED_TO_NACTVET'});}
    const nextStatus=parsed.data.externalStatus==='verified'?'verified':parsed.data.externalStatus==='rejected'?'rejected':'submitted_to_nactvet';
    await client.query(
      `UPDATE certificate_requests SET status=$1,external_status=$2,external_checked_by=$3,
       external_checked_at=NOW(),external_notes=$4,updated_at=NOW() WHERE id=$5`,
      [nextStatus,parsed.data.externalStatus,actor.id,parsed.data.notes,id.data]
    );
    await client.query(
      `INSERT INTO certificate_request_events(institution_id,request_id,event_type,from_status,to_status,actor_user_id,details)
       VALUES($1,$2,'nactvet.status.updated',$3,$4,$5,$6::jsonb)`,
      [actor.institutionId,id.data,request.rows[0].status,nextStatus,actor.id,
       JSON.stringify({externalStatus:parsed.data.externalStatus,notes:parsed.data.notes})]
    );
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'certificate.nactvet.status_updated','certificate_request',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,id.data,JSON.stringify({externalStatus:parsed.data.externalStatus,notes:parsed.data.notes})]
    );
    await client.query('COMMIT');res.json({status:nextStatus,externalStatus:parsed.data.externalStatus});
  }catch(error){await client.query('ROLLBACK').catch(()=>undefined);next(error);}
  finally{client.release();}
});
