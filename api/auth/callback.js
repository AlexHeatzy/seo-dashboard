import { getMissingCallbackEnv, getOAuthConfig } from "./_oauth.js";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const TOKEN_COOKIE_NAME = "gsc_access_token";

function buildTokenCookie(token, expiresInSeconds) {
  const maxAge = Math.max(0, Number(expiresInSeconds) || 0);
  const parts = [
    `${TOKEN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    `Max-Age=${maxAge}`
  ];

  if (process.env.NODE_ENV === "production") {
    parts.push("Secure");
  }

  return parts.join("; ");
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({
      success: false,
      error: "Methode non autorisee."
    });
    return;
  }

  const code = req.query?.code;

  if (!code) {
    res.status(400).json({
      success: false,
      error: "Code OAuth manquant."
    });
    return;
  }

  const missingVars = getMissingCallbackEnv();

  if (missingVars.length > 0) {
    res.status(500).json({
      success: false,
      error: `Configuration OAuth incomplete. Variables manquantes: ${missingVars.join(", ")}.`
    });
    return;
  }

  const { clientId, clientSecret, redirectUri } = getOAuthConfig(req);

  try {
    const body = new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code"
    });

    const response = await fetch(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      res.status(response.status || 500).json({
        success: false,
        error:
          payload?.error_description ||
          payload?.error ||
          "Echec lors de l'echange du code OAuth."
      });
      return;
    }

    if (!payload?.access_token) {
      res.status(500).json({
        success: false,
        error: "Google n'a pas retourne de access_token."
      });
      return;
    }

    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Set-Cookie", buildTokenCookie(payload.access_token, payload.expires_in));
    res.status(200).json({
      success: true,
      message: "Connexion Google OK"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Erreur inattendue pendant l'echange du token."
    });
  }
}
