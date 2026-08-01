import { by, device, element, expect, waitFor } from "detox"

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

  // The only test here that needs waitFor, and only because synchronization is
  // off for it. This screen fetches episodes from api.rss2json.com on mount,
  // and Detox waits for in-flight requests to settle before treating the app as
  // idle, so a slow response from that third-party API blocks every matcher --
  // the screen is rendered, Detox just will not look at it yet. With sync
  // disabled nothing waits on Detox's behalf, so the wait has to be explicit.
  // Restored in a finally so the rest of the suite keeps automatic waiting.
  it("should open podcast screen via deep link", async () => {
    await device.launchApp({ url: `${SCHEME}://podcast`, newInstance: false })
    await device.disableSynchronization()
    try {
      await waitFor(element(by.text("Podcast")))
        .toBeVisible()
        .withTimeout(10_000)
    } finally {
      await device.enableSynchronization()
    }
  })

  // These two keep plain expect: Detox's synchronization already waits for the
  // navigation to settle, and an explicit wait here would only hide it if that
  // ever stopped being true.
  it("should open community screen via deep link", async () => {
    await device.launchApp({ url: `${SCHEME}://community`, newInstance: false })
    await expect(element(by.text("Community"))).toBeVisible()
  })

  it("should open debug screen via deep link", async () => {
    await device.launchApp({ url: `${SCHEME}://debug`, newInstance: false })
    await expect(element(by.text("Debug")).atIndex(0)).toBeVisible()
  })
})
