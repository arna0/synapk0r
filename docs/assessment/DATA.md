# Evidence and data handling
## Local data
The case workspace stores the latest 120 completed records and one draft in synapkor_assessments_v1. The pseudonymous code is in synapkor_participant_v1 and is shared with newly completed 3D practice attempts. Old attempts keep an empty code; identity is never invented retrospectively.
The code is not verified identity. On a second device enter the same research code before starting. Backup imports preserve the current device's code. Imports restore a draft only when no local unfinished draft exists, deduplicate completed IDs and retain the latest 120 records. Export before switching browsers.
One participant's backup can contain imported attempts from other participants; pairing uses each attempt's participantId. Treat all files as confidential even without names.

## Exports
JSON retains answers, evidence views, help and interruption events. CSV has one row per criterion per case, plus participant ID, case/form, initial language, input/viewport, bank/rubric versions and assistance. Points are recomputed from known options, never trusted from an imported total. CSV formula prefixes are escaped.
The three-language case content is public and client answers are editable. A hash would not establish authenticity. No use for hiring, certification, electrical authorisation or clinical clearance has been validated.

## Storage failures
The UI warns when persistence fails. Keep the session open and download the individual report JSON when available. No local mechanism can guarantee recovery after unavailable storage and a closed browser.

## Consent, access and retention
Before a study, name its data custodian, institution, approved purpose, access list, retention date and withdrawal process. Store any code-to-name key separately under institutional access controls. No study data is sent to the hosted feedback API by the assessment workspace.
The teacher collector reads files locally and creates CSV without uploading them. Collect only with the agreed study consent. Practical raters receive the external task and rating sheet without simulator points or condition.
Delete assessment data removes local case history, draft and shared learner code; exported files and other devices require separate deletion. Existing 3D practice history and public/private tester feedback have their own deletion controls.
## Existing practice backup limitation
The fixed merge preserves the union of known attempts before trimming and never reduces existing lifetime counters. When source backups already discarded older attempts, exact overlap is unknowable; merged lifetime counts are a lower bound, not a reconstructed complete event log.
