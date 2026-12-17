# School Admin frontend handoff

Routes: /school-admin/ and /school-admin/modules/<id>/. Overview and the 12 primary modules use the same school shell. Students, Teachers, Announcements, Activity Logs and Settings are additional views of those primary modules.

The mockApi adapter in mock-api.mjs is deliberately separate from the UI. Its async read(), execute(action, payload), and ask(question) contracts are the only data access used by School Admin. The mock is per-tab, uses fictional fixtures and has no credentials, notifications, devices, or financial/AI providers. Do not ship the mock state as production data.

Suggested backend adapter mapping (routes illustrative, not implemented):
- read: GET /api/school-admin/snapshot (authenticated institution/session scope).
- execute: typed POST/PATCH endpoints for institution profile, admissions/enrolment, academic groups, results, manual registers, ledger entries, payroll review/approval, internal announcements, pickup verification/release, transport readiness, follow-up status. Return the updated snapshot (or refresh it) and a display-safe result. Use server validation, tenant/role checks, concurrency handling and immutable audit logs.
- ask: report grounded aggregate answers from approved institution metrics; enforce role/tenant scope on server.
- Reports export currently uses demo aggregate values; production should use a role-checked export with audit trails.
- Child pickup mock proves the UI sequence only. Server must generate expiring codes, store them securely, scope to the intended institution and authorized guardian, enforce failed-attempt locks and one-time use atomically, and record staff confirmation and audit. Existing demo code is intentionally public and must not be used outside the preview. No facial recognition.
- Finance uses integer pesewas in state. Real ledger entries and payments need authoritative reconciliation, role enforcement and protected audit. Payroll approval here cannot initiate payout.

The 17 education categories share the same layout and module contracts. Institution Settings changes period/group/educator terminology and pickup availability based on the selected category. Sample names, group structures and numbers are illustrative, not a claim of a complete production configuration for each industry.
