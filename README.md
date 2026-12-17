# MacStation

Native Apple Silicon patches for [QDriverStation](https://github.com/FRC-Utilities/QDriverStation), with integration tests against WPILib **2026.2.1's official driver-station socket and HAL simulation libraries**.

The app passed nine simulation checks covering DS attachment, Teleop/Autonomous/Test enable states, joystick axes/buttons, explicit disable and timeout disable. See the [test report](verification/wpilib-2026.2.1/REPORT.md), [raw HAL trace](verification/wpilib-2026.2.1/trace.json), and [assertion results](verification/wpilib-2026.2.1/checks.json).

This is an unofficial local build. Simulation integration is verified; physical roboRIO firmware, VH-109 networking, hardware controllers and a team's robot program have not been tested. It is not a replacement for the official competition Driver Station. The application currently retains its **QDriverStation** name and **FRC 2020** protocol selection; the repository is named MacStation.

## Changes

- `21.04-mac.4`: correct GameSir trigger normalization and WPILib Xbox axis order; [physical neutral-axis verification](verification/axis-neutral-mac.4.md). Ethernet UDP diagnosis remains open.

- `21.04-mac.3`: detect OS-visible USB pads through native HID on macOS and route SDL axis events by instance ID; verified with a USB GameSir G7 SE.

- `21.04-mac.2`: fix overlapping numeric controls and duplicate dropdown arrows; [native UI verification](verification/ui-mac.2.md).

- Native arm64 build using Qt 5.15 and Homebrew SDL2.

- Correct date/time tag framing and current UTC calendar values.

- Correct joystick tag lengths and packed button byte counts; input data continues while time is requested.

- Reject truncated and wrong-version robot status packets.

- Correct fractional voltage decoding.

- Diagnose conflicting driver-station instances on UDP port 1150.

- Include a macOS local-network usage explanation and Qt compatibility fixes.

## Build on Apple Silicon

Prerequisites: Xcode command-line tools, Homebrew Qt 5.15, SDL2, and [Bun](https://bun.sh). The reference build used Qt **5.15.19**, Homebrew **sdl2-compat 2.32.74 / SDL3 3.4.18**, and macOS **27**. Older macOS versions have not been verified.

```sh
git clone https://github.com/suitablebat9/macstation.git
cd macstation
brew install qt@5 sdl2
mkdir -p build
cd build
/opt/homebrew/opt/qt@5/bin/qmake ../NativeMac.pro CONFIG+=release
make -j8
```

The app is `build/QDriverStation.app`. No recursive clone is needed: **LibDS and QJoysticks are vendored**, including the patched LibDS implementation. Upstream revisions are recorded in [SOURCE-REVISIONS.md](SOURCE-REVISIONS.md); all upstream licenses and attribution are preserved.

For a standalone app bundle, run `macdeployqt` with the repository's QML directory, include SDL3 beside SDL2 when using `sdl2-compat`, run `bun bundle-audit.ts /path/to/QDriverStation.app`, and sign the completed bundle locally. The bundled runtime must not depend on `/opt/homebrew` paths. This repository contains source and test evidence; it does not distribute a notarized installer.

## Robot network configuration

Set the team number in the app. For team **2207**, the standard network destinations are roboRIO **10.22.7.2** and radio **10.22.7.1**. Use the **FRC 2020** protocol selection. Network reachability and robot-side acceptance must still be measured on actual hardware.

## Replay the captured simulation assertions

```sh
bun check-wpilib-sim.ts verification/wpilib-2026.2.1/trace.json
```

This checks the saved trace; it does **not** run a new live simulation. It writes a fresh summary under `outputs/`.

## Run a live WPILib 2026 simulation test

Install WPILib **2026.2.1** and launch the app once to initialize its preferences. Close all driver stations before testing.

```sh
bun prepare-wpilib-sim.ts
DYLD_LIBRARY_PATH="$PWD/work/wpilib-sim/osx/universal/shared" bun wpilib-sim.ts "$PWD/build/QDriverStation.app/Contents/MacOS/QDriverStation"
```

`WPILIB_ROOT` can override the default WPILib directory (`~/wpilib/2026`). The fixture loads official HAL and DS socket libraries; it marks the simulated program started but never injects enable/mode/joystick state into HAL. All tested control state comes from the actual app over loopback UDP.

Use the app to exercise Teleop, Autonomous and Test enable states and its virtual `W` and `1` keys. Quit the app while simulated Test mode is enabled and wait for the HAL output to show disabled, then stop the fixture with Ctrl-C. It saves the trace and restores the previous robot target and virtual joystick preferences. Run the trace assertions:

```sh
bun check-wpilib-sim.ts work/wpilib-sim-results.json
```

Run the separate packet-framing probe with all other driver stations closed:

```sh
bun protocol-probe.ts "$PWD/build/QDriverStation.app/Contents/MacOS/QDriverStation"
```

These fixtures temporarily select **127.0.0.1** and a virtual joystick. They are offline test tools and must not be used to enable a physical robot.

## Attribution and license

QDriverStation was created by **Alex Spataru** and its contributors. MacStation preserves their [MIT license](LICENSE.md), [contributors list](CONTRIBUTORS.md), and [original README](doc/README.upstream.md). Vendored dependencies retain their own license files. WPILib runtime libraries are loaded from a separate WPILib installation and are not committed here.
