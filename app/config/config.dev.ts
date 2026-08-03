/**
 * These are configuration settings for the dev environment.
 *
 * Do not include API secrets in this file or anywhere in your JS.
 *
 * https://reactnative.dev/docs/security#storing-sensitive-info
 */
export default {
  // Same override as config.prod.ts, so a debug end-to-end build stubs too.
  API_URL: process.env.EXPO_PUBLIC_API_URL ?? "https://api.rss2json.com/v1/",
}
