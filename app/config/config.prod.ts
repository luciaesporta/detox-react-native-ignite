/**
 * These are configuration settings for the production environment.
 *
 * Do not include API secrets in this file or anywhere in your JS.
 *
 * https://reactnative.dev/docs/security#storing-sensitive-info
 */
export default {
  /**
   * Metro inlines EXPO_PUBLIC_* variables at bundle time, so the end-to-end
   * build can point this at a local stub instead of the live third-party API.
   * Unset, which is every normal build, leaves the real one.
   */
  API_URL: process.env.EXPO_PUBLIC_API_URL ?? "https://api.rss2json.com/v1/",
}
