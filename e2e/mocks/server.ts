import * as http from "http"

import { MOCK_FEED } from "./episodes"

/**
 * Stands in for api.rss2json.com during the suite.
 *
 * The podcast screen fetches episodes on mount. Pointing it at a live
 * third-party API means a test can fail because someone else's service was
 * slow, which says nothing about the app. Serving the feed locally makes the
 * screen deterministic and removes that whole class of failure.
 *
 * Runs on the host. The emulator reaches it through the adb reverse that
 * .detoxrc.js declares in reversePorts.
 */

export const MOCK_API_PORT = 9091
export const MOCK_API_URL = `http://localhost:${MOCK_API_PORT}/`

let server: http.Server | undefined

export function startMockApi(): Promise<void> {
  return new Promise((resolve, reject) => {
    server = http.createServer((req, res) => {
      // The app calls `api.json?rss_url=...` relative to the configured base.
      if (req.url?.startsWith("/api.json")) {
        res.writeHead(200, { "Content-Type": "application/json" })
        res.end(JSON.stringify(MOCK_FEED))
        return
      }

      res.writeHead(404, { "Content-Type": "application/json" })
      res.end(JSON.stringify({ status: "error", message: `no stub for ${req.url}` }))
    })

    server.once("error", reject)
    server.listen(MOCK_API_PORT, "127.0.0.1", () => {
      // eslint-disable-next-line no-console
      console.log(`[mock-api] listening on ${MOCK_API_URL}`)
      resolve()
    })
  })
}

export function stopMockApi(): Promise<void> {
  return new Promise((resolve) => {
    if (!server) {
      resolve()
      return
    }
    server.close(() => {
      server = undefined
      resolve()
    })
  })
}
