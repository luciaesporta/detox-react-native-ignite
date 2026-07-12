import { device } from "detox"

import { INVALID_EMAILS } from "../data/credentials"
import { loginPage } from "../pages/login.page"

describe("@regression - Login Validation", () => {
  beforeEach(async () => {
    await device.launchApp({ newInstance: true })
  })

  it("should show validation error for empty email", async () => {
    await loginPage.fillEmail(INVALID_EMAILS.empty)
    await loginPage.fillPassword("anyPassword")
    await loginPage.tapLogin()
    await loginPage.expectBlankError()
  })

  it("should show validation error for invalid email format", async () => {
    await loginPage.fillEmail(INVALID_EMAILS.noAtSign)
    await loginPage.fillPassword("anyPassword")
    await loginPage.tapLogin()
    await loginPage.expectValidationError()
  })
})
