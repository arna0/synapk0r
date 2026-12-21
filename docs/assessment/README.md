# Four-profession assessment programme
Status: 30 November 2026. Software and authored prototype cases are available; practitioner approval, form equivalence, practical-transfer validation and learning-effectiveness evidence are pending. The existing seven-person usability study is unchanged.

## What ships
Open [the workspace](https://arna0.github.io/synapk0r/frontend/assessment.html?lang=en). Each profession has two practice cases and forms A/B/C containing two cases each. Five 0/1/2 judgments per case yield ten observations per session. These public case questions measure introductory selected-response reasoning, not actual tool operation, manual skill, diagnosis or professional readiness.
Practice gives immediate explanations; assessment defers explanations until completion. Help records assistance. First answers are retained. Tasks are untimed and do not require hearing or precise movement. Form assignment is explicit; there is no proven form equivalence, random sampling or secure item bank.

## Human-owned release gates
1. Recruit a qualified practitioner for each profession and an assessment/research adviser.
2. Review every case, distractor, anchor, translation, correction and report statement against the intended novice scope.
3. Record reviewer qualifications, consent, date, bank/rubric/software versions, findings and resolution in REVIEW.csv. The software's pending labels must remain until that exact bank is approved.
4. Run observed learner sessions, then feasibility and measurement studies using STUDY_PROTOCOL.md.
5. Evaluate external practical performance with raters blind to simulator results.
6. Set any competency thresholds only through documented standard setting and fresh-data evaluation.
No dataset, signature, endorsement, accreditation or study outcome has been invented.

## Instruments
- [Classroom IT usability pilot (RU)](IT_PILOT_RU.md): facilitator script, stopping rules and blank observation sheet for the 3D simulation.
- [Safety](SAFETY.md), [Barista](BARISTA.md), [IT](IT.md), [Doctor](DOCTOR.md): competency maps and external tasks.
- [Study protocol](STUDY_PROTOCOL.md): recruitment, assignment, fairness and analysis.
- [Data handling](DATA.md): code pairing, portability, integrity and deletion.
- REVIEW.csv: blank content-review record.
- PRACTICAL_RATINGS.csv: blank independent rating sheet.
- STUDY_REGISTER.csv: blank participant/condition/form tracking sheet.
- ANALYSIS.md: analysis and evidence-release checklist.
Run `node scripts/export-assessment-review.mjs` to generate a complete three-language item/anchor workbook in outputs/assessment-review.csv. Keep this answer-containing workbook away from study participants and blinded practical raters.

## Versions and changes
Record bankVersion, rubricVersion and the deployed Git commit in every study register. The bank and rubric versions are embedded in attempts. Change the relevant version when cases or scoring change; do not pool incompatible versions. Current imports reject unsupported versions rather than silently regrade historical records. Add an explicit version adapter before shipping a future schema/bank change if historical reopening is required.

## Reference framework
These guide review; they do not validate SynapKor or imply endorsement.
- [AERA/APA/NCME Testing Standards (2014)](https://www.testingstandards.net/uploads/7/6/6/4/76643089/9780935302356.pdf): evidence for specified score interpretations and uses.
- [WHO Patient Safety Curriculum Guide](https://www.who.int/teams/integrated-health-services/quality-of-care-and-patient-safety/patient-safety-guidance-and-tools/education-and-training/multi-professional-curriculum-guide): patient-safety education and local adaptation.
- [OSHA control of hazardous energy](https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.147): one hazardous-energy reference; local qualified review remains essential.
- [SCA Coffee Skills Program](https://education.sca.coffee/coffee-skills-program): coffee competency reference, without SCA endorsement.
- [Google SRE incident response](https://sre.google/workbook/incident-response/): evidence-led incident coordination, records and communication.
