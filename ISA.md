---
phase: climbing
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
- ISC-AXIS-1: GameSir untouched stick axes 0/1/4/5 and untouched triggers 2/3 reach WPILib HAL as zero using the XboxController axis order. Falsifier: physical-only HAL trace or synthetic endpoint mapping assert.
- ISC-NET-1: Disabled driver-station UDP communication works on the Ethernet path used by AdvantageScope. Falsifier: no valid roboRIO status reply; TCP reachability alone is not a pass.
- ISC-PAD-1: The connected USB GameSir G7 SE is listed by the installed app without environment overrides. Falsifier: actual native USB Devices view lacks the OS-visible controller.
- ISC-PAD-2: Axis-event routing uses SDL instance IDs correctly and the device exposes actual axis/button counts. Falsifier: source inspection and physical-controller enumeration readback.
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
| ISC-AXIS-1 | physical neutral HAL trace and mapping endpoint assertions |
| ISC-NET-1 | disabled UDP probe and real native app communications |
| ISC-PAD-1 | baseline bundled SDL count 0; MFI-off count 1; final native app view |
| ISC-PAD-2 | actual SDL counts and instance-based routing source check |
| ISC-UI-1 | native app Preferences, joystick and virtual joystick views |
| ISC-UI-2 | increment/decrement interaction and restart/settings readback |
| ISC-REPO-1 | gh repo view suitablebat9/macstation --json visibility,url |
| ISC-REPO-2 | clean clone and protocol hash comparison; git ls-files --stage |
| ISC-REPO-3 | bun check-wpilib-sim.ts verification/wpilib-2026.2.1/trace.json |
| ISC-REPO-4 | read README.md, SOURCE-REVISIONS.md and dependency licenses |

## Status
Complete: private repository https://github.com/suitablebat9/macstation, main branch. A fresh GitHub clone passed the saved-trace assertions and retained the exact tested protocol implementation.

## Evidence
- ISC-AXIS-1: actual GameSir raw rest [128,128,128,128,-32768,-32768]; corrected app reports [0,0,0,0,0,0] in official physical-only HAL simulation while disabled. check-neutral-axes.ts guards the formerly untested neutral mapping.
- ISC-NET-1: not passed. Ethernet TCP 5810/1740 reachable and AdvantageScope uses same destination; disabled UDP gets no replies. Header capture explicitly authorized but blocked on local admin authentication; CUA denies Terminal access.
- ISC-PAD-1: actual macOS HID reports GameSir G7 SE USB; bundled SDL defaults enumerate 0, native-HID hint enumerates 1; installed mac.3 lists it and shows green joystick status without environment overrides.
- ISC-PAD-2: installed app and official 2026.2.1 HAL simulation both report 6 axes / 17 buttons / 1 POV; physical-only fixture excludes virtual joystick, disabled throughout; event routing now looks up SDL instance IDs.
- ISC-UI-1: installed mac.2 app visually inspected with team 2207 and timing values 0, 100 and 150; shared virtual joystick and POV controls fit; duplicate dropdown chevrons removed.
- ISC-UI-2: actual plus/minus changed countdown 5 to 6 and back; direct entry accepted 150 and 0; values restored and persisted as teleop 100, countdown 5 and team 2207.
- ISC-REPO-1: GitHub readback reports suitablebat9/macstation, visibility PRIVATE, default branch main.
- ISC-REPO-2: fresh clone at initial source commit 089d55c; protocol SHA-256 b0881a33ead8c4b390459e6ef761f3b58d75b98e40664133c457a206c607721c matches tested source; no gitlinks.
- ISC-REPO-3: nine captured-trace assertions passed from the clean GitHub clone; generated output is ignored and git status remained clean.
- ISC-REPO-4: README, SOURCE-REVISIONS and both vendored dependency licenses inspected; hardware limitations preserved.

## Decisions
- Missing coverage: physical OS-visible controller discovery was absent from the virtual-only tests. ISC-PAD-1/2 and the physical-only simulator check now cover that gap.
- The missed check was native numeric-control layout at the app's actual scale; ISC-UI-1 now covers the shared widget rather than only the reported timing row.
- Physical robot connectivity is reported by the principal; actual motor actuation remains unverified. No physical robot was enabled during UI verification.
- Initial short loopback rerun received no valid replies; two extended runs passed without transport changes. This is recorded as an intermittent startup observation, not proof of physical-network reliability.
- Source-only private repository; the installed app was not rebuilt or renamed for this packaging task.
- Imported upstream formatting is preserved. Authored repository files pass the scoped whitespace check.
- A repository-wide text scan was unavailable under the local credential-read guard; source selection was limited to the task's source tree and generated test evidence, excluding workstation configuration and the prior task record.
