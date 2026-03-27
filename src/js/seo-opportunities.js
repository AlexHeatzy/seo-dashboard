const CATEGORY_LIMIT = 10;

function toNumber(value) {
  const parsedValue = Number(value);
  return Number.isFinite(parsedValue) ? parsedValue : 0;
}

function normalizeRow(row) {
  return {
    page: row?.page || "",
    clicks: toNumber(row?.clicks),
    impressions: toNumber(row?.impressions),
    ctr: toNumber(row?.ctr),
    position: toNumber(row?.position)
  };
}

function withRecommendation(row, recommendation) {
  return {
    ...row,
    recommendation
  };
}

function sortPushPages(leftPage, rightPage) {
  if (rightPage.impressions !== leftPage.impressions) {
    return rightPage.impressions - leftPage.impressions;
  }

  return leftPage.position - rightPage.position;
}

function sortCtrIssues(leftPage, rightPage) {
  if (rightPage.impressions !== leftPage.impressions) {
    return rightPage.impressions - leftPage.impressions;
  }

  return leftPage.ctr - rightPage.ctr;
}

function sortTopPages(leftPage, rightPage) {
  if (rightPage.clicks !== leftPage.clicks) {
    return rightPage.clicks - leftPage.clicks;
  }

  return leftPage.position - rightPage.position;
}

export function buildSeoRecommendations(rows = []) {
  const normalizedRows = rows.map(normalizeRow).filter((row) => row.page);

  const push = normalizedRows
    .filter((row) => row.position >= 5 && row.position <= 15 && row.impressions > 1000)
    .sort(sortPushPages)
    .slice(0, CATEGORY_LIMIT)
    .map((row) => withRecommendation(row, "renforcer maillage interne"));

  const ctrIssues = normalizedRows
    .filter((row) => row.impressions > 2000 && row.ctr < 0.02)
    .sort(sortCtrIssues)
    .slice(0, CATEGORY_LIMIT)
    .map((row) => withRecommendation(row, "ameliorer title/meta"));

  const topPages = normalizedRows
    .filter((row) => row.position < 5 && row.ctr > 0.05)
    .sort(sortTopPages)
    .slice(0, CATEGORY_LIMIT)
    .map((row) => withRecommendation(row, "ajouter contenu"));

  return {
    push,
    ctrIssues,
    topPages
  };
}
