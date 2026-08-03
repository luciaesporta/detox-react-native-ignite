/**
 * A fixed feed standing in for api.rss2json.com, shaped like ApiFeedResponse in
 * app/services/api/types.ts.
 *
 * Fixed on purpose: the point of stubbing is that the podcast screen renders the
 * same thing on every run, so a failure means the app changed rather than
 * someone else's feed did.
 */

function episode(index: number) {
  return {
    title: `Test Episode ${index}`,
    pubDate: `2026-01-0${index} 00:00:00`,
    link: `https://example.test/episode-${index}`,
    guid: `test-episode-${index}`,
    author: "Detox Demo",
    thumbnail: "",
    description: `Description for test episode ${index}`,
    content: `Content for test episode ${index}`,
    enclosure: {
      link: `https://example.test/episode-${index}.mp3`,
      type: "audio/mpeg",
      length: 1000,
      duration: 600,
      rating: { scheme: "", value: "" },
    },
    categories: [],
  }
}

export const MOCK_FEED = {
  status: "ok",
  feed: {
    url: "https://example.test/feed",
    title: "Detox Demo Podcast",
    link: "https://example.test",
    author: "Detox Demo",
    description: "A stubbed feed used by the end-to-end suite",
    image: "",
  },
  items: [1, 2, 3].map(episode),
}
