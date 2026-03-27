const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const SEARCH_CONSOLE_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";

function getHeader(req, name) {
  return req?.headers?.[name] || req?.headers?.[name.toLowerCase()] || null;
}

export function getBaseUrl(req) {
  const protocol = getHeader(req, "x-forwarded-proto") || "http";
  const host = getHeader(req, "x-forwarded-host") || getHeader(req, "host");

  if (!host) {
    throw new Error("Host de la requete introuvable.");
  }

  return `${protocol}://${host}`;
}

export function getOAuthConfig(req) {
  return {
    clientId: process.env.CLIENT_ID || "",
    clientSecret: process.env.CLIENT_SECRET || "",
    redirectUri: `${getBaseUrl(req)}/api/auth/callback`
  };
}

export function getMissingCallbackEnv() {
  const missingVars = [];

  if (!process.env.CLIENT_ID) {
    missingVars.push("CLIENT_ID");
  }

  if (!process.env.CLIENT_SECRET) {
    missingVars.push("CLIENT_SECRET");
  }

  return missingVars;
}

export function buildGoogleAuthUrl(req) {
  const { clientId, redirectUri } = getOAuthConfig(req);

  if (!clientId) {
    throw new Error("CLIENT_ID manquant. Ajoute CLIENT_ID dans les variables d'environnement.");
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    scope: SEARCH_CONSOLE_SCOPE
  });

  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}
