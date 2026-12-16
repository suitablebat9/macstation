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
- ISC-REPO-1: Remote is suitablebat9/macstation and private. Falsifier: GitHub API readback.
- ISC-REPO-2: Clean clone contains exact tested protocol implementation and vendored dependencies. Falsifier: SHA-256 comparison and no gitlinks.
- ISC-REPO-3: Trace assertions pass from the clean clone. Falsifier: bun check-wpilib-sim.ts returns nonzero.
- ISC-REPO-4: Attribution and simulation limits are present. Falsifier: README and vendored license inspection.

## Anti-criteria
- No credentials, local identity files, unrelated workstation data, build caches or claims of physical robot acceptance.

## Test Strategy
| Criterion | Probe |
|---|---|
| ISC-REPO-1 | gh repo view suitablebat9/macstation --json visibility,url |
| ISC-REPO-2 | clean clone and protocol hash comparison; git ls-files --stage |
| ISC-REPO-3 | bun check-wpilib-sim.ts verification/wpilib-2026.2.1/trace.json |
| ISC-REPO-4 | read README.md, SOURCE-REVISIONS.md and dependency licenses |

## Status
Preparing source snapshot. Remote not yet created.
