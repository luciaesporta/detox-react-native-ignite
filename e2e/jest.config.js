/** @type {import('jest').Config} */
module.exports = {
  maxWorkers: 1,
  globalSetup: "detox/runners/jest/globalSetup",
  globalTeardown: "detox/runners/jest/globalTeardown",
  testEnvironment: "detox/runners/jest/testEnvironment",
  setupFilesAfterEnv: ["./setup.ts"],
  testRunner: "jest-circus/runner",
  testTimeout: 120_000,
  testMatch: ["<rootDir>/specs/**/*.spec.ts"],
  transform: {
    "\\.tsx?$": "ts-jest",
  },
  reporters: [
    "detox/runners/jest/reporter",
    [
      "jest-allure2-reporter",
      {
        resultsDir: "allure-results",
        testCase: {
          labels: {
            suite: ({ testCase }) => testCase.ancestorTitles[0],
            tag: ({ testCase }) => {
              const match = testCase.ancestorTitles[0]?.match(/@(\w+)/)
              return match ? [match[1]] : []
            },
          },
        },
      },
    ],
  ],
  verbose: true,
}
