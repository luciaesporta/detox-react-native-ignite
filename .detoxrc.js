/** @type {Detox.DetoxConfig} */
module.exports = {
  logger: {
    level: process.env.CI ? 'debug' : undefined,
  },
  testRunner: {
    args: {
      config: 'e2e/jest.config.js',
      // No maxWorkers override: it would shadow the value in e2e/jest.config.js.
      // Parallel workers need one emulator each, and CI attaches to a single one.
      _: ['e2e/specs'],
    },
  },
  artifacts: {
    rootDir: 'artifacts',
    plugins: {
      log: 'failing',
      screenshot: 'all',
    },
  },
  apps: {
    // EXPO_PUBLIC_API_URL is inlined by Metro during the bundle step, pointing
    // the app at the stub in e2e/mocks/server.ts instead of api.rss2json.com.
    // reversePorts is what lets the emulator's localhost reach it on the host.
    'android.debug': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/debug/app-debug.apk',
      testBinaryPath: 'android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk',
      build:
        'npx expo prebuild --platform android --clean && cd android && EXPO_PUBLIC_API_URL=http://localhost:9091/ ./gradlew :app:assembleDebug :app:assembleAndroidTest -DtestBuildType=debug && cd ..',
      reversePorts: [8081, 9091],
    },
    'android.release': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/release/app-release.apk',
      testBinaryPath: 'android/app/build/outputs/apk/androidTest/release/app-release-androidTest.apk',
      build:
        'npx expo prebuild --platform android --clean && cd android && EXPO_PUBLIC_API_URL=http://localhost:9091/ ./gradlew :app:assembleRelease :app:assembleAndroidTest -DtestBuildType=release && cd ..',
      reversePorts: [9091],
    },
  },
  devices: {
    emulator: {
      type: 'android.emulator',
      device: {
        avdName: process.env.CI ? 'test' : 'Pixel_7',
      },
    },
    attached: {
      type: 'android.attached',
      device: {
        adbName: 'emulator-5554',
      },
    },
  },
  configurations: {
    'android.emu.debug': {
      device: 'emulator',
      app: 'android.debug',
    },
    'android.emu.release': {
      device: 'emulator',
      app: 'android.release',
    },
    'android.att.debug': {
      device: 'attached',
      app: 'android.debug',
    },
    // Used by CI: a release app has the JS bundle baked in, so it needs no
    // Metro server and starts fast enough for an emulated, software-rendered
    // device.
    'android.att.release': {
      device: 'attached',
      app: 'android.release',
    },
  },
};
