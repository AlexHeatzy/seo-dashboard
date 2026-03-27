import {
  clearAccessTokenCookie,
  getAccessTokenFromCookies,
  getGoogleErrorMessage,
  isInvalidGoogleToken
} from "./_utils.js";

const GOOGLE_SEARCH_CONSOLE_API_BASE = "https://www.googleapis.com/webmasters/v3/sites";
const DEFAULT_SITE_URL = "https://heatzy.com/";

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function getDefaultDateRange() {
  const endDate = new Date();
  const startDate = new Date(endDate);

  startDate.setDate(startDate.getDate() - 28);

  return {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate)
  };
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

  res.setHeader("Cache-Control", "no-store");

  const accessToken = getAccessTokenFromCookies(req);

  if (!accessToken) {
    res.status(401).json({
      success: false,
      error: "Access token manquant."
    });
    return;
  }

  const { startDate, endDate } = getDefaultDateRange();
  const requestBody = {
    startDate,
    endDate,
    dimensions: ["page"],
    rowLimit: 100
  };

  try {
    const response = await fetch(
      `${GOOGLE_SEARCH_CONSOLE_API_BASE}/${encodeURIComponent(DEFAULT_SITE_URL)}/searchAnalytics/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(requestBody)
      }
    );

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

    const rows = Array.isArray(payload?.rows)
      ? payload.rows.map((row) => ({
          page: row.keys?.[0] || "",
          clicks: row.clicks || 0,
          impressions: row.impressions || 0,
          ctr: row.ctr || 0,
          position: row.position || 0
        }))
      : [];

    res.status(200).json({
      success: true,
      siteUrl: DEFAULT_SITE_URL,
      startDate,
      endDate,
      count: rows.length,
      rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Erreur inattendue lors de la recuperation des performances Search Console."
    });
  }
}
