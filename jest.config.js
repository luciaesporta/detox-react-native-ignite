/** @type {import('@jest/types').Config.ProjectConfig} */
module.exports = {
  preset: "jest-expo",
  setupFiles: ["<rootDir>/test/setup.ts"],
  // e2e/ holds the Detox specs. They need a real device and run under
  // e2e/jest.config.js via `detox test`, so keep them out of the unit run.
  testPathIgnorePatterns: ["/node_modules/", "<rootDir>/e2e/"],
}
