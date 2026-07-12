import { device } from "detox"

import { VALID_USER } from "../data/credentials"
import { demoPage } from "../pages/demo.page"
import { loginPage } from "../pages/login.page"
import { welcomePage } from "../pages/welcome.page"

describe("@regression - Navigation Between Stacks", () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true })
    await loginPage.login(VALID_USER.email, VALID_USER.password)
    await welcomePage.isDisplayed()
  })

  it("should navigate from welcome to demo tabs", async () => {
    await welcomePage.navigateToDemo()
    await demoPage.isDisplayed()
  })

  it("should switch between bottom tabs", async () => {
    await demoPage.tapPodcastTab()
    await demoPage.expectPodcastVisible()

    await demoPage.tapCommunityTab()
    await demoPage.expectCommunityVisible()

    await demoPage.tapShowroomTab()
    await demoPage.expectShowroomVisible()
  })
})
