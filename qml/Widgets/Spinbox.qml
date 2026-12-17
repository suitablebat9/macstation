/*
 * Copyright (c) 2015-2020 Alex Spataru <alex_spataru@outlook.com>
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */

import QtQuick 2.15
import QtQuick.Controls 2.15

import "../Globals.js" as Globals

SpinBox {
    id: control
    editable: true
    implicitWidth: Globals.scale (88)
    implicitHeight: Globals.scale (24)
    leftPadding: down.indicator.width + Globals.scale (3)
    rightPadding: up.indicator.width + Globals.scale (3)
    topPadding: 0
    bottomPadding: 0
    font.family: Globals.uiFont
    font.pixelSize: Globals.scale (12)
    textFromValue: function(value, locale) { return value.toString() }
    valueFromText: function(text, locale) { return Number.fromLocaleString(locale, text) }

    contentItem: TextInput {
        text: control.textFromValue(control.value, control.locale)
        font: control.font
        color: Globals.Colors.TextAreaForeground
        horizontalAlignment: TextInput.AlignHCenter
        verticalAlignment: TextInput.AlignVCenter
        readOnly: !control.editable
        validator: control.validator
        inputMethodHints: Qt.ImhFormattedNumbersOnly
        selectByMouse: true
        clip: true
    }

    down.indicator: Rectangle {
        x: 0
        width: Globals.scale (22)
        height: control.height
        color: control.down.pressed ? Globals.Colors.WidgetBackgroundHighlight : "#DEDEDE"
        Text {
            anchors.centerIn: parent
            text: "−"
            font.pixelSize: Globals.scale (18)
            color: control.enabled && control.value > control.from ? "#282828" : "#969696"
        }
    }

    up.indicator: Rectangle {
        x: control.width - width
        width: Globals.scale (22)
        height: control.height
        color: control.up.pressed ? Globals.Colors.WidgetBackgroundHighlight : "#DEDEDE"
        Text {
            anchors.centerIn: parent
            text: "+"
            font.pixelSize: Globals.scale (18)
            color: control.enabled && control.value < control.to ? "#282828" : "#969696"
        }
    }

    background: Rectangle {
        implicitWidth: parent.width
        implicitHeight: parent.height
        border.width: Globals.scale (1)
        opacity: parent.enabled ? 1 : 0.5
        color: Globals.Colors.TextAreaBackground
        border.color: Globals.Colors.WidgetBorder

        Behavior on opacity {
            NumberAnimation {
                duration: Globals.slowAnimation
            }
        }
    }
}
