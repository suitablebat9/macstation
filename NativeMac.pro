include(QDriverStation.pro)
macx {
    # Qt 5's equivalent for the Qt 6 API used by current upstream.
    DEFINES += startCommand=start
    QMAKE_APPLE_DEVICE_ARCHS = arm64
    QMAKE_MACOSX_DEPLOYMENT_TARGET = 13.0
    LIBS -= -L$$PWD/lib/QJoysticks/lib/SDL/bin/mac-osx/
    LIBS -= -lSDL2
    LIBS += /opt/homebrew/opt/sdl2/lib/libSDL2.dylib
}
