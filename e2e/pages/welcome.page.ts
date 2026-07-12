import { by, element, waitFor } from "detox"

class WelcomePage {
  private get heading() {
    return element(by.id("welcome-heading"))
  }

  private get nextScreenButton() {
    return element(by.id("next-screen-button"))
  }

  async isDisplayed(): Promise<void> {
    await waitFor(this.heading).toBeVisible().withTimeout(5000)
  }

  async navigateToDemo(): Promise<void> {
    await this.nextScreenButton.tap()
  }
}

export const welcomePage = new WelcomePage()
