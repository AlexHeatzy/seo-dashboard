const ACCESS_TOKEN_COOKIE_NAME = "gsc_access_token";

export function parseCookies(cookieHeader = "") {
  return cookieHeader.split(";").reduce((acc, part) => {
    const [rawKey, ...rawValue] = part.trim().split("=");

    if (!rawKey) {
      return acc;
    }

    acc[rawKey] = decodeURIComponent(rawValue.join("=") || "");
    return acc;
  }, {});
}

export function clearAccessTokenCookie(res) {
  res.setHeader(
    "Set-Cookie",
    `${ACCESS_TOKEN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
}

export function getAccessTokenFromCookies(req) {
  const cookies = parseCookies(req?.headers?.cookie || "");
  return cookies[ACCESS_TOKEN_COOKIE_NAME] || null;
}

export function getGoogleErrorMessage(payload) {
  if (payload?.error?.message) {
    return payload.error.message;
  }

  if (typeof payload?.error === "string") {
    return payload.error;
  }

  return "Erreur API Google Search Console.";
}

export function isInvalidGoogleToken(response, payload) {
  return (
    response.status === 401 ||
    payload?.error?.status === "UNAUTHENTICATED" ||
    payload?.error === "invalid_token"
  );
}
