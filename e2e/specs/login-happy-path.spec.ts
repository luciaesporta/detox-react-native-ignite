import { device } from "detox"

import { VALID_USER } from "../data/credentials"
import { loginPage } from "../pages/login.page"
import { welcomePage } from "../pages/welcome.page"

describe("@smoke - Login Happy Path", () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true })
  })

  it("should display the login screen", async () => {
    await loginPage.isDisplayed()
  })

  it("should login with valid credentials", async () => {
    await loginPage.login(VALID_USER.email, VALID_USER.password)
  })

  it("should navigate to the welcome screen after login", async () => {
    await welcomePage.isDisplayed()
  })
})
