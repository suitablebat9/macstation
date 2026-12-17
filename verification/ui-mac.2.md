# Numeric control fix — 21.04-mac.2

The native timing fields overlapped their plus/minus buttons. The shared Spinbox now reserves fixed side regions for the buttons and a separate editable value area. Practice timing fields respect its minimum width, and the joystick POV field no longer forces a narrower width. Team numbers use plain digits. Shared dropdowns now draw one chevron.

Verified in the installed native app:

- Values 0, 100, 150 and team 2207 fit without overlap at the current display scale.
- Countdown increment/decrement worked, changing 5 to 6 and back.
- Direct typing accepted 150 and 0; the original teleop value 100 was restored.
- Virtual joystick range and joystick POV controls were visually inspected.
- Settings persisted as team 2207, countdown 5, teleop 100, virtual joystick disabled, and robot address 10.22.7.2.
- Installed bundle passes strict deep signature verification; runtime audit found 120 arm64 binaries and no Homebrew load dependencies.
- Final disabled loopback probe: 2406 packets, valid time/joystick tags, status reception and loss handling, zero assertion failures. An initial short rerun missed replies; two extended runs passed without transport changes. Startup reliability is not claimed from that result.

The underlying protocol source is unchanged: SHA-256 `b0881a33ead8c4b390459e6ef761f3b58d75b98e40664133c457a206c607721c`. Prior WPILib 2026.2.1 simulation established mode, enable/disable and joystick delivery into HAL. Actual robot motor control is implemented but remains physically unverified. No physical robot was enabled during these UI checks.
