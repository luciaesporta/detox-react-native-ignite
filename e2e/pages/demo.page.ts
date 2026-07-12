import { by, element, expect, waitFor } from "detox"

class DemoPage {
  private get showroomTab() {
    return element(by.text("Components"))
  }

  private get communityTab() {
    return element(by.text("Community"))
  }

  private get podcastTab() {
    return element(by.text("Podcast"))
  }

  private get debugTab() {
    return element(by.text("Debug")).atIndex(0)
  }

  async isDisplayed(): Promise<void> {
    await waitFor(this.showroomTab).toBeVisible().withTimeout(5000)
  }

  async tapShowroomTab(): Promise<void> {
    await this.showroomTab.tap()
  }

  async tapCommunityTab(): Promise<void> {
    await this.communityTab.tap()
  }

  async tapPodcastTab(): Promise<void> {
    await this.podcastTab.tap()
  }

  async tapDebugTab(): Promise<void> {
    await this.debugTab.tap()
  }

  async expectShowroomVisible(): Promise<void> {
    await expect(element(by.text("Components"))).toBeVisible()
  }

  async expectPodcastVisible(): Promise<void> {
    await expect(element(by.text("Podcast"))).toBeVisible()
  }

  async expectCommunityVisible(): Promise<void> {
    await expect(element(by.text("Community"))).toBeVisible()
  }
}

export const demoPage = new DemoPage()
