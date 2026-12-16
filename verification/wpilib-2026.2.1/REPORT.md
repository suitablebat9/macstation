# WPILib 2026 simulation: passed

The installed **QDriverStation 2207** app passed nine checks against WPILib **2026.2.1's official `libhalsim_ds_socket` receiver and `libwpiHal` simulator**. This test did not use the earlier custom UDP emulator. No further app changes were needed.

| Check | Result |
|---|---|
| Driver station attached in HAL | Pass |
| Teleop enabled in HAL | Pass |
| Autonomous enabled in HAL | Pass |
| Test enabled in HAL | Pass |
| Six axes, ten buttons, one POV | Pass |
| Axis movement reached HAL | Pass; axis 1 reached 1.0 |
| Button press reached HAL | Pass; button mask reached 2 |
| Explicit disable transitions | Pass |
| Timeout after closing the enabled app | Pass; HAL disabled |

I operated the real app's mode and enable buttons, held its virtual joystick keys, and observed the corresponding changes through WPILib's HAL APIs. The app also displayed green communications and code indicators and WPILib simulation's 12.00 V response.

## Scope

The fixture initializes official HAL simulation, loads the official DS socket extension, and marks the simulated program started so it advertises code present. It does **not** inject enable/mode/joystick values into HAL; those arrive from QDriverStation over UDP. It records 19 HAL state transitions, then checks the captured data with deterministic assertions.

This verifies driver-station-to-WPILib-simulation integration. It does not run your team's robot program, which was not provided, and does not test roboRIO firmware or the VH-109 radio network. Simulation's receiver is a partial implementation of the real roboRIO network layer, so a pass is not hardware certification.

Your saved roboRIO destination was restored to **10.22.7.2**, and the virtual joystick was restored to disabled.

## Evidence and reproduction

- `checks.json`: all nine assertion results.
- `trace.json`: actual HAL snapshots and QDriverStation logs.
- The repository includes `wpilib-sim.ts` and `check-wpilib-sim.ts`.

The libraries were extracted from this Mac's WPILib 2026.2.1 Maven artifacts: `hal-cpp`, `halsim_ds_socket`, `wpiutil-cpp`, and `wpinet-cpp`, using their `osxuniversal` archives. The test loads the original universal libraries using Bun FFI.

From the repository root, with other driver stations closed:

```sh
bun prepare-wpilib-sim.ts
DYLD_LIBRARY_PATH="$PWD/work/wpilib-sim/osx/universal/shared" bun wpilib-sim.ts /path/to/QDriverStation.app/Contents/MacOS/QDriverStation
```

The fixture points QDriverStation at loopback and enables its virtual joystick temporarily. Use the app to exercise Teleop, Autonomous and Test enable states and the virtual `W` and `1` keys, then quit the app while simulated Test mode is enabled to exercise the official timeout. Stop the fixture with Ctrl-C after HAL reports disabled; it saves the trace and restores settings.

```sh
bun check-wpilib-sim.ts work/wpilib-sim-results.json
```

Upstream reference: [WPILib 2026.2.1 DS socket receiver](https://github.com/wpilibsuite/allwpilib/blob/v2026.2.1/simulation/halsim_ds_socket/src/main/native/cpp/main.cpp), [packet decoding into HAL](https://github.com/wpilibsuite/allwpilib/blob/v2026.2.1/simulation/halsim_ds_socket/src/main/native/cpp/DSCommPacket.cpp).
