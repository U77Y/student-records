# NEMAHAI Performance, Scalability & Capacity Planning Strategy

**Status:** Proposed performance and capacity-planning strategy — pending NEMAHAI approval; NOT production-ready  
**Version:** 1.0  
**Scope:** Workload discovery, performance engineering, capacity forecasting, scalability options, database and application efficiency, load testing, cost governance and operational capacity reviews for the proposed institution-wide CMIS.

> This document defines a planning and validation approach only. It does not benchmark production, approve infrastructure purchases, select a hosting provider, change application code, provision servers, run load tests, or authorise use of real institutional data. All numerical examples are illustrative unless explicitly confirmed through measurement and institutional approval. Use synthetic data in isolated test environments.

## 1. Purpose and outcomes

Establish a defensible method to estimate, measure and manage the resources needed for a reliable NEMAHAI College Management Information System (CMIS) as users, records, transactions, files and institutional workflows grow.

The strategy aims to:
- translate real departmental workloads into measurable performance requirements;
- identify critical user journeys and peak-demand periods;
- size compute, memory, database, storage, network and background processing from evidence;
- define scalable architecture options without premature complexity;
- establish performance baselines, service objectives and capacity thresholds;
- prevent slow reports, imports, exports or background jobs from degrading critical workflows;
- manage cost, operational complexity, resilience and growth together;
- define repeatable load, stress, endurance and recovery testing with clear acceptance criteria.

Performance is a business requirement as well as a technical property. Fast page rendering alone is not sufficient if payment recording, result publication, student lookup or audit persistence is slow or unreliable.

## 2. Current baseline and scope boundary

The repository README describes a browser-based frontend test prototype. Demo data is held in browser localStorage; the README states there is no server/database and that the prototype is not a secure live college information system. The PostgreSQL-related repository documents describe a target backend and migration/backup procedures, but they do not establish a production workload, deployed topology, measured database size, hosting capacity or production traffic profile.

Therefore:
- no current production throughput, concurrent-user count, latency baseline or capacity figure is known from this repository;
- the previously discussed campus/student context is not a measured workload model;
- CI migration smoke tests are not performance benchmarks;
- a local browser demonstration is not evidence of multi-user scalability;
- no specific hosting tier, CPU/RAM allocation, database plan or monthly cost is approved here.

All estimates remain provisional until NEMAHAI confirms its operating model and representative synthetic load tests validate the design.

## 3. Planning principles

1. **Measure before sizing:** use observed workload and reproducible tests rather than guesswork.
2. **User-journey focus:** measure end-to-end business tasks, not only server response.
3. **Peak-aware design:** size for realistic bursts and critical academic/financial periods.
4. **Headroom with rationale:** reserve capacity for bursts, maintenance and growth; avoid unexplained overprovisioning.
5. **Scale the bottleneck:** add capacity only where evidence identifies a limiting resource.
6. **Protect correctness:** performance optimisations must preserve tenant isolation, financial integrity, academic provenance and audit durability.
7. **Cost transparency:** compare total cost of ownership, not only advertised compute price.
8. **Graceful degradation:** preserve critical workflows when optional reporting or background services are overloaded.
9. **Operational simplicity:** prefer the simplest architecture that meets approved requirements.
10. **Revalidate continuously:** capacity assumptions expire as usage and functionality change.

## 4. Workload discovery and demand model

Collect workload data with department owners before final sizing. Record both average demand and peak patterns. Candidate dimensions include:

- active student records, staff accounts and authorised external accounts;
- user counts by role, department and campus;
- concurrent sessions and simultaneous requests during busy periods;
- admissions, registration and course/enrolment activity;
- payment entries, verification decisions, finance searches and statement/report generation;
- marks entry, moderation, bulk imports, result approval and publication;
- HR, procurement, stores, asset and administration transactions;
- file uploads/downloads, scans, attachments and evidence retention;
- dashboard queries, CSV imports/exports and scheduled reports;
- notification volume and background job throughput if those features are approved;
- audit/security event volume and retention requirements;
- integrations and external dependency rate limits, if confirmed.

For each workflow capture frequency, peak window, typical and worst-case payload size, number of records processed, acceptable completion time, concurrency, failure impact and whether the action is interactive or asynchronous.

Do not assume every registered student is concurrently online. Do not size from total enrolment alone. Equally, do not use an average daily request rate to represent an examination-result publication burst.

## 5. Critical user journeys and performance budgets

Agree measurable budgets with process owners for critical journeys. Candidate journeys include:

- sign-in and session establishment;
- student lookup and profile view;
- student registration and record correction;
- payment entry and finance verification workflow;
- fee balance and transaction history lookup;
- marks entry, moderation and result publication;
- certificate request tracking and internal clearance;
- staff/HR record lookup;
- procurement request and stock movement;
- management dashboard and routine reports;
- CSV import/export and document upload/download.

Define end-to-end timing from user action to visible confirmation, including network, API, database, queue and rendering time. Separate interactive acknowledgement from completion of a long-running task. A queued import must clearly show that processing is pending rather than report false completion.

NEMAHAI must approve numerical budgets after user research and testing. Do not invent universal latency targets or promise that every workflow will complete within an arbitrary number of seconds.

## 6. Peak periods and demand scenarios

Build workload scenarios around the institution's real calendar and operating practices. Candidate periods include:
- admissions and new-student registration;
- start-of-semester course registration;
- fee deadlines and payment-verification peaks;
- examination preparation and eligibility checks;
- marks submission, moderation and result publication;
- certificate-clearance periods and transcript-related requests;
- end-of-term reporting and management reviews;
- payroll, procurement and stock-count periods where those modules are approved.

For each scenario estimate concurrent users, request mix, batch sizes, file volumes, report complexity and external dependency load. Validate assumptions with staff from both campuses and all in-scope departments. Record the source and confidence of each estimate.

Include abnormal scenarios such as users reconnecting after network outage, retry storms after provider recovery, large imports, a report running alongside examinations, and simultaneous backups and routine workloads.

## 7. Capacity dimensions and resource model

Capacity planning must cover the full service path, not only application CPU:

| Dimension | Signals / sizing inputs | Common constraint |
|---|---|---|
| CPU | utilisation, run queue, request CPU time | application workers, report generation, compression |
| Memory | resident memory, heap, cache, swap/OOM events | concurrency, unbounded results, worker leaks |
| Database | connections, query time, locks, IOPS, cache hit trends | slow queries, contention, connection exhaustion |
| Storage | data growth, IOPS, latency, free space, inode use | uploads, indexes, WAL, logs and backups |
| Network | bandwidth, latency, packet loss, transfer size | campus links, uploads and remote access |
| Application pool | active/queued requests, worker saturation | thread/process limits and long requests |
| Queue/worker | depth, oldest age, throughput, retries | imports, exports, notifications, scheduled jobs |
| External services | latency, rate limits, availability | payment, identity, email or other confirmed providers |
| Telemetry | event rate, retention, ingestion lag | verbose logs, traces, audit volume |

Maintain separate estimates for production data, indexes, WAL/transaction logs, temporary working space, backups, uploaded files, audit events and operational telemetry. Avoid counting the same data twice or assuming that database storage includes external file storage.

## 8. Application-layer performance

Design application services to:
- avoid unnecessary repeated queries and network round trips;
- use bounded pagination and explicit maximum page sizes;
- validate input early and return minimal response payloads;
- avoid loading entire student, payment or results datasets into memory;
- use efficient bulk operations with safe transaction boundaries;
- isolate expensive report generation and file processing from interactive request workers;
- apply bounded concurrency and backpressure;
- cache only data whose freshness and invalidation rules are defined;
- use compression where it benefits the real workload and does not exhaust CPU;
- prevent unbounded retries and duplicate financial or academic effects;
- expose health and performance metrics without leaking personal data.

Do not introduce caching of payment balances, permissions, result publication status or other sensitive state without explicit consistency, invalidation and tenant-isolation design.

## 9. Database performance and transaction integrity

Database optimisation must preserve the constraints and transaction semantics defined by the database integrity specifications.

Candidate practices:
- inspect query plans with representative synthetic datasets;
- index measured high-selectivity filter, join and ordering paths;
- avoid redundant indexes that increase write and storage costs;
- use tenant-scoped query patterns and indexes;
- bound result sets and avoid unbounded scans in user-facing endpoints;
- monitor connection pools, lock waits, deadlocks and long-running transactions;
- keep financial and academic state transitions atomic;
- use pagination and carefully designed aggregate queries for dashboards;
- schedule expensive maintenance and bulk jobs with awareness of peak periods;
- validate migration and index changes against realistic data volumes.

Never remove a foreign key, tenant constraint, audit write or transaction boundary merely to improve a benchmark. Review schema changes, query plans and rollback options before implementation.

## 10. Reporting, analytics and bulk workloads

Reports can consume significant CPU, memory, database I/O and connections. Classify reports by urgency, data volume, frequency, confidentiality and freshness requirement.

For large reports:
- prefer asynchronous generation with visible job status;
- use bounded date ranges and filters;
- paginate interactive views;
- consider pre-aggregated summaries only when freshness and reconciliation rules are approved;
- limit concurrent exports;
- stream large files where safe instead of holding entire results in memory;
- expire temporary artefacts under an approved retention policy;
- audit privileged exports and enforce server-side authorisation.

Bulk imports should validate file type, size, row limits and schema; process in controlled batches; report row-level errors without leaking other tenants' data; and support safe retry/idempotency. A partial import must have a documented reconciliation path.

## 11. File and document storage capacity

If the approved CMIS includes scanned documents, payment evidence, HR files, procurement documents or other attachments, measure average and high-percentile file size, uploads per period, retention, download frequency and backup overhead.

Define allowed file types, size limits, malware scanning approach, access policy, encryption, lifecycle and deletion rules. Separate object/file storage from database metadata where appropriate. Monitor failed uploads, orphaned objects, storage growth, transfer bandwidth and integrity checks.

Do not store sensitive production documents in a public bucket, personal Drive folder or Git repository. Any cloud storage choice requires institutional approval, access governance, encryption, privacy review and total-cost analysis.

## 12. Campus connectivity and client performance

Performance depends on the user device and campus network as well as the server. Discover ISP reliability, bandwidth, latency, packet loss, Wi-Fi coverage, shared-device constraints, browser versions and power interruptions at each campus.

Test user journeys under representative constrained-network profiles. Optimise payload size, avoid unnecessary polling, provide clear progress states and prevent duplicate submissions after retries or reconnection.

Define safe offline behaviour only where the business workflow supports it. Do not silently queue sensitive financial or academic changes on shared devices without authentication, conflict handling and secure local storage design.

## 13. Scalability options and decision gates

Potential options include vertical scaling, application worker tuning, connection-pool tuning, read replicas, caching, asynchronous job workers, object storage, database partitioning and service decomposition. These are options, not a recommendation to adopt all of them.

Use this order of investigation:
1. Correct inefficient queries and unbounded operations.
2. Remove avoidable application work and excessive payloads.
3. Tune safe pool sizes and worker concurrency.
4. Separate long-running work from interactive requests.
5. Add vertical capacity when a measured resource is constrained.
6. Add horizontal application instances only after session, state, routing and database-pool behaviour are validated.
7. Consider replicas, caching, partitioning or service decomposition only when workload evidence and operational capacity justify them.

Every scaling change must include expected benefit, bottleneck evidence, failure modes, consistency implications, security review, cost, operational owner and rollback plan.

## 14. Multi-campus and tenant-aware scalability

The system must support the approved institution and campus structure without assuming that campus is a separate tenant. Institution-level tenant isolation and campus-level data ownership are different controls.

Measure workloads by campus and department while ensuring that cross-campus access follows approved permissions. Do not create separate databases, application deployments or independent campus silos unless governance, reporting, availability or connectivity requirements justify that architecture.

Capacity dashboards may aggregate campus metrics for authorised executives, but drill-down and record-level access must remain governed by server-side permissions.

## 15. Availability, resilience and graceful degradation

Identify dependencies and define what should happen when each becomes slow or unavailable. Candidate degradation policies include:
- defer non-critical analytics while preserving core transactions;
- queue safe background work with bounded retries and idempotency;
- reject new bulk jobs when capacity limits are reached;
- return clear retryable errors for temporary dependency failures;
- preserve read-only access only where data freshness and authorisation are safe;
- prevent duplicate payments, marks or approvals during client retries;
- protect audit-critical events and fail closed for designated high-risk actions if required audit persistence is unavailable.

Do not use graceful degradation to bypass access controls, financial validation, academic approval or audit requirements. Define which features may degrade and who approves the policy.

## 16. Performance monitoring and capacity indicators

Align performance metrics with the Monitoring, Logging, Audit & Observability Strategy. Candidate indicators include:
- request throughput and latency percentiles by safe route/category;
- error and timeout rates;
- CPU, memory, worker and connection-pool saturation;
- database query duration, lock waits and connection utilisation;
- queue depth, oldest job age, throughput and retry rate;
- storage growth, free capacity, I/O latency and upload/download failures;
- network latency and packet loss by approved campus/network segment;
- report/import/export duration and concurrency;
- backup workload impact and telemetry ingestion delay.

Avoid high-cardinality metric labels such as student IDs, names, transaction references or arbitrary user-supplied strings. Use aggregate dimensions and controlled service identifiers.

## 17. Capacity thresholds, headroom and scaling triggers

Define thresholds only after collecting baseline data and identifying service limits. Each trigger should specify:
- measured signal and source;
- warning and critical levels;
- evaluation window and persistence;
- affected user journey and business impact;
- capacity owner and escalation route;
- action, expected lead time and rollback;
- cost and approval requirements.

Distinguish a temporary spike from sustained saturation. Consider rate of growth and provider provisioning lead time, not just current free capacity. Headroom should be justified against peak variability, failure tolerance and budget. No fixed percentage is prescribed by this strategy.

## 18. Data growth and forecasting

Forecast growth by data class:
- student/staff master and transactional records;
- finance transactions and supporting references;
- academic records and result history;
- HR, procurement, stores and asset records where approved;
- attachments and scanned documents;
- business audit and security events;
- operational logs, metrics and traces;
- indexes, WAL, temporary files and backup copies.

Use monthly or quarterly observations once the system is operating. Track actual growth against forecast and revise retention, storage and budget assumptions with domain owners. Do not delete authoritative business or audit history solely to recover capacity; apply approved retention and archival policy.

## 19. Performance test strategy

Use an isolated non-production environment with synthetic records and a workload model approved for testing. Define the environment's relationship to the proposed production topology and document differences.

Test types:
- **Baseline test:** establish response time and resource use under a known small workload.
- **Load test:** exercise expected normal and peak workload patterns.
- **Stress test:** increase demand beyond expected peak to identify saturation and failure behaviour.
- **Spike test:** simulate abrupt bursts, reconnect storms and deadline-driven activity.
- **Endurance/soak test:** detect memory leaks, resource exhaustion and degradation over time.
- **Concurrency test:** verify transaction correctness, isolation and duplicate prevention.
- **Scalability test:** compare measured capacity as resources or instances change.
- **Recovery test:** verify safe return to service after controlled dependency or worker interruption.

Record test scripts, synthetic dataset profile, environment, software version, workload shape, concurrency, duration, warm-up, result, errors, resource use and limitations. Never infer production capacity from a test environment without documenting the differences.

## 20. Test safety and production restrictions

Do not run load, stress, spike, endurance or fault-injection tests against production without explicit written institutional approval, defined target systems, agreed time window, provider coordination, user communications, rate limits, rollback plan and named incident lead.

Never use real student, staff, payment, examination, HR or welfare records in public load-testing tools. Avoid sending test traffic to live payment, NACTVET, email or other external systems. Synthetic accounts must not resemble or impersonate real users.

A test must stop automatically or manually when safety limits, unexpected external impact, data-integrity risk or service instability are detected. Record stop conditions before execution.

## 21. Performance acceptance and release gates

Define acceptance criteria for each critical workflow with its domain owner. Criteria should cover:
- response-time distributions, not only averages;
- throughput and concurrency at the agreed workload;
- error rate and functional correctness;
- database integrity, tenant isolation and audit completeness;
- resource headroom and stability;
- recovery from overload and dependency failure;
- accessibility and constrained-network behaviour;
- cost and operational supportability.

A release is not accepted solely because a benchmark is fast. No optimisation may weaken authorisation, tenant isolation, auditability, transaction integrity or privacy. Record unresolved performance risks and obtain explicit acceptance from the accountable owner.

## 22. Cost and total-cost-of-ownership governance

Compare infrastructure options using a consistent cost model covering:
- compute, memory and storage;
- database service, backups and data transfer;
- monitoring, log ingestion and retention;
- file storage and egress;
- network connectivity and campus equipment;
- licences, support, security services and provider assistance;
- engineering, maintenance, on-call and incident response effort;
- redundancy, recovery copies and exit/migration costs.

Distinguish recurring charges, variable usage, one-time setup and internal labour. Model expected, peak and growth scenarios. Record currency, tax, billing unit, quote date and assumptions when vendor pricing is eventually evaluated.

Do not assume a free tier can support production, or that the cheapest server is the lowest total-cost option. No provider or monthly budget is approved by this strategy.

## 23. Capacity ownership and review cadence

Assign accountable owners for application performance, database capacity, infrastructure, storage, network, monitoring and departmental workload forecasts. Define deputies and escalation routes.

Review capacity:
- after each pilot or material release;
- before admissions, examinations and other known peak periods;
- after significant growth or a new department/module;
- when alerts show sustained saturation or resource growth;
- at an institution-approved regular interval.

Each review should record actual usage, forecast, bottlenecks, incidents, cost, risks, planned action, owner and approval. Reassess estimates after schema, retention, integration or hosting changes.

## 24. Candidate verification scenarios

These are proposed acceptance scenarios, not executed tests or evidence of measured system capacity.

| ID | Scenario | Expected result |
|---|---|---|
| PSC-T01 | Capture workload assumptions for each in-scope department | Each assumption has source, owner, confidence and approval status |
| PSC-T02 | Model two-campus peak usage with synthetic users | Campus demand is represented without confusing campus with tenant |
| PSC-T03 | Measure student lookup under an agreed baseline | End-to-end latency and resource use are reproducible |
| PSC-T04 | Execute representative finance workload | Payment states and audit history remain correct under load |
| PSC-T05 | Execute concurrent marks-entry workload | No lost updates or unauthorised cross-tenant access |
| PSC-T06 | Run result-publication workload | Publication state and audit provenance remain consistent |
| PSC-T07 | Generate a large synthetic report | Resource use is bounded and interactive workflows remain within approved budgets |
| PSC-T08 | Run a large synthetic CSV import | Batch processing, progress and error reporting are bounded and traceable |
| PSC-T09 | Run concurrent export jobs | Concurrency limits and authorisation are enforced |
| PSC-T10 | Saturate application workers in an isolated test | Backpressure and actionable alerts operate as designed |
| PSC-T11 | Approach database connection limit | Pool behaviour is controlled; no unbounded connection storm |
| PSC-T12 | Introduce a slow query using synthetic data | Query diagnostics identify the bottleneck without leaking row values |
| PSC-T13 | Run a query-plan comparison before/after an index change | Improvement and write/storage trade-offs are measured |
| PSC-T14 | Simulate lock contention and deadlocks | Transactions fail/retry safely without duplicate business effects |
| PSC-T15 | Increase upload volume using synthetic documents | File-size, concurrency and storage limits are enforced |
| PSC-T16 | Simulate constrained campus bandwidth and latency | User feedback and retry behaviour remain safe |
| PSC-T17 | Interrupt network connectivity during a synthetic transaction | Reconnection does not duplicate payment or academic changes |
| PSC-T18 | Simulate a sudden peak after campus reconnection | Spike is contained and monitored without retry storm |
| PSC-T19 | Run an endurance test in isolated environment | Memory/resource growth and degradation are measured |
| PSC-T20 | Increase load beyond expected peak | Saturation point and graceful-degradation behaviour are documented |
| PSC-T21 | Add an application instance in a test environment | Session/state handling and database-pool limits remain correct |
| PSC-T22 | Simulate external dependency slowness | Timeouts, bounded retries and circuit-breaker policy behave as approved |
| PSC-T23 | Run a backup task during representative workload | Backup impact and consistency are measured without compromising transactions |
| PSC-T24 | Grow synthetic audit/log data over a test period | Storage forecast and retention controls remain within approved policy |
| PSC-T25 | Compare actual growth with a forecast | Variance is identified and capacity assumptions are revised |
| PSC-T26 | Attempt a performance optimisation that bypasses tenant filtering | Security/tenant-isolation tests reject the change |
| PSC-T27 | Attempt to disable audit persistence for a high-risk workflow | Release validation rejects an unaudited high-risk path |
| PSC-T28 | Apply a proposed retention change to synthetic records | Deletion/archival follows approved retention and legal-hold rules |
| PSC-T29 | Re-run critical workflow tests after a schema migration | Performance and data-integrity acceptance criteria both pass |
| PSC-T30 | Prepare a capacity review before a known peak period | Forecast, thresholds, owners, actions and approval are documented |

## 25. Unresolved institutional decisions

| ID | Decision required |
|---|---|
| PSC-DEC-01 | What are the confirmed campuses, departments and user populations in the first release? |
| PSC-DEC-02 | What are current and projected student, staff and external-user counts? |
| PSC-DEC-03 | What concurrent-user levels are expected by campus, role and peak period? |
| PSC-DEC-04 | Which business journeys are critical and what impact does their degradation create? |
| PSC-DEC-05 | What service hours, academic calendar peaks and support windows must be supported? |
| PSC-DEC-06 | What response-time and completion-time budgets are acceptable for each critical journey? |
| PSC-DEC-07 | What transaction, report, import, export and attachment volumes should be modelled? |
| PSC-DEC-08 | Which hosting and database topology is under consideration, and what constraints apply? |
| PSC-DEC-09 | What is the approved infrastructure and recurring operating budget? |
| PSC-DEC-10 | What capacity headroom and scaling approval thresholds should be adopted? |
| PSC-DEC-11 | Which workloads may run asynchronously, and what user-facing status is required? |
| PSC-DEC-12 | Which reports require real-time data and which may use delayed/pre-aggregated data? |
| PSC-DEC-13 | What file types, size limits, upload volumes and retention rules are required? |
| PSC-DEC-14 | What campus connectivity constraints and offline requirements have been confirmed? |
| PSC-DEC-15 | Which performance tests may be run, by whom, and under what written authorisation? |
| PSC-DEC-16 | What test environment and synthetic dataset can safely represent production workload? |
| PSC-DEC-17 | Which performance metrics, SLOs and alert thresholds will be approved? |
| PSC-DEC-18 | What are the expected data, attachment, audit and telemetry growth rates? |
| PSC-DEC-19 | Which scalability options are justified by measured bottlenecks and who approves added complexity? |
| PSC-DEC-20 | How will performance, capacity, cost and forecast variance be reviewed and reported? |

## 26. Implementation phases and exit criteria

1. **Workload discovery:** confirm departments, campuses, user counts, critical journeys, calendars, file volumes, transaction patterns and service priorities.
2. **Requirements approval:** approve performance budgets, service hours, SLOs, privacy boundaries, growth assumptions and budget envelope.
3. **Architecture and baseline:** choose a provisional test topology; establish repeatable synthetic datasets, metrics and baseline scripts.
4. **Non-production validation:** run approved baseline, load, concurrency, stress, spike and endurance tests in isolation; record bottlenecks and correctness results.
5. **Pilot measurement:** collect minimised, approved telemetry from a controlled pilot and compare actual demand with assumptions.
6. **Capacity and release review:** confirm headroom, cost, resilience, support ownership, security and domain-owner acceptance before any production release.
7. **Continuous optimisation:** review workload changes, capacity trends, cost and performance after releases and before known peaks.

No phase is complete solely because a sizing spreadsheet or benchmark report exists. Retain evidence, test environment, dataset profile, date, owner, limitations and unresolved risks for every exit criterion.

## 27. Relationship to security, audit and data integrity

Performance engineering must not weaken the controls established by related specifications:
- tenant isolation and server-side authorisation;
- database constraints, transaction integrity and migration safety;
- durable audit events and monitored failure handling;
- privacy, data minimisation and approved retention;
- backup, restore and disaster recovery;
- approved domain workflows and separation of duties.

Cache keys, query filters, report jobs, exports and background workers must carry trusted institution context. Bulk operations must enforce row-level validation and record provenance. Any optimisation that changes consistency, freshness, transaction boundaries or audit behaviour requires security and domain-owner review.

## 28. Operational readiness and limitations

This strategy is proposed planning guidance, not evidence that the prototype is scalable or production-ready. The current browser-local MVP has no production server/database or measured multi-user capacity. No throughput, concurrency, latency, infrastructure size, monthly price, availability percentage or growth guarantee is established here.

Before production, NEMAHAI must approve the workload model, architecture, hosting, privacy and security controls, budget, service objectives, monitoring, support coverage and test evidence. Any production load test requires separate explicit written authorisation. Do not commit production telemetry, personal data, confidential reports, credentials or real institutional records to GitHub.

## 29. Related documents

- Repository README — current prototype features and production limitations.
- Deployment Architecture, Infrastructure & Hosting discovery checklist.
- System Operations, Maintenance, Support & Incident Management discovery checklist.
- Monitoring, Logging, Audit & Observability Strategy.
- Backup, Restore & Disaster Recovery Strategy.
- Database Constraints, Indexing & Transaction Integrity Specification.
- Database Migration Strategy & Schema Versioning Specification.
- Security Architecture & Cybersecurity Threat Modelling discovery checklist.
- Privacy, Data Protection, Consent & Records Retention discovery checklist.
- Software Testing, Quality Assurance & Release Acceptance discovery checklist.
- Consolidated Requirements Traceability & Cross-Department Validation.

---
**Document control:** Proposed for institutional review. No performance target, capacity figure, infrastructure purchase, hosting provider, production benchmark or release approval is authorised by this document alone.
