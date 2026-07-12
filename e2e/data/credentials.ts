export const VALID_USER = {
  email: "test@example.com",
  password: "securePassword123",
} as const

export const INVALID_EMAILS = {
  empty: "",
  tooShort: "ab",
  noAtSign: "invalidemail",
} as const
