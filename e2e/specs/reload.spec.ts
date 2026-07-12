import { device } from "detox"

import { loginPage } from "../pages/login.page"

describe("@regression - React Native Reload", () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true })
  })

  it("should display login screen initially", async () => {
    await loginPage.isDisplayed()
  })

  it("should maintain state after reloadReactNative", async () => {
    await device.reloadReactNative()
    await loginPage.isDisplayed()
  })

  it("should reset state after full app relaunch", async () => {
    await device.launchApp({ newInstance: true })
    await loginPage.isDisplayed()
  })
})
