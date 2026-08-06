import { by, device, element, expect } from "detox"

import { VALID_USER } from "../data/credentials"
import { loginPage } from "../pages/login.page"
import { welcomePage } from "../pages/welcome.page"

const SCHEME = "detox-react-native-demo"

describe("@regression - Deep Linking", () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true })
    await loginPage.login(VALID_USER.email, VALID_USER.password)
    // login() ends at the button tap, so anchor on the screen it navigates to.
    // Same anchor navigation.spec.ts already uses.
    await welcomePage.isDisplayed()
  })

  // The podcast screen fetches on mount, which used to need synchronization
  // turned off here: the request went to a live third-party API and Detox waits
  // for in-flight requests before treating the app as idle. That fetch is
  // stubbed locally now, so the wait is bounded and Detox can do its own
  // waiting again.
  it("should open podcast screen via deep link", async () => {
    await device.launchApp({ url: `${SCHEME}://podcast`, newInstance: false })
    await expect(element(by.text("Podcast"))).toBeVisible()
  })

  it("should open community screen via deep link", async () => {
    await device.launchApp({ url: `${SCHEME}://community`, newInstance: false })
    await expect(element(by.text("Community"))).toBeVisible()
  })

  it("should open debug screen via deep link", async () => {
    await device.launchApp({ url: `${SCHEME}://debug`, newInstance: false })
    await expect(element(by.text("Debug")).atIndex(0)).toBeVisible()
  })
})
