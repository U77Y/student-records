# NEMAHAI Reporting, Analytics & Management Dashboard Requirements Discovery Checklist

**Status:** Discovery draft — pending NEMAHAI confirmation and approval.  
**Purpose:** Define institution-wide reporting and management visibility across campuses and departments, with reliable source data, clear definitions and role-based access.  
**Principle:** A dashboard must not imply that a number is accurate, complete or approved unless its source, calculation, freshness and responsible owner are defined.

## 1. Governance and reporting ownership
- [ ] Who owns institutional reporting and approves official report definitions?
- [ ] Who may request, build, review, publish and distribute reports?
- [ ] Which reports are statutory/regulatory, management, operational or departmental?
- [ ] Who signs off figures before they are used for formal decisions?
- [ ] What is the process for correcting a report or disputing a figure?
- [ ] Are reports required at institution, campus, department, programme or cohort level?
- [ ] Define reporting periods (academic year, semester, term, financial year, month) and their approved boundaries.
- [ ] Who maintains a data dictionary and metric catalogue?

## 2. Executive and owner dashboard
- [ ] What decisions should the owner/principal make from the dashboard?
- [ ] Which high-level indicators are essential, and which are informational only?
- [ ] Should the dashboard show institution-wide totals, campus comparisons, trends or exceptions?
- [ ] What period comparisons are needed (current vs previous period, year-on-year)?
- [ ] What warning/exception indicators are useful, and who defines their thresholds?
- [ ] Should the dashboard show pending approvals, overdue tasks, unresolved cases or operational bottlenecks?
- [ ] Which figures require drill-down to authorised underlying records?
- [ ] What should be hidden from executive users because it is sensitive or unnecessary?

## 3. Finance and revenue reporting
- [ ] Confirm approved reports for fees billed, payments received, verified payments, pending verification, rejected transactions, balances and arrears.
- [ ] Define whether amounts are reported by campus, programme, cohort, fee type, payment method and period.
- [ ] Confirm treatment of reversals, refunds, waivers, scholarships, credit notes and adjustments.
- [ ] Define reconciliation status and how unmatched transactions are presented.
- [ ] Confirm expense, procurement commitment, budget and cash/bank reporting requirements.
- [ ] Identify approved accounting source of truth and any required reconciliation with external accounting records.
- [ ] Who approves financial report totals and period closing?
- [ ] Do not treat unverified payments as collected revenue or infer debt from incomplete records.

## 4. Admissions, registry and student population
- [ ] Define applicant counts by application stage, programme, campus and intake.
- [ ] Define offers, acceptances, enrolments, withdrawals, transfers and deferrals.
- [ ] Define active, inactive, completed and other student statuses with approved rules.
- [ ] Define unique-student counting rules to avoid double counting across campuses/programmes.
- [ ] Which demographic or personal breakdowns are justified, lawful and approved?
- [ ] Define document verification and admission decision reporting without exposing unnecessary identity data.
- [ ] Who validates student population figures and registry extracts?

## 5. Academic performance and examination
- [ ] Which indicators are required: attendance, assessment completion, pass/fail, progression, completion and outstanding results?
- [ ] Confirm approved grading, pass, progression and completion rules before calculating rates.
- [ ] Define denominator rules, exclusions, resits, deferred exams and incomplete records.
- [ ] Distinguish draft, moderated, approved and published results.
- [ ] Define reporting by programme, module, campus, cohort and academic period.
- [ ] Who approves academic performance reports and corrections?
- [ ] How should results corrections and historical revisions appear in reports?
- [ ] Do not calculate official pass rates or eligibility from unapproved grading/eligibility rules.

## 6. HR and workforce reporting
- [ ] Which workforce reports are needed (headcount, staff category, department, campus, contract status, vacancies)?
- [ ] Define approved measures for attendance, leave, workload, training and professional credentials.
- [ ] Which HR reports are restricted to HR and authorised management?
- [ ] What aggregation or suppression is required for small groups?
- [ ] Confirm payroll reporting boundaries and source of truth.
- [ ] Who validates HR data and approves workforce reports?

## 7. Procurement, stores, assets and library
- [ ] Define procurement pipeline, requisitions, approvals, purchase orders and delivery reports.
- [ ] Define stock on hand, stock movements, reorder alerts, expiries and stock variance.
- [ ] Define fixed-asset, equipment maintenance, calibration and downtime indicators.
- [ ] Define library collection, circulation, overdue loans and usage reports.
- [ ] Confirm approved valuation, depreciation, reorder and overdue rules before presenting calculated values.
- [ ] Identify confidential supplier, asset or borrower details that must be restricted.

## 8. Student welfare and sensitive reporting
- [ ] Which non-identifying service-volume and response-time measures are useful?
- [ ] Who may access case-level details, and should management dashboards show aggregate counts only?
- [ ] Define minimum group sizes or suppression rules to prevent re-identification.
- [ ] Confirm which safeguarding, counselling, disability, hardship or complaint indicators must never appear in broad dashboards.
- [ ] Define how sensitive records are excluded from general exports and cross-department reports.
- [ ] Who approves welfare reporting and privacy safeguards?
- [ ] Do not create automated diagnoses, risk scores or disciplinary recommendations from welfare data.

## 9. Data definitions, quality and lineage
- [ ] For every metric, record its name, business definition, formula, unit, filters and exclusions.
- [ ] Identify authoritative source tables/modules and the accountable data steward.
- [ ] Define how missing, late, duplicated, conflicting or corrected records are handled.
- [ ] Show data freshness, last successful refresh and reporting-period coverage.
- [ ] Define whether figures are live, periodically refreshed or manually prepared.
- [ ] Record source version, calculation version and generation timestamp for reproducibility.
- [ ] Distinguish zero from unknown, unavailable, not applicable and not yet reported.
- [ ] Define validation checks and sign-off before reports become official.

## 10. Access control and auditability
- [ ] Map every dashboard, metric, drill-down, export and scheduled report to authorised roles.
- [ ] Enforce institution, campus and department scope consistently in both summaries and underlying data.
- [ ] Confirm Owner/Admin/HOD/Staff visibility boundaries and any approved exceptions.
- [ ] Define who can export data and whether export requires approval.
- [ ] Log report generation, filters, exports, sharing, access changes and administrative overrides.
- [ ] Prevent users from inferring restricted information through totals, filters or repeated queries.
- [ ] Define retention and access review for report histories and exported files.
- [ ] Ensure dashboard aggregates do not bypass permissions on source records.

## 11. Visualisation, usability and accessibility
- [ ] Which chart types, tables, summary cards and exception lists help each role?
- [ ] Confirm mobile, desktop, low-bandwidth and print requirements.
- [ ] Define date, campus, department, programme and cohort filters.
- [ ] Ensure every chart has a clear title, unit, period and explanatory definition.
- [ ] Provide accessible alternatives to colour-only indicators.
- [ ] Define English/Kiswahili labels and terminology review.
- [ ] Confirm pagination, search, sorting and large-report behaviour.
- [ ] Avoid misleading axes, unsupported forecasts and decorative metrics without decision value.

## 12. Exports, scheduled reports and distribution
- [ ] Which reports require PDF, CSV, spreadsheet or print output?
- [ ] Define approved templates, branding, footnotes, definitions and confidentiality markings.
- [ ] Who may schedule reports, choose recipients and manage distribution lists?
- [ ] Are email/SMS notifications required, and are provider permissions and costs approved?
- [ ] Define secure delivery, expiry, download controls and handling of forwarded files.
- [ ] Should exports include generation time, filters, source period and data owner?
- [ ] Define controls for spreadsheet formula injection and accidental disclosure.
- [ ] Confirm whether reports can be shared outside NEMAHAI and who authorises this.

## 13. Forecasting, targets and alerts
- [ ] Are forecasts or target tracking actually required, or are historical descriptive reports sufficient?
- [ ] Who sets and approves targets, thresholds and warning levels?
- [ ] What data quality and historical coverage are required before forecasting?
- [ ] How will uncertainty, assumptions and model limitations be displayed?
- [ ] Who validates forecasts before management relies on them?
- [ ] Define alert recipients, escalation, acknowledgement and closure.
- [ ] Do not present projections as actual results or use unvalidated models for high-impact student/staff decisions.

## 14. Testing, acceptance and sign-off
- [ ] Build sample reports using synthetic data and independently checked expected results.
- [ ] Test totals, filters, date boundaries, duplicate handling, rounding and missing data.
- [ ] Test campus/department isolation and role-based drill-down/export permissions.
- [ ] Test sensitive-data suppression and resistance to inference from aggregates.
- [ ] Confirm report performance with realistic record volumes.
- [ ] Obtain Finance, Academic, HR, Registry and other relevant departmental validation.
- [ ] Obtain management approval of metric definitions and official report templates.
- [ ] Record acceptance criteria, unresolved gaps, owners and approval dates.

## 15. Metric catalogue and decision register
For each proposed dashboard metric or report, record:
- Metric/report name and management question answered
- Business definition and calculation formula
- Source module/system and data owner
- Reporting period, filters, dimensions and exclusions
- Refresh frequency and freshness indicator
- Role/campus/department access rules
- Sensitivity classification and export restrictions
- Validation method and approving authority
- Status: proposed, confirmed, tested, approved or retired
- Outstanding assumptions, risks and change history

## Implementation boundary
This document is a discovery checklist, not an approved dashboard specification. It does not define official financial, academic, HR or welfare metrics, thresholds, targets, grading rules, forecasts, access exceptions or reporting schedules. Those must be confirmed by the responsible NEMAHAI departments and management. Dashboard implementation must use validated source data and preserve permissions of the underlying records.

## Acceptance
- Institutional management: ____________________  Date: __________
- Finance representative: _______________________  Date: __________
- Academic/Examinations representative: __________  Date: __________
- Registry representative: _______________________  Date: __________
- HR representative: ____________________________  Date: __________
- ICT/Data governance representative: ____________  Date: __________
