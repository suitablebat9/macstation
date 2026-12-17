# USB controller detection — 21.04-mac.3

The attached USB GameSir G7 SE was visible to macOS HID services (vendor 0x3537, product 0x1082), but the bundled SDL controller library enumerated zero devices with its defaults. With `SDL_JOYSTICK_MFI=0`, the same library enumerated the controller through native HID. Disabling HIDAPI alone did not fix detection.

The app now selects the native HID/HIDAPI path on macOS before SDL initialization. Axis-event routing also now uses `SDL_GameControllerFromInstanceID`, because event `which` fields contain instance IDs, not the device indices expected by `SDL_IsGameController`.

Verified with the actual connected controller:

- Before update: native app showed no joysticks.
- After update: installed mac.3 app lists the GameSir controller, joystick indicator green, 6 axes / 17 buttons / 1 POV visible.
- Official WPILib 2026.2.1 DS socket simulation received those same input dimensions from the app while the virtual joystick was disabled.
- HAL remained disabled throughout the physical-controller simulation check. No physical robot was enabled.
- Installed app signature and arm64 runtime audit passed.

These checks establish detection and input-packet delivery; they do not prove every physical button mapping, stick travel range, or actual robot actuation. Other controller models have not been tested with this backend selection.

Reproduce the library diagnosis with `bun controller-probe.ts` and `bun controller-probe.ts --native-hid`. Run `SIM_BASELINE=1 SIM_PHYSICAL=1` with the documented live simulation fixture to select a physical-controller-only test. Check the resulting trace using `bun check-controller-sim.ts /path/to/trace.json`.
