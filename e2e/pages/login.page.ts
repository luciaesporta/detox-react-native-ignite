import { by, element, expect } from "detox"

class LoginPage {
  private get heading() {
    return element(by.id("login-heading"))
  }

  private get emailInput() {
    return element(by.id("email-input"))
  }

  private get passwordInput() {
    return element(by.id("password-input"))
  }

  private get loginButton() {
    return element(by.id("login-button"))
  }

  async isDisplayed(): Promise<void> {
    await expect(this.heading).toBeVisible()
  }

  async fillEmail(email: string): Promise<void> {
    await this.emailInput.replaceText(email)
  }

  async fillPassword(password: string): Promise<void> {
    await this.passwordInput.replaceText(password)
  }

  async tapLogin(): Promise<void> {
    await this.loginButton.tap()
  }

  async login(email: string, password: string): Promise<void> {
    await this.fillEmail(email)
    await this.fillPassword(password)
    await this.tapLogin()
  }

  async expectValidationError(): Promise<void> {
    await expect(element(by.text("must be a valid email address"))).toBeVisible()
  }

  async expectBlankError(): Promise<void> {
    await expect(element(by.text("can't be blank"))).toBeVisible()
  }
}

export const loginPage = new LoginPage()
