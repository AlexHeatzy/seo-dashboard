import { renderDashboard } from "./dashboard.js";
import { dashboardData } from "./mock-data.js";
import { buildSeoRecommendations } from "./seo-opportunities.js";

function updateAuthStatus(message) {
  const statusElement = document.querySelector("#auth-status");

  if (!statusElement) {
    return;
  }

  statusElement.textContent = message;
}

function formatPercent(value) {
  return `${(Number(value || 0) * 100).toFixed(1)} %`;
}

function formatPosition(value) {
  return Number(value || 0).toFixed(1);
}

function getPushTag(item) {
  if (item.position <= 10) {
    return "Proche top 10";
  }

  return "Maillage";
}

function getCtrTag(item) {
  if (item.ctr < 0.01) {
    return "Urgent";
  }

  return "Snippet";
}

function mapPushItems(items) {
  return items.map((item) => ({
    title: item.page,
    detail: `Position moyenne ${formatPosition(item.position)}. Recommandation: ${item.recommendation}.`,
    metaLeft: `${item.impressions} impressions`,
    metaRight: `${item.clicks} clics`,
    tag: getPushTag(item)
  }));
}

function mapCtrItems(items) {
  return items.map((item) => ({
    title: item.page,
    detail: `CTR faible a ${formatPercent(item.ctr)}. Recommandation: ${item.recommendation}.`,
    metaLeft: `${item.impressions} impressions`,
    metaRight: `Position ${formatPosition(item.position)}`,
    tag: getCtrTag(item)
  }));
}

function mapTopItems(items) {
  return items.map((item) => ({
    title: item.page,
    detail: `Page forte avec CTR ${formatPercent(item.ctr)}. Recommandation: ${item.recommendation}.`,
    metaLeft: `${item.clicks} clics`,
    metaRight: `Position ${formatPosition(item.position)}`,
    tag: "A proteger"
  }));
}

function mergeRecommendationsIntoDashboard(baseData, recommendations) {
  return {
    ...baseData,
    pagesToPush: {
      ...baseData.pagesToPush,
      badge: recommendations.push.length
        ? `${recommendations.push.length} opportunites`
        : baseData.pagesToPush.badge,
      items: recommendations.push.length
        ? mapPushItems(recommendations.push)
        : baseData.pagesToPush.items
    },
    lowCtrPages: {
      ...baseData.lowCtrPages,
      badge: recommendations.ctrIssues.length
        ? `${recommendations.ctrIssues.length} pages`
        : baseData.lowCtrPages.badge,
      items: recommendations.ctrIssues.length
        ? mapCtrItems(recommendations.ctrIssues)
        : baseData.lowCtrPages.items
    },
    pillarPages: {
      ...baseData.pillarPages,
      badge: recommendations.topPages.length
        ? `${recommendations.topPages.length} pages`
        : baseData.pillarPages.badge,
      items: recommendations.topPages.length
        ? mapTopItems(recommendations.topPages)
        : baseData.pillarPages.items
    }
  };
}

async function loadDashboardData() {
  try {
    const response = await fetch("/api/gsc/performance", {
      method: "GET",
      credentials: "same-origin"
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      updateAuthStatus(payload?.error || "Connexion Google requise");
      return dashboardData;
    }

    const recommendations = buildSeoRecommendations(payload?.rows || []);

    updateAuthStatus(`Connecte - ${payload?.count || 0} pages analysees`);

    return mergeRecommendationsIntoDashboard(dashboardData, recommendations);
  } catch {
    updateAuthStatus("Mode local - donnees mock");
    return dashboardData;
  }
}

async function initApp() {
  const app = document.querySelector("#app");

  if (!app) {
    throw new Error("Le conteneur principal #app est introuvable.");
  }

  updateAuthStatus("Chargement des donnees Search Console...");

  const data = await loadDashboardData();
  renderDashboard(app, data);
}

initApp();
