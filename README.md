# blexpo

A React Native (Expo) app for experimenting with Bluetooth Low Energy and Classic Bluetooth on Android. Built to learn how to scan, connect, and listen to real-time BT data — and how to communicate with other Android apps via native intents.

Not a product. More of a reusable base structure that can be dropped into other projects.

---

## What it does

- **BLE scanning & connection** — scans for nearby BLE devices, connects, auto-discovers services/characteristics, and monitors incoming notifications in real time
- **Classic Bluetooth scanning & connection** — lists paired devices, connects, and reads serial-style data streams
- **Terminal view** — live log screen showing all incoming data from the connected device
- **Pavo / intent bridge** — native Android module that sends intents to an external POS app and listens for results back (inter-app communication example)

## Stack

- Expo (React Native) + TypeScript
- NativeWind (Tailwind CSS)
- Zustand (state management)
- react-native-ble-plx
- react-native-bluetooth-classic
- Custom Kotlin native module (PavoModule)

## Structure

```
src/
  app/         # Expo Router screens (tabs: scanner, pavo, terminal)
  components/  # BLE and Classic scanner UI components
  hooks/       # useBleScanner, useBleConnection, useClassicScanner, useClassicConnection
  services/    # BLE manager singleton, permission handler
  store/       # Zustand bluetooth store (connected device, logs, buffer)
  constants/   # Shared constants

android/
  app/src/main/java/.../PavoModule.kt   # Native intent bridge
```

## Platform

Android only (BLE permissions and intent communication are Android-specific).

## Purpose

This project was built purely for learning — exploring how Expo and React Native handle BLE, Classic Bluetooth, and native Android interop in a single app. The patterns here (hook-based scanner/connection, buffered log store, native event bridge) can be reused or adapted in other projects.
