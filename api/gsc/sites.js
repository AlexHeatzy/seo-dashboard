import {
  clearAccessTokenCookie,
  getAccessTokenFromCookies,
  getGoogleErrorMessage,
  isInvalidGoogleToken
} from "./_utils.js";

const GOOGLE_SEARCH_CONSOLE_SITES_URL = "https://www.googleapis.com/webmasters/v3/sites";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({
      success: false,
      error: "Methode non autorisee."
    });
    return;
  }

  res.setHeader("Cache-Control", "no-store");

  const accessToken = getAccessTokenFromCookies(req);

  if (!accessToken) {
    res.status(401).json({
      success: false,
      error: "Access token manquant."
    });
    return;
  }

  try {
    const response = await fetch(GOOGLE_SEARCH_CONSOLE_SITES_URL, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      if (isInvalidGoogleToken(response, payload)) {
        clearAccessTokenCookie(res);

        res.status(401).json({
          success: false,
          error: "Access token expire ou invalide."
        });
        return;
      }

      res.status(response.status || 500).json({
        success: false,
        error: getGoogleErrorMessage(payload)
      });
      return;
    }

    const sites = Array.isArray(payload?.siteEntry)
      ? payload.siteEntry.map((site) => ({
          siteUrl: site.siteUrl,
          permissionLevel: site.permissionLevel
        }))
      : [];

    res.status(200).json({
      success: true,
      count: sites.length,
      sites
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Erreur inattendue lors de la recuperation des sites Search Console."
    });
  }
}
