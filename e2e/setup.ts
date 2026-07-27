// Detox exposes its own `expect` as a global (the UI matcher), which shadows
// Jest's. Import Jest's explicitly to reach getState().
import { expect as jestExpect } from "@jest/globals"
import { device } from "detox"
import * as fs from "fs"
import { allure } from "jest-allure2-reporter/api"

afterEach(async () => {
  const testName = jestExpect.getState().currentTestName?.replace(/[^a-zA-Z0-9]/g, "_") ?? "unknown"

  try {
    const screenshotPath = await device.takeScreenshot(testName)
    if (screenshotPath && fs.existsSync(screenshotPath)) {
      const content = fs.readFileSync(screenshotPath)
      allure.attachment("Screenshot", content, "image/png")
    }
  } catch {
    // Device may not be available between specs
  }
})
