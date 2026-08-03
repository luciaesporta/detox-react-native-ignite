import detoxGlobalSetup from "detox/runners/jest/globalSetup"

import { startMockApi } from "./mocks/server"

/**
 * Wraps Detox's own global setup so the stub API is listening before any device
 * starts. Detox still does all of its usual work; this only adds the server.
 */
export default async function globalSetup(): Promise<void> {
  await startMockApi()
  await detoxGlobalSetup()
}
