import { buildGoogleAuthUrl } from "./_oauth.js";

export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({
      success: false,
      error: "Methode non autorisee."
    });
    return;
  }

  try {
    const authUrl = buildGoogleAuthUrl(req);

    res.setHeader("Cache-Control", "no-store");
    res.redirect(authUrl);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message || "Impossible de generer l'URL OAuth Google."
    });
  }
}
