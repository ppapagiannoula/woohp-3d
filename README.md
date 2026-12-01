# WOOHP Compact — Gadget Lab

A Totally Spies-inspired interactive engineering case study and browser digital twin of a custom battery-powered ESP32-S3 gadget. Built with vanilla JavaScript, Three.js and Vite. The physical device uses C++ / Arduino / PlatformIO and a custom 3D-printed enclosure.

## Run locally

```sh
npm ci
npm run dev
```

Demo PIN: **2580**. Discover hidden protocols through Classified Files. Use the arrow controls or touchscreen gestures, Select, and the camera toolbar. Message and Call simulate incoming iPhone notifications; no real phone pairing is performed.

## Build

```sh
npm run build
npm run preview
```

`npm run build:lib` produces the existing embeddable library target. `npm test` runs deterministic logic tests.

## Hardware

Firmware identifies an ESP32-S3, GC9A01 240×240 LCD, CST816S touch controller and QMI8658 IMU. The accelerometer supports motion detection; the gyroscope is disabled in the original firmware. Wi-Fi supports weather and time synchronization; BLE ANCS supports iPhone notifications on the physical device. Battery: user-specified 3.7 V 620 mAh LiPo with Molex 1.25 mm connector.


The browser enclosure is an approximation, not the original CAD mesh.

## Structure

- `src/whoop.js`: scene, assembly, camera and interaction orchestration
- `src/screen.js`: Canvas device rendering and state machine
- `src/firmware/`: storage and simulated notifications
- `src/interface/`: classified achievement presentation
- `src/scene/`: WebGL resource cleanup
- `src/blueprint.js`: website styling and hardware dossier

## Scope

The emulator is a JavaScript recreation, not a WebAssembly build of the C++ firmware. Sensor, battery and phone readings are simulated. Weather uses Open-Meteo with the existing Athens coordinates. Settings, mood history, mission progress and discoveries are stored locally. No credentials or API keys are required.

Full firmware parity remains a work in progress, including Snake, PIN changes, activity tracking and the complete BLIP state machine. Browser and hardware comparison testing is required before release.

## GitHub Pages

Push the project to the `main` branch of the `woohp-3d` repository. In Settings → Pages, select GitHub Actions as the source. The included workflow runs tests, builds the site and deploys `dist` on each push. The intended URL is `https://ppapagiannoula.github.io/woohp-3d/`.
