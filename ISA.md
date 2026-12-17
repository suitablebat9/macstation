---
phase: complete
---
# MacStation repository

## Ideal State
### L3
MacStation preserves the tested Mac driver-station work as a reproducible private GitHub repository.
### L2
The source, fixes, attribution and evidence remain available in a clean clone.
- Patched LibDS is included as actual source.
- Build and simulation commands resolve within the repository.
- Simulation evidence retains its hardware limitations.
- No private workstation context or credentials are published.

## Vision
A clone is sufficient to inspect and reproduce the work without recovering missing submodule edits.

## Criteria
- ISC-UI-1: Every shared numeric control reserves separate space for its value and increment/decrement buttons. Falsifier: native screenshots show overlap at timing values 0, 100, 150 or team 2207.
- ISC-UI-2: Increment/decrement and direct entry preserve numeric values and settings persistence. Falsifier: real app interaction and settings readback.
- ISC-REPO-1: Remote is suitablebat9/macstation and private. Falsifier: GitHub API readback.
- ISC-REPO-2: Clean clone contains exact tested protocol implementation and vendored dependencies. Falsifier: SHA-256 comparison and no gitlinks.
- ISC-REPO-3: Trace assertions pass from the clean clone. Falsifier: bun check-wpilib-sim.ts returns nonzero.
- ISC-REPO-4: Attribution and simulation limits are present. Falsifier: README and vendored license inspection.

## Anti-criteria
- No credentials, local identity files, unrelated workstation data, build caches or claims of physical robot acceptance.

## Test Strategy
| Criterion | Probe |
|---|---|
| ISC-UI-1 | native app Preferences, joystick and virtual joystick views |
| ISC-UI-2 | increment/decrement interaction and restart/settings readback |
| ISC-REPO-1 | gh repo view suitablebat9/macstation --json visibility,url |
| ISC-REPO-2 | clean clone and protocol hash comparison; git ls-files --stage |
| ISC-REPO-3 | bun check-wpilib-sim.ts verification/wpilib-2026.2.1/trace.json |
| ISC-REPO-4 | read README.md, SOURCE-REVISIONS.md and dependency licenses |

## Status
Complete: private repository https://github.com/suitablebat9/macstation, main branch. A fresh GitHub clone passed the saved-trace assertions and retained the exact tested protocol implementation.

## Evidence
- ISC-UI-1: installed mac.2 app visually inspected with team 2207 and timing values 0, 100 and 150; shared virtual joystick and POV controls fit; duplicate dropdown chevrons removed.
- ISC-UI-2: actual plus/minus changed countdown 5 to 6 and back; direct entry accepted 150 and 0; values restored and persisted as teleop 100, countdown 5 and team 2207.
- ISC-REPO-1: GitHub readback reports suitablebat9/macstation, visibility PRIVATE, default branch main.
- ISC-REPO-2: fresh clone at initial source commit 089d55c; protocol SHA-256 b0881a33ead8c4b390459e6ef761f3b58d75b98e40664133c457a206c607721c matches tested source; no gitlinks.
- ISC-REPO-3: nine captured-trace assertions passed from the clean GitHub clone; generated output is ignored and git status remained clean.
- ISC-REPO-4: README, SOURCE-REVISIONS and both vendored dependency licenses inspected; hardware limitations preserved.

## Decisions
- The missed check was native numeric-control layout at the app's actual scale; ISC-UI-1 now covers the shared widget rather than only the reported timing row.
- Physical robot connectivity is reported by the principal; actual motor actuation remains unverified. No physical robot was enabled during UI verification.
- Initial short loopback rerun received no valid replies; two extended runs passed without transport changes. This is recorded as an intermittent startup observation, not proof of physical-network reliability.
- Source-only private repository; the installed app was not rebuilt or renamed for this packaging task.
- Imported upstream formatting is preserved. Authored repository files pass the scoped whitespace check.
- A repository-wide text scan was unavailable under the local credential-read guard; source selection was limited to the task's source tree and generated test evidence, excluding workstation configuration and the prior task record.
