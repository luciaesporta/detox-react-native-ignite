// Detox exposes its own `expect` as a global (the UI matcher), which shadows
// Jest's. Import Jest's explicitly to reach getState().
import { expect as jestExpect } from "@jest/globals"
import { device } from "detox"
import * as fs from "fs"
import { allure } from "jest-allure2-reporter/api"

afterEach(async () => {
  const testName = jestExpect.getState().currentTestName?.replace(/[^a-zA-Z0-9]/g, "_") ?? "unknown"

  // Only the capture is tolerated to fail: the device is legitimately absent
  // between specs. Attaching is outside the catch on purpose, so that a broken
  // reporter surfaces as a failure instead of silently producing no report.
  let screenshotPath: string | undefined
  try {
    screenshotPath = await device.takeScreenshot(testName)
  } catch {
    return
  }

  if (screenshotPath && fs.existsSync(screenshotPath)) {
    allure.attachment("Screenshot", fs.readFileSync(screenshotPath), "image/png")
  }
})
