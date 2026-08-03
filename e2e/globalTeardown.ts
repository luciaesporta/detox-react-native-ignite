import detoxGlobalTeardown from "detox/runners/jest/globalTeardown"

import { stopMockApi } from "./mocks/server"

/**
 * Detox tears down first so nothing is still talking to the stub when it closes.
 */
export default async function globalTeardown(): Promise<void> {
  await detoxGlobalTeardown()
  await stopMockApi()
}
