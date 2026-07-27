// jest-allure2-reporter only advertises the types for its `/api` subpath through
// its package.json "exports" map, which the node10 module resolver ignores.
// e2e/tsconfig.json cannot switch to a resolver that reads it: node16 resolution
// requires module node16, and ts-jest coerces the module kind back to CommonJS
// and warns (TS151002) unless isolatedModules is on, which would disable type
// checking of the specs.
//
// So point the subpath at the same declarations by their real path, which the
// node10 resolver does reach. This keeps the actual types, unlike a bare
// `declare module "jest-allure2-reporter/api"`, which would resolve to `any`.
//
// This override is deliberately scoped to the e2e project: the root tsconfig
// resolves the subpath correctly on its own (moduleResolution "bundler"), and an
// ambient declaration would take precedence and break it. That is why the root
// tsconfig excludes e2e/, as it already does for test/.
declare module "jest-allure2-reporter/api" {
  export * from "jest-allure2-reporter/dist/api"
}
