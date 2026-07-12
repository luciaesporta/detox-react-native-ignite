# Detox React Native Demo

End-to-end testing showcase for React Native using [Detox](https://wix.github.io/Detox/), built on top of [Ignite](https://github.com/infinitered/ignite) boilerplate.

## Why Detox for React Native

| Criteria | Detox | Appium |
|----------|-------|--------|
| **Synchronization** | Gray-box: automatically waits for animations, network, and JS thread to idle before assertions | Black-box: relies on explicit waits (`waitForVisible`, polling) |
| **Speed** | Tests run ~3-5x faster due to built-in sync mechanism | Slower; requires WebDriver HTTP round-trips and manual waits |
| **Flakiness** | Low — gray-box sync eliminates most timing issues | Higher — black-box approach requires careful wait strategies |
| **React Native support** | First-class; understands RN bridge, Hermes, and JS thread | Generic mobile framework; no RN-specific optimizations |
| **Cross-platform** | iOS simulators and Android emulators only | Real devices, cloud farms (BrowserStack, Sauce Labs), any platform |
| **Ecosystem** | Jest-based, RN-only | Multi-language, multi-platform, large plugin ecosystem |

**When to choose Detox:** You are testing a React Native app, speed and reliability matter, and you only need simulator/emulator coverage.

**When to choose Appium:** You need real device testing, cross-platform (native + web), cloud device farm integration, or your app is not React Native.

## Architecture Decisions

### Page Object Model (POM)

Tests use POM to separate element locators from test logic. Each page object:
- Encapsulates **testIDs as private getters** — locators change in one place
- Exposes **semantic actions** (`login()`, `navigateToDemo()`) — tests read like user stories
- Returns `Promise<void>` — keeps assertion control in the spec

### testIDs over text matchers

We prefer `by.id()` over `by.text()` because:
- testIDs survive i18n/l10n changes
- testIDs are explicit contracts between dev and QA
- Text matchers are used only for tab labels and validation messages (dynamic content)

### Jest as test runner

Detox is tightly integrated with Jest via custom test environment (`detox/runners/jest/testEnvironment`). Jest provides:
- `describe`/`it` blocks for grouping and tagging (`@smoke`, `@regression`)
- `beforeAll`/`beforeEach` hooks for device lifecycle
- Familiar assertion API via Detox matchers

## Test Structure

```
e2e/
  pages/           # Page Objects
    login.page.ts
    welcome.page.ts
    demo.page.ts
  specs/           # Test specifications
    login-happy-path.spec.ts   @smoke
    login-validation.spec.ts   @regression
    navigation.spec.ts         @regression
    deep-linking.spec.ts       @regression
    reload.spec.ts             @regression
  data/            # Test data and fixtures
    credentials.ts
  utils/           # Shared helpers
  setup.ts         # Global setup (device.launchApp)
  jest.config.js   # Jest configuration for Detox
  tsconfig.json    # Strict TypeScript config
```

## Trade-offs and Limitations

- **No real device support** — Detox only works with simulators (iOS) and emulators (Android). For real device testing, you need Appium or a complementary tool.
- **No cross-app testing** — Detox controls one app at a time. Testing flows that involve other apps (camera, contacts, OAuth browser redirects) requires workarounds or mocks.
- **iOS CI cost** — macOS runners (GitHub Actions, CircleCI) are 10x more expensive than Linux. This project only runs Android in CI.
- **Expo compatibility** — `expo-dev-client` must be removed for Detox instrumentation to work. Debug builds use Metro bundler; release builds embed the JS bundle.
- **Gray-box trade-off** — Detox's sync mechanism assumes the app eventually idles. Apps with persistent animations, WebSocket connections, or polling timers may need `device.disableSynchronization()` workarounds.
- **Android emulator telnet auth** — Detox uses telnet to communicate with Android emulators. An empty `~/.emulator_console_auth_token` file causes connection failures.

## Setup

### Prerequisites

- Node.js >= 22
- Java JDK 21 (Temurin recommended)
- Android Studio with an emulator (API 34+)
- Xcode (for iOS, optional)

### Install

```bash
npm install
```

### Build

```bash
# Android debug (first time takes ~5 min)
cd android && ./gradlew assembleDebug assembleAndroidTest \
  -DtestBuildType=debug \
  -PreactNativeArchitectures=arm64-v8a && cd ..
```

### Run Tests

```bash
# Start emulator first, then:
npx detox test --configuration android.emu.debug

# Run only smoke tests:
npx detox test --configuration android.emu.debug --grep "@smoke"

# Run only regression tests:
npx detox test --configuration android.emu.debug --grep "@regression"
```

## Stack

| Component | Version |
|-----------|---------|
| React Native | 0.83.6 |
| Expo | 55 |
| Detox | 20.51.4 |
| Jest | 30 |
| TypeScript | 5.8 |
| Gradle | 8.14.2 |
