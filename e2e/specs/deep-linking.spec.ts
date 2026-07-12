import { by, device, element, expect } from "detox"

import { VALID_USER } from "../data/credentials"
import { loginPage } from "../pages/login.page"

const SCHEME = "detox-react-native-demo"

describe("@regression - Deep Linking", () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true })
    await loginPage.login(VALID_USER.email, VALID_USER.password)
  })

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
