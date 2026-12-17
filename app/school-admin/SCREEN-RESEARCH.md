# School Admin screen research and placement
We used public first-party documentation, not screenshots copied into the application. This is a cross-section of widely used products, not every school platform.

- PowerSchool administrator manual: https://ps.powerschool-docs.com/pssis-admin/latest — student records, attendance and grade/report flows belong together but are separate working areas.
- OpenSIS student directory: https://help.opensis.com/portal/en/kb/articles/view-search-and-manage-the-student-list — searchable roster opens learner records. Role matrix: https://help.opensis.com/portal/en/kb/articles/managing-user-profiles-and-permissions.
- Fedena implementation flow: https://support.fedena.com/support/solutions/articles/266503-process-flow-start-using-fedena — establish institution and academic structure before departmental workflows; assessments, fee collections and HR are separate.
- Moodle account preferences: https://docs.moodle.org/405/en/Preferences — profile, password and notifications are account settings rather than school master data.
- Pikmykid parent support: https://www.pikmykid.com/parent-support — authorized pickup delegation and dismissal are separate from classroom attendance.
- SchoolTry school workflows: https://web2.schooltry.com/k12/ — separate role education portals, attendance, assessments, timetable and fee receipts.
- Odoo official payslips: https://www.odoo.com/documentation/19.0/applications/hr/payroll/payslips.html — individual slip and pay-run views, gross/deductions/net and separate payout.

## Resulting screen map
Overview: workload and register status; the bell holds the follow-up queue.
Institution: school/campus/category, configurable education terms and dates.
Admissions: applications, document-check preview, status decisions; Students: enrolled profiles and group moves.
Academics: groups, educators, timetable and slot-conflict checks. Examinations: assessment schedule and manual marks/review/publication.
Attendance: manual entry, submitted register history and reasoned count corrections.
Finance: invoices, sample receipts, balances and expenses. Payroll: staff directory, pay-run review, sample payslips.
Portals: role previews and draft-only invites; Teachers: teacher directory and workspace link.
Pickup: active/revoked authorization, expiring one-time code, in-person check and handover log. Transport: route readiness, fictional seat roster and simulated departure/arrival statuses, no GPS.
Announcements: audience-specific drafts inside the sample portal and archive. Reports: report types and CSV export. Logs: search, UTC/Accra display preference and CSV export.
Intelligence: preset grounded queries and source links; no AI provider or free-form data transfer.
Settings: account/profile, security, notification preferences, sessions, two-step preview, role permissions preview and appearance. The mock validates only test credentials and stores no passwords.

See BACKEND-HANDOFF.md. Permissions, security changes, payments, notifications, official attendance, grading/publishing and authorized pickup all need production server authorization, audit and storage. No production operating decisions should be made from mock data.
