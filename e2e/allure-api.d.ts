// jest-allure2-reporter only advertises the types for its `/api` subpath through
// its package.json "exports" map, which the node10 module resolver ignores.
// e2e/tsconfig.json cannot switch to node16 resolution to read it: ts-jest
// coerces the module kind back to CommonJS and warns (TS151002) unless
// isolatedModules is on, and isolatedModules would disable type checking of the
// specs entirely.
//
// So point the subpath at the same declarations by their real path, which the
// node10 resolver does reach. This keeps the actual types, unlike a bare
// `declare module "jest-allure2-reporter/api"`, which would resolve to `any`.
declare module "jest-allure2-reporter/api" {
  export * from "jest-allure2-reporter/dist/api"
}
