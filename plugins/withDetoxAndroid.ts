import {
  AndroidConfig,
  ConfigPlugin,
  withAndroidManifest,
  withAppBuildGradle,
  withDangerousMod,
  withProjectBuildGradle,
} from "@expo/config-plugins"
import * as fs from "fs"
import * as path from "path"

/**
 * Detox needs native changes on Android that the Expo template does not ship:
 * an instrumentation entry point, its androidTest dependencies, a testBuildType
 * that can be selected from the command line, and cleartext access to the host
 * machine so the app can reach the Detox test server.
 *
 * `android/` is generated and untracked, so making those edits by hand means
 * they survive only on the machine that made them — `expo prebuild --clean`
 * discards them, and a fresh checkout (CI included) never had them. Injecting
 * them here keeps the native project reproducible from source.
 */

// Detox ships its Android library inside the npm package rather than to a
// public repository, so the local maven repo below has to be declared for it.
const DETOX_MAVEN_REPO = `    maven { url "$rootDir/../node_modules/detox/Detox-android" }`

/**
 * Pinned to the installed npm package. `com.wix:detox:+` is what Detox's docs
 * suggest, but a dynamic version also matches an unrelated com.wix:detox 0.1.1
 * on Maven Central, and resolving to that drags in androidx.test 1.2.0 whose
 * activities predate the android:exported requirement, which then fails the
 * manifest merger on targetSdk 31+.
 */
function detoxAndroidTestDeps(version: string): string {
  return `    androidTestImplementation('com.wix:detox:${version}')
    androidTestImplementation 'junit:junit:4.13.2'`
}

// Neither line is in the Expo template. testBuildType is read from a system
// property so CI can build the androidTest APK against the release variant.
const DEFAULT_CONFIG_TEST_SETUP = `        testBuildType System.getProperty('testBuildType', 'debug')
        testInstrumentationRunner 'androidx.test.runner.AndroidJUnitRunner'`

/**
 * Detox drives the app from an Espresso test rather than from JS, so the APK
 * needs this class as its instrumentation entry point.
 */
function detoxTestJava(packageName: string): string {
  return `package ${packageName};

import com.wix.detox.Detox;
import com.wix.detox.config.DetoxConfig;

import org.junit.Rule;
import org.junit.Test;
import org.junit.runner.RunWith;

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.filters.LargeTest;
import androidx.test.rule.ActivityTestRule;

@RunWith(AndroidJUnit4.class)
@LargeTest
public class DetoxTest {
    @Rule
    public ActivityTestRule<MainActivity> mActivityRule = new ActivityTestRule<>(MainActivity.class, false, false);

    @Test
    public void runDetoxTests() {
        DetoxConfig detoxConfig = new DetoxConfig();
        detoxConfig.idlePolicyConfig.masterTimeoutSec = 90;
        detoxConfig.idlePolicyConfig.idleResourceTimeoutSec = 60;
        detoxConfig.rnContextLoadTimeoutSec = (BuildConfig.DEBUG ? 180 : 60);

        Detox.runTests(mActivityRule, detoxConfig);
    }
}
`
}

/**
 * Release builds block cleartext traffic by default from targetSdk 28 on, which
 * stops the app from opening its ws:// connection back to Detox. Permit it for
 * the loopback addresses only — 10.0.2.2 is how an emulator reaches the host —
 * rather than switching on usesCleartextTraffic for every destination.
 */
const NETWORK_SECURITY_CONFIG = `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <domain-config cleartextTrafficPermitted="true">
        <domain includeSubdomains="false">localhost</domain>
        <domain includeSubdomains="false">10.0.2.2</domain>
    </domain-config>
</network-security-config>
`

function installedDetoxVersion(): string {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { version } = require("detox/package.json")
  if (typeof version !== "string") {
    throw new Error("withDetoxAndroid: could not read the installed detox version")
  }
  return version
}

const withDetoxMavenRepo: ConfigPlugin = (config) =>
  withProjectBuildGradle(config, (cfg) => {
    if (cfg.modResults.contents.includes("detox/Detox-android")) {
      return cfg
    }

    const patched = cfg.modResults.contents.replace(
      /^(allprojects \{\s*\n\s*repositories \{)$/m,
      `$1\n${DETOX_MAVEN_REPO}`,
    )
    if (patched === cfg.modResults.contents) {
      throw new Error(
        "withDetoxAndroid: could not find allprojects.repositories in the project build.gradle",
      )
    }

    cfg.modResults.contents = patched
    return cfg
  })

const withDetoxBuildGradle: ConfigPlugin = (config) =>
  withAppBuildGradle(config, (cfg) => {
    let contents = cfg.modResults.contents

    if (!contents.includes("testBuildType")) {
      const patched = contents.replace(
        /^(\s*)defaultConfig \{$/m,
        `$&\n${DEFAULT_CONFIG_TEST_SETUP}`,
      )
      if (patched === contents) {
        throw new Error("withDetoxAndroid: could not find defaultConfig block in app/build.gradle")
      }
      contents = patched
    }

    if (!contents.includes("com.wix:detox")) {
      const patched = contents.replace(
        /^dependencies \{$/m,
        `$&\n${detoxAndroidTestDeps(installedDetoxVersion())}`,
      )
      if (patched === contents) {
        throw new Error("withDetoxAndroid: could not find dependencies block in app/build.gradle")
      }
      contents = patched
    }

    cfg.modResults.contents = contents
    return cfg
  })

const withDetoxTestClass: ConfigPlugin = (config) =>
  withDangerousMod(config, [
    "android",
    (cfg) => {
      const packageName = cfg.android?.package
      if (!packageName) {
        throw new Error("withDetoxAndroid: android.package must be set to place DetoxTest.java")
      }

      const dir = path.join(
        cfg.modRequest.platformProjectRoot,
        "app/src/androidTest/java",
        ...packageName.split("."),
      )
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(path.join(dir, "DetoxTest.java"), detoxTestJava(packageName))

      return cfg
    },
  ])

const withDetoxNetworkSecurityConfig: ConfigPlugin = (config) => {
  const withFile = withDangerousMod(config, [
    "android",
    (cfg) => {
      const dir = path.join(cfg.modRequest.platformProjectRoot, "app/src/main/res/xml")
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(path.join(dir, "network_security_config.xml"), NETWORK_SECURITY_CONFIG)
      return cfg
    },
  ])

  return withAndroidManifest(withFile, (cfg) => {
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(cfg.modResults)
    application.$["android:networkSecurityConfig"] = "@xml/network_security_config"
    return cfg
  })
}

const withDetoxAndroid: ConfigPlugin = (config) =>
  withDetoxNetworkSecurityConfig(
    withDetoxTestClass(withDetoxBuildGradle(withDetoxMavenRepo(config))),
  )

export default withDetoxAndroid
