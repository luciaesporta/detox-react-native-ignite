// Detox ships .d.ts files for most of runners/jest, but not for globalSetup and
// globalTeardown, so importing them to wrap with our own trips TS7016. They are
// plain default-exported async functions; declaring that is enough and keeps the
// wrappers in e2e/globalSetup.ts and e2e/globalTeardown.ts type checked.
declare module "detox/runners/jest/globalSetup" {
  const globalSetup: () => Promise<void>
  export default globalSetup
}

declare module "detox/runners/jest/globalTeardown" {
  const globalTeardown: () => Promise<void>
  export default globalTeardown
}
