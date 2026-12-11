# NIE publications: workflow and project review

Reviewed 11 December 2026. This is an analysis of the current working tree, including existing uncommitted changes. No application code, workbook, or database records were changed during this review.

## Main conclusion

Faculty should not control NIE's approval decision or its timestamp. However, journal acceptance and journal publication are external events: neither date should automatically become the day an NIE admin clicks a button.

For example, a journal accepts a paper on 10 November, publishes it on 20 November, and NIE verifies the record on 11 December. Those are three separate dates. The application currently mixes them.

The original workbook labels J2 **Acceptance Date (Probable)**, which is a forecast, not necessarily confirmed acceptance. The master template also has separate **External Status** and **Internal Status** columns (AA1:AB1), but the database has only one publication status. The application needs a clearer domain model before simply hiding fields.

Recommended ownership:

| Field/event | Faculty responsibility | Admin responsibility | Automatic behavior |
|---|---|---|---|
| Research start date | Enter actual date | Correct with reason if needed | None |
| Journal submission date | Enter actual external submission date | Verify if needed | Never replace with portal submission time |
| Expected acceptance date | Optional forecast, clearly labeled | Review if useful | Never convert forecast to confirmed acceptance |
| Journal acceptance date | Propose actual date and attach evidence | Verify/confirm or correct | Do not invent a date |
| Journal publication date | Propose publisher date and link/PDF | Verify/confirm or correct | Do not invent a date |
| Submitted to NIE at | Click submit/resubmit | View history | Timestamp each submission event |
| NIE decision and decision time | Read decision and comments | Approve, return for correction, or reject | Record actor, timestamp, reason, and reviewed version |
| Archived at | Request if policy permits | Archive/restore | Preserve scientific status and history |

If NIE wants only admins to edit confirmed acceptance/publication dates, that is a reasonable policy. Faculty should still have a way to report the event, supply its actual date, and upload evidence. Confirmed dates remain visible to faculty as read-only values.

## Priority findings

### 1. High — Internal decisions overwrite external event meaning

`src/server/actions/publication.actions.ts:478` sets an empty acceptance date to now when an admin approves. Lines 776–784 do the same for acceptance/publication during generic status changes. `submitPublicationAction` at line 424 overwrites submissionDate with now; create/update also use portal submission time as a fallback.

Consequences: historical publication dates, elapsed times, and annual reports can be wrong. Faculty-supplied dates remain unchanged if present, so approval is not a consistent way to establish a verified date either.

Fix: separate external dates, expected dates, portal timestamps, and verification metadata. Existing Approval.createdAt can support the decision history; do not reuse acceptanceDate for it. Review historical auto-filled dates against evidence; do not mass-correct by guessing.

### 2. High — One status tries to represent two independent workflows

`prisma/schema.prisma:50` defines a single PublicationStatus with DRAFT, SUBMITTED, UNDER_REVIEW, REVISION_REQUIRED, APPROVED, PUBLISHED, REJECTED, and ARCHIVED. The importer maps journal ACCEPTED to internal APPROVED (`excel-import.service.ts:122`). The exporter converts APPROVED back to external Accepted (`report.service.ts:288`).

A paper can be published externally while awaiting NIE verification. A journal can reject a paper whose institutional record is valid. Neither situation is represented cleanly.

Fix: separate research/publication stage from institutional verification state. Treat archive as separate visibility metadata. Keep journal revision history separate from corrections requested by NIE.

### 3. High — Status transitions have no business-rule enforcement

Approve, reject, and request-changes actions check that the publication exists but not that its current state permits the operation. `adminChangeStatusAction` accepts any enum state. The UI exposes every state. No evidence prerequisite is enforced before approval/publication. Concurrent reviews can overwrite one another because writes do not check the expected prior status/version.

Fix: define allowed transitions and stage-specific requirements on the server. Add an explicit exceptional correction operation with justification. Update only the version/status the reviewer actually reviewed, with decision and audit in one transaction.

Sources: `src/server/actions/publication.actions.ts:460`, `:523`, `:589`, `:748`; `src/components/admin/publications/admin-status-change-modal.tsx:123`.

### 4. High — The new-submission attachment section does not upload or save files

The form stores only filename/type metadata in local React state, and its save payload does not contain that list. The code explicitly calls this simulated upload state. A real document manager exists on the detail page, but it does not make the initial attachment section work.

Fix: create a draft first and attach real files through the existing upload action, or implement a proper staged upload flow. Submission must report upload failures clearly.

Source: `src/components/publications/publication-form.tsx:140` and `:185`.

### 5. High — Author edits are silently discarded, and credit is misassigned

Creation always inserts the logged-in user as author number one and corresponding author, irrespective of the entered order/corresponding-author name. Other names become external authors without account links. Update accepts rawAuthors but never updates PublicationAuthor records.

Consequences: changing the author list appears to succeed but does not persist; a coauthor can lose credit in faculty analytics; a submitter becomes first/corresponding author without justification. The user detail page and document route allow only the creator/admin, not linked coauthors.

Fix: structured author rows with explicit order, internal account selection, external affiliation, student category, and corresponding-author flag. Save authors transactionally; distinguish record owner from authorship. Define coauthor viewing/editing policy.

Sources: `src/server/actions/publication.actions.ts:118`, `:168`; `src/app/user/publications/[id]/page.tsx:64`; `src/app/api/documents/[docId]/route.ts:49`.

### 6. High — Editing bypasses the create validator

Creation parses createPublicationSchema, but updatePublicationAction and adminUpdatePublicationAction accept raw values. The data-quality fix action also lacks a shared runtime schema. Date fields in the create schema are arbitrary strings; there is no chronological check. A database foreign key or enum does not validate dates, URLs, nonnegative metrics, or consistency between indexing flags and quartile.

Fix: shared server-side schemas for create, draft edit, submit, admin correction, and import. Draft requirements should be lighter than submit requirements. Validate actual chronology where applicable, while allowing explicit unknown historical dates. Normalize DOI consistently and reject conflicting duplicates.

Sources: `src/validators/publication.ts:9`; `src/server/actions/publication.actions.ts:168`, `:684`; `src/server/actions/data-quality.actions.ts:60`.

### 7. High — Evidence remains mutable after approval

Upload and delete actions check creator/admin access but do not enforce publication state. A faculty owner can remove evidence supporting an already approved or published record even though the main form is locked.

Fix: preserve the exact reviewed evidence/version. Later uploads can be new evidence awaiting review; reviewed documents should not be silently deleted or replaced.

Sources: `src/server/actions/publication.actions.ts:250`, `:379`.

### 8. High — Original workbook import invents publication dates

For a Published row, the importer uses acceptanceDate as publicationDate, or now when acceptanceDate is absent (`excel-import.service.ts:542`). The source tracker has no separate actual-publication-date column, and its acceptance field is probable. The master template's Publication Year is not mapped.

Reproduction: running the real parser with database duplicate lookup replaced by an empty in-memory response made the master template's first publication date equal its acceptance date. The original workbook produced the same behavior for published rows. No database writes occurred.

Fix: leave unknown dates unknown; preserve reported publication year separately when that is all the evidence supplies. Separate expected acceptance from actual acceptance. Require reconciliation before using imported dates in official reporting.

### 9. High — Import loses faculty ownership and important source fields

All imported records are owned by the importing admin. Imported authors are unlinked names marked as internal faculty; real account-holder emails in the master template are not used. Parsed campus does not drive per-record campus assignment: department code determines the department and its campus.

The import also fails to preserve target venue, revision count, and research keywords into their own usable fields; it interprets a PhD thesis URL as false because it only recognizes YES/TRUE/1. The first master-template sample demonstrates this false result. The single status-column matcher takes the first matching header, so External Status wins over Internal Status in that template.

Fix: explicit, versioned mappings for each supported workbook; link ownership/authorship to verified accounts; preserve source row/provenance and unresolved identity matches. Do not silently convert unavailable fields into unrelated defaults.

Sources: `src/server/services/excel-import.service.ts:321`, `:336`, `:542`, `:563`, `:707`, `:736`, `:741`; `prisma/schema.prisma`.

### 10. High — Analytics drops the faculty filter when a year is chosen

The faculty filter assigns where.OR at line 47. The year filter assigns a new where.OR at line 86. Selecting both therefore retrieves the year's records across faculty.

Verified using the actual service with mocked read-only database methods: the final query contained the year branches and no faculty condition.

Fix: combine independent conditions using AND; add a regression check for faculty + year together.

Source: `src/server/services/analytics.service.ts:47` and `:86`.

### 11. High — Performance exports ignore advertised filters

Department and faculty performance reports load all publications without year/date/status/type filters, even though appliedFilters describes the requested filters. This can produce an all-time report labeled as a selected year's report.

Verified with mocked query capture: requesting each report with year 2025 and status PUBLISHED generated an unfiltered publication query.

Fix: reuse one validated publication filter builder across analytics, list views, and reports; show only filters that the report actually implements.

Source: `src/server/services/report.service.ts:357` and `:432`.

### 12. High — Annual metrics use inconsistent date bases and eligibility

Analytics/report custom date ranges filter record creation time, while year filters prefer publicationDate and fall back to createdAt. The admin list accepts publicationDate OR submissionDate OR createdAt, so one paper can match multiple years across screens. Q1/Q2 and WoS counts include unverified, rejected, draft, and archived records unless a status filter is separately supplied.

Fix: explicitly label record-entry activity versus published research output. Use verified publication date/year for publication-year reporting; put unknown dates in a separate bucket. Define the eligible states for each metric once.

Sources: `src/server/services/analytics.service.ts:76`, `:128`; `src/server/services/report.service.ts:159`; `src/server/services/publication.service.ts:145`.

### 13. High — Public repository can expose unpublished research metadata

The /publications route has no auth guard, its route-group layout has no auth guard, and middleware protects only /admin and /user. getRecentPublications does not restrict status. The page renders titles, authors, venues, and status, including drafts if returned by the query.

Fix: decide whether this is an authenticated repository or a public catalogue. A public catalogue should select only explicitly public, verified publication metadata. This is a source-confirmed route/query issue; no unauthenticated browser exploit was attempted.

Sources: `src/app/(dashboard)/publications/page.tsx:1`; `src/app/(dashboard)/layout.tsx:1`; `src/server/services/publication.service.ts:43`; `src/middleware.ts`.

### 14. High — Suspension and role changes do not invalidate existing authorization

ACTIVE is checked at login. Role/department are copied to a JWT at login and reused. requireAuth/requireAdmin do not refresh current database status/role. Suspending a logged-in faculty member or demoting an admin therefore does not immediately remove the existing session's permissions.

Fix: enforce current account status and role for sensitive requests, or use a checked session/security version with revocation. Update profile/session claims deliberately.

Sources: `src/lib/auth.ts:43`; `src/lib/auth.config.ts:10`; `src/lib/auth-helpers.ts:15`.

### 15. High, conditional — Authentication has deployment-sensitive bypasses

Auth configuration falls back to a fixed source-code secret when AUTH_SECRET is absent. Auth helpers accept TEST_AUTH_BYPASS/TEST_ADMIN_BYPASS without requiring a test environment. These are conditional deployment risks, not evidence that either is enabled in the running installation; environment secret values were not inspected.

Fix: fail startup without a deployment secret; remove test bypasses from production authorization and inject test auth only in isolated test harnesses.

Sources: `src/lib/auth.ts:18`; `src/lib/auth.config.ts:29`; `src/lib/auth-helpers.ts:16`, `:38`.

### 16. High — Database user objects cross client boundaries without field selection

updateUserProfileAction returns the entire updated User, which includes passwordHash. Admin user create/update actions do likewise. getAdminPublications includes full creator/author/admin user objects, and the page passes its results directly to the client table. TypeScript prop types do not remove extra runtime fields.

Fix: select/serialize only the fields each client needs; never return password hashes, account tokens, or other auth fields.

Sources: `src/server/actions/user.actions.ts:42`; `src/server/actions/user-admin.actions.ts`; `src/server/services/publication.service.ts:183`; `src/app/admin/publications/page.tsx:137`.

### 17. High — Metadata-only document action bypasses storage validation

addPublicationDocumentAction accepts a caller-supplied filePath/fileType without performing an upload or binding the storage key to this publication. If another storage key is known, a caller can potentially create an owned document record pointing to that file. The local storage containment check also uses a plain string prefix, which does not reliably distinguish a directory from a sibling whose name starts with the same characters.

Fix: remove the legacy metadata-only client action or restrict it to server-generated, verified uploads. Check resolved paths by directory boundaries and bind files to publication ownership. No unauthorized file reads or deletion were attempted.

Sources: `src/server/actions/publication.actions.ts:326`; `src/lib/storage/local-storage-provider.ts:15`.

### 18. Medium — Department and identity policies are not enforced consistently

Faculty can choose any department when creating/editing and can change their profile department. The form lists inactive departments too. Signup accepts any valid email and creates an ACTIVE faculty account immediately, without email verification or institutional approval.

These may be intentional product choices, but they are incompatible with treating every account and department attribution as institution-verified. Define whether cross-department submissions and open registration are permitted; enforce that policy on the server. Do not derive publication credit solely from current profile department.

Sources: `src/app/user/publications/new/page.tsx:11`; `src/server/actions/publication.actions.ts:85`, `:188`; `src/server/actions/user.actions.ts:18`; `src/server/services/signup.service.ts:30`; `src/validators/signup.ts`.

### 19. Medium — Archive/restore changes research history

Archive replaces the publication status, removing it from Published counts. Restore always changes it to SUBMITTED, even if it was previously published. This can change historical output totals simply because an admin archives a record.

Fix: retain scientific/verification state and archive separately, with an explicit reporting policy. If using one status temporarily, preserve and validate the prior state on restoration.

Source: `src/server/actions/publication.actions.ts:850`, `:907`.

### 20. Medium — Export is not a faithful round trip

The master export supplies fixed N/A values for unsupported fields and a hardcoded zero revision count; external/internal status are both derived from one state. Target venue is substituted with the current venue. Missing impact factor and grant amount become zero. The CSV writer quotes text but does not neutralize spreadsheet formula prefixes in user-entered text.

Fix: distinguish unknown from zero; preserve actual fields or explicitly mark unsupported columns. Define round-trip expectations and make CSV text safe for spreadsheet opening.

Source: `src/server/services/report.service.ts:281`, `:298`, `:332`, `:567`.

### 21. Medium — Some writes can succeed while the interface reports failure

Create/update publication persist first, then write audit and notifications separately. A later failure can leave the record saved while the action rejects, encouraging duplicate retries. Ordinary edits also lack before/after values, unlike the data-quality fix action.

Fix: transactionally save the record, author changes, and audit event. Queue notifications durably; notification failure should not make a successful save appear lost. Record before/after values and the reviewed version.

Sources: `src/server/actions/publication.actions.ts:74`, `:145`, `:168`, `:226`; `src/server/actions/data-quality.actions.ts:170`.

### 22. Medium — Notification helper is exported as a server action without authorization

sendPublicationSubmittedNotifications is exported from a use-server file and accepts arbitrary recipient/publication/title parameters without an auth/ownership check. It is intended as an internal helper. Production action reachability was not tested, but it should not be exposed as a callable mutation boundary.

Fix: move internal notification delivery to a server-only service; authenticate all public action entry points and derive recipients from trusted publication records.

Source: `src/server/actions/notification.actions.ts:111`.

### 23. Medium — Faculty headcount/targets need a defined reporting basis

Department.facultyCount is manually stored and separate from registered faculty accounts. Analytics defaults targetPerFaculty to 3, which takes precedence over a configured department target. Department/campus affiliation is modeled as one campus per globally unique department code; confirm that this matches NIE's actual organizational structure. Historical affiliation/headcount snapshots are absent.

Fix: define whether denominator means sanctioned faculty, active employees, or registered users, and associate headcount and targets with a reporting period. Honor department-specific targets unless the user explicitly selects an override.

Sources: `prisma/schema.prisma` Department model; `src/server/services/analytics.service.ts:31`, `:277`.

### 24. Medium — Test coverage does not establish the claimed end-to-end behavior

Several comprehensive-suite tests assert hardcoded examples rather than executing the application. For example, UI tests inspect a local class-name string; the logout test assigns a local token variable to null. These cannot catch broken uploads, author edits, revoked sessions, or UI permissions.

Fix: meaningful tests against isolated fixtures for create/edit/submit, review transitions, evidence handling, combined filters, import/export fidelity, and session revocation. Browser checks should exercise actual faculty/admin pages. Keep database-mutating integration tests pointed at a dedicated test database.

Sources: `src/server/tests/test-ui.ts:27`; `src/server/tests/test-auth.ts:60`; `src/server/test-phase15-comprehensive.ts`.

## Proposed faculty/admin workflow

1. Faculty chooses whether this is work in progress, submitted to a journal, accepted, or already published. The form asks only for relevant information and supports incomplete drafts.
2. Faculty provides ordered authors, department attribution, actual external dates, and stage-appropriate evidence.
3. Submit to NIE records a portal submission event and freezes the submitted version for review.
4. Admin checks metadata, authors, indexing, dates, and evidence, then verifies or requests corrections. The decision timestamp is automatic.
5. Journal progress is a separate update request: faculty can later report acceptance/publication without changing a previously verified record silently.
6. Reports count publications according to explicit stage, verification, year, archive, and affiliation policies.

Before implementation, NIE should settle whether confirmed external dates are admin-entered or faculty-proposed/admin-verified, whether coauthors can view/edit a shared record, whether faculty registration requires approval, and whether multi-campus departments need separate units. These policy choices do not block fixing the definite bugs above.

## Suggested implementation order

1. Close public draft exposure, stale authorization, sensitive object serialization, and unsafe document metadata paths; remove deployment auth fallbacks/bypasses.
2. Separate internal review from external publication progress, with explicit date semantics and server-side transitions.
3. Repair author persistence, real attachments, validation, and evidence versioning.
4. Correct import mappings and reconcile existing dates/ownership using source evidence.
5. Unify report filtering and metric definitions; verify exports against independently counted fixtures.
6. Add meaningful workflow tests and complete browser validation.

## Verification and limits

- Read both XLSX files with a typed spreadsheet reader and traced relevant headers into schema, UI, importer, and exporter.
- Reviewed faculty/admin routes, auth, publication/document actions, signup/profile/user/department handling, notifications, audit, data-quality, analytics/reporting, import, storage, and test code. This is a broad source review, not a claim of exhaustive penetration testing.
- TypeScript: `tsc --noEmit --incremental false` passed.
- ESLint: 148 source files checked; 0 errors and 61 warnings.
- Actual parser run with database duplicate lookup mocked empty: original tracker yielded 527 parsed rows, 16 error rows, and 20 duplicate-classified rows. These are current-parser classifications, not a certified count of true source publications or production duplicates.
- Actual analytics/report services run with mocked reads confirmed the combined-filter and performance-export problems.
- Did not run database-mutating integration tests, modify production data, inspect secret values, test live login/browser workflows, or verify deployed configuration. Security exploitability and deployment-specific behavior need isolated integration/browser validation.

Workbook sources: `NIE_Publication_Tracker_Enhanced.xlsx`, Publication Status Tracker NIE!A2:AC2; `NIE_Master_Articles_Template.xlsx`, Articles Master Data!A1:AQ3.
