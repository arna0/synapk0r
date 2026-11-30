# Four-profession Assessment Implementation Plan
> **For agentic workers:** Use superpowers:executing-plans task by task.
**Goal:** Deliver an assessment research foundation for all four professions.
**Architecture:** Preserve 3D practice. Add a pure case engine, localized bank, local evidence repository and accessible workspace. Share pseudonymous identity with practice exports.
**Tech Stack:** Vanilla JavaScript, HTML/CSS, Node tests and Playwright.
**Spec:** ../specs/2026-11-30-assessment-design.md

## Global Constraints
- RU/EN/KK parity; preserve existing progress.
- Prototype scoring only; no fabricated validation, reviews or certification.
- No remote uploads, identifying information or new runtime dependencies.
- Client records are self-reported and editable.

## Review Focus
- Embedded unapproved API origins rejected.
- Disjoint backups preserve all known completions before history trimming.
- Reload and repeated completion never duplicate attempts.
- Unanswered criteria remain unobserved.
- Language and device changes retain equivalent task information.

## Tasks
### 1: Repair trust and progress
Files: frontend/js/config.js, learning-store.js; test/config.test.mjs, learning.test.mjs.
- [ ] Reproduce iframe bypass and 100+100 backup merge with failing tests.
- [ ] Remove bypass; aggregate known union before trimming.
- [ ] Run frontend suite and commit.

### 2: Versioned engine, cases and storage
Files: frontend/js/assessment-cases.js, assessment-engine.js, assessment-store.js; frontend/test/case-assessment.test.mjs.
Interfaces: AssessmentCases; CaseAssessment.create/answer/finish/report; AssessmentStore.participant/read/save/backup/import/csv/clear.
- [ ] Test forms, anchors, unanswered criteria, first-answer retention, assistance, interrupted state, duplicate saves, hostile imports, CSV escaping, identity and storage failure.
- [ ] Implement 32 localized cases, explicit 0/1/2 evidence judgments and local exports.
- [ ] Run frontend suite and commit.

### 3: Accessible workspace and practice linkage
Files: frontend/assessment.html, css/assessment-workspace.css, js/assessment-workspace.js; index.html, learning-ui.js, learning-store.js, scenario.js.
- [ ] Browser tests for modes, professions, languages, keyboard/mobile, reload, history, exports and deletion.
- [ ] Build setup, familiarisation, case tasks, provisional reports, history and teacher collection.
- [ ] Share learner ID with practice export; remove harmless object-inspection penalty with regression test.
- [ ] Run frontend/browser suites and commit.

### 4: Research instruments and release
Files: docs/assessment/*, docs/VALIDATION_PROTOCOL.md, README.md, README.ru.md.
- [ ] Author profession competency maps, reviewer worksheets, external tasks, consent/data procedures, preregistration and analysis templates.
- [ ] Keep reviews, studies and calibration pending; document versions and client integrity.
- [ ] Run backend/cloud/frontend/browser/build/provenance checks and fresh independent review; fix important issues.
- [ ] Push branch, open PR, follow CI and merge after passing under existing authorization.
