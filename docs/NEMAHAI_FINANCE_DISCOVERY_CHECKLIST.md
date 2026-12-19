# NEMAHAI Finance Discovery Checklist

Status: discovery document only. No fee rules, balances, bank integrations, or expense workflows are assumed to be approved.

Purpose: collect authoritative NEMAHAI requirements before implementing Fee Structure, Student Accounts & Debt Ledger, Bank Reconciliation, Expenses, or Student Statements.

## 1. Institution and campus setup
- [ ] Confirm legal institution name and campus names.
- [ ] Confirm whether each campus has separate fee schedules, bank accounts, cash offices, or finance teams.
- [ ] Confirm academic years, semesters, terms, intakes, and programme/course catalogue.
- [ ] Identify the person authorized to approve finance policies and data corrections.

Evidence to request: current campus list, programme list, academic calendar, finance organization chart.

## 2. Fee structure
For each programme, campus, intake, and academic year, confirm:
- [ ] Fee items and exact names (tuition, registration, examination, practical, clinical, accommodation, other).
- [ ] Amount, currency, effective date, and whether amount is per year, semester, term, or one-off.
- [ ] Whether fee items are compulsory or optional.
- [ ] Whether different cohorts have different fee schedules.
- [ ] Approved discounts, scholarships, sponsorships, exemptions, and who authorizes them.
- [ ] Installment rules, due dates, grace periods, and late penalties (if any).
- [ ] How fee schedule changes are approved and how historical schedules remain preserved.

Evidence to request: signed/approved fee structures for current and previous academic years; sample student fee invoices.

## 3. Student account and debt ledger
- [ ] What event creates a student account: admission, registration, or another step?
- [ ] How are opening balances brought into the system?
- [ ] Are balances tracked by student, academic year, semester, fee item, and campus?
- [ ] How are payments allocated: oldest debt first, selected fee item, or manual allocation?
- [ ] How are overpayments, refunds, reversals, sponsorships, and waivers handled?
- [ ] Who can propose and approve a balance adjustment?
- [ ] Must corrections be reversal-and-replacement entries rather than editing/deleting posted entries?
- [ ] What does “cleared” mean, and who can certify clearance?
- [ ] What happens when a student defers, transfers, withdraws, repeats, or graduates?

Evidence to request: anonymized examples of a fully paid, partially paid, sponsored, overpaid, and indebted student account.

## 4. Bank and mobile-money reconciliation
- [ ] List all bank accounts, branches, collection channels, and mobile-money providers used.
- [ ] Which payment methods are accepted, and what references identify each payment?
- [ ] Can the institution export bank statements (CSV, Excel, PDF, or another format)?
- [ ] Is there an official bank/API integration, or is reconciliation performed from statement files?
- [ ] Who imports statements and who reviews/approves matches?
- [ ] How are unmatched, duplicate, reversed, short-paid, overpaid, and unidentified deposits resolved?
- [ ] Is one deposit allowed to cover multiple students, or one student payment split across deposits?
- [ ] What evidence is retained for each reconciliation decision?
- [ ] How are closed reconciliation periods reopened, and who authorizes this?

Evidence to request: redacted statement samples, current reconciliation spreadsheet, and documented matching procedure. Never provide live credentials or unredacted account secrets.

## 5. Expenses and payments out
- [ ] Which expense categories and cost centres are used?
- [ ] Who requests, reviews, approves, and pays each expense?
- [ ] Are approval limits based on amount, category, campus, or budget?
- [ ] What supporting documents are mandatory (invoice, receipt, LPO, delivery note)?
- [ ] How are petty cash, advances, reimbursements, recurring expenses, and supplier payments handled?
- [ ] How are cancelled, rejected, or corrected expenses recorded?
- [ ] Is budget planning and budget-versus-actual reporting required?

Evidence to request: expense forms, approval matrix, sample vouchers, and chart of accounts if available.

## 6. Student statements and finance reports
- [ ] Required statement format and fields.
- [ ] Whether students can view/download statements through a portal.
- [ ] Whether statements show charges, payments, allocations, adjustments, waivers, refunds, and running balance.
- [ ] Required reports by campus, programme, cohort, academic year, fee item, payment channel, and date.
- [ ] Required aging buckets and definition of overdue debt.
- [ ] Who may view individual student financial details?
- [ ] Which reports are required for management and audit?

Evidence to request: current student statements, debt reports, daily/monthly cash reports, and management reports (redacted).

## 7. Roles, approvals, and audit
Confirm the exact permission matrix for:
- [ ] Finance Staff / Cashier
- [ ] Finance HOD
- [ ] System Admin
- [ ] Owner / Management
- [ ] Internal or external auditor (read-only, if required)

For each role, specify who may create, view, verify, reject, reverse, export, approve, and configure. Confirm separation of duties, maker-checker rules, approval thresholds, and whether users may approve their own entries (default recommendation: no).

All posted financial transactions should have attributable, timestamped, append-only history. Confirm retention period and who can access audit exports.

## 8. Data migration and controls
- [ ] Identify authoritative source files and their owners.
- [ ] Confirm student identifiers and duplicate-resolution rules.
- [ ] Agree opening-balance cut-off date and sign-off process.
- [ ] Reconcile imported totals against signed-off source totals before go-live.
- [ ] Define backup, restore, retention, and access-control expectations.
- [ ] Define test cases and who signs off user acceptance testing.

Do not import unverified balances or silently overwrite historical records.

## 9. Decisions required before implementation
The following are implementation blockers until confirmed:
1. Approved fee schedules and effective dates.
2. Student account lifecycle and opening-balance rules.
3. Payment allocation, adjustment, refund, and clearance rules.
4. Bank statement format and reconciliation approval workflow.
5. Expense categories, evidence requirements, and approval matrix.
6. Required statements, reports, and access permissions.
7. Named business owners who will validate migrated data and sign off testing.

## Discovery meeting outcome
Record each answer with: decision, responsible approver, source evidence, effective date, unresolved question, and follow-up owner. Mark each item as Confirmed, Pending, or Not Applicable. Build only from Confirmed decisions; keep Pending items out of production calculations.
