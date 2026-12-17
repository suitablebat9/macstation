# GameSir axis mapping — 21.04-mac.4

Reproduced with the physical GameSir G7 SE: native SDL raw idle values were `[128,128,128,128,-32768,-32768]`. The legacy generic macOS profile treated raw axis 4 as a stick although it is a trigger. That profile also differed from the WPILib XboxController axis order.

The GameSir profile now reads native HID axes directly and emits WPILib order `[LX,LY,LT,RT,RX,RY]` from raw `[LX,LY,RX,RY,LT,RT]`. Triggers normalize their full signed raw range to 0..1; centered stick noise below 2% is zeroed. Standard SDL controller axis events are likewise translated from SDL order to WPILib order. Raw GameSir axes are polled so neutral values do not depend on receiving a change event after startup.

The actual installed mac.4 app was tested with the physical controller and the official WPILib 2026.2.1 DS socket/HAL simulator, with the virtual joystick disabled. Every complete six-axis idle sample was `[0,0,0,0,0,0]`, and HAL remained disabled. Run `bun check-neutral-axes.ts verification/neutral-axes-mac.4.json` to check the captured evidence.

Full physical stick/trigger travel, every button mapping, and robot actuation have not been verified. The robot was not enabled.

Ethernet remains separately unresolved: the roboRIO's NetworkTables and console TCP ports are reachable via Ethernet, but disabled DS UDP probes received no replies. Scoped packet capture was approved and is awaiting local administrator authentication. TCP reachability is not counted as UDP driver-station acceptance.
