const secure = process.env.NODE_ENV === "production";

/** `__Host-` needs https, so it is used in production only. */
export const SESSION_COOKIE = secure ? "__Host-apt_session" : "apt_session";

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure,
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
} as const;
