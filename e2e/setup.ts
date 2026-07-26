import { device } from "detox"
import { allure } from "jest-allure2-reporter/api"
import * as fs from "fs"

afterEach(async () => {
  const testName =
    expect.getState().currentTestName?.replace(/[^a-zA-Z0-9]/g, "_") ?? "unknown"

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
