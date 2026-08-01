import { by, device, element, waitFor } from "detox"

import { VALID_USER } from "../data/credentials"
import { loginPage } from "../pages/login.page"
import { welcomePage } from "../pages/welcome.page"

const SCHEME = "detox-react-native-demo"

// A deep link is delivered as an OS intent and handled asynchronously by the
// navigator, which is outside what Detox's synchronization can wait on. Poll
// for the destination instead of asserting immediately after launchApp.
const DEEP_LINK_TIMEOUT = 10_000

describe("@regression - Deep Linking", () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true })
    await loginPage.login(VALID_USER.email, VALID_USER.password)
    // login() ends at the button tap, so without this the first deep link can
    // be fired while the post-login navigation is still in flight, and get
    // dropped. Same anchor navigation.spec.ts already uses.
    await welcomePage.isDisplayed()
  })

  // The podcast screen is the only one that hits the network on mount: it
  // fetches episodes from api.rss2json.com. Detox is gray-box and waits for
  // in-flight requests to settle before it considers the app idle, so a slow
  // response from that third-party API blocks every matcher — the screen is
  // there, Detox just will not look at it yet. Synchronization is turned off
  // for the assertion and restored afterwards so the rest of the suite keeps
  // the automatic waiting that makes Detox worth using.
  it("should open podcast screen via deep link", async () => {
    await device.launchApp({ url: `${SCHEME}://podcast`, newInstance: false })
    await device.disableSynchronization()
    try {
      await waitFor(element(by.text("Podcast")))
        .toBeVisible()
        .withTimeout(DEEP_LINK_TIMEOUT)
    } finally {
      await device.enableSynchronization()
    }
  })

  it("should open community screen via deep link", async () => {
    await device.launchApp({ url: `${SCHEME}://community`, newInstance: false })
    await waitFor(element(by.text("Community")))
      .toBeVisible()
      .withTimeout(DEEP_LINK_TIMEOUT)
  })

  it("should open debug screen via deep link", async () => {
    await device.launchApp({ url: `${SCHEME}://debug`, newInstance: false })
    await waitFor(element(by.text("Debug")).atIndex(0))
      .toBeVisible()
      .withTimeout(DEEP_LINK_TIMEOUT)
  })
})
