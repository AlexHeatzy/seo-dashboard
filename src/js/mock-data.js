export const dashboardData = {
  weekPlan: {
    title: "Plan SEO de la semaine",
    description:
      "Priorites editoriales et optimisation a executer sur les 7 prochains jours.",
    badge: "5 actions",
    items: [
      {
        id: "week-plan-cluster-audit-seo-local",
        title: "Optimiser le cluster autour de 'audit seo local'",
        detail: "Mettre a jour les titres H1/H2 et renforcer le maillage interne.",
        metaLeft: "Priorite haute",
        metaRight: "Lundi",
        tag: "On-page"
      },
      {
        id: "week-plan-comparatif-outils-position",
        title: "Publier un comparatif outils de suivi de position",
        detail: "Cibler une intention commerciale avec un angle 'solo founder'.",
        metaLeft: "Priorite moyenne",
        metaRight: "Mercredi",
        tag: "Contenu"
      },
      {
        id: "week-plan-metas-pages-service",
        title: "Revoir les metas sur les pages service",
        detail: "Retravailler la promesse pour ameliorer le CTR sur les requetes marquees.",
        metaLeft: "Quick win",
        metaRight: "Jeudi",
        tag: "CTR"
      }
    ]
  },
  pagesToPush: {
    title: "Pages a pousser",
    description:
      "Pages avec bon potentiel de progression si elles recoivent du renfort de liens ou de contenu.",
    badge: "Top opportunites",
    items: [
      {
        title: "/blog/checklist-audit-seo",
        detail: "Position moyenne 11,8 sur 14 mots-cles secondaires.",
        metaLeft: "36 clics / 28 jours",
        metaRight: "+2 liens internes",
        tag: "Proche top 10"
      },
      {
        title: "/services/seo-local",
        detail: "Bonne intention business, contenu encore leger sur les cas d'usage.",
        metaLeft: "CTR 4,1 %",
        metaRight: "Ajouter FAQ",
        tag: "Business"
      },
      {
        title: "/blog/seo-pour-artisans",
        detail: "Trafic stable mais faible couverture semantique sur les requetes longue traine.",
        metaLeft: "Temps page 3m42",
        metaRight: "Etendre contenu",
        tag: "Longue traine"
      }
    ]
  },
  lowCtrPages: {
    title: "Pages a CTR faible",
    description:
      "Pages visibles mais pas assez cliquees. Bon terrain pour retravailler titres et descriptions.",
    badge: "A surveiller",
    items: [
      {
        title: "/blog/maillage-interne-seo",
        detail: "Impressions fortes mais snippet encore trop generique.",
        metaLeft: "CTR 1,7 %",
        metaRight: "1 240 impressions",
        tag: "Urgent"
      },
      {
        title: "/blog/seo-technique-debutant",
        detail: "Le titre ne met pas assez en avant le benefice concret.",
        metaLeft: "CTR 2,1 %",
        metaRight: "980 impressions",
        tag: "Snippet"
      },
      {
        title: "/templates/brief-seo",
        detail: "Position moyenne correcte, mais meta description trop descriptive.",
        metaLeft: "CTR 2,4 %",
        metaRight: "740 impressions",
        tag: "Quick test"
      }
    ]
  },
  pillarPages: {
    title: "Pages piliers",
    description:
      "Contenus structurants du site a proteger, enrichir et utiliser comme hubs de maillage.",
    badge: "Base editoriale",
    items: [
      {
        title: "Guide complet SEO local",
        detail: "Pilier principal pour les requetes locales et les variations geographiques.",
        metaLeft: "21 domaines referents",
        metaRight: "Maj: il y a 12 jours",
        tag: "Hub"
      },
      {
        title: "Audit SEO: methode simple",
        detail: "Page forte pour capter les intentions informationnelles haut de funnel.",
        metaLeft: "Top 5 sur 3 requetes",
        metaRight: "Ajouter schema",
        tag: "Authority"
      },
      {
        title: "Strategie contenu pour independants",
        detail: "Bon point d'entree pour redistribuer vers les articles de niche.",
        metaLeft: "18 backlinks",
        metaRight: "Renforcer cluster",
        tag: "Maillage"
      }
    ]
  },
  weeklyWatch: {
    title: "Veille hebdo",
    description:
      "Notes rapides pour garder un oeil sur le marche, Google et les concurrents.",
    badge: "3 signaux",
    items: [
      {
        title: "Concurrent direct publie un guide 'SEO local 2026'",
        detail: "Angle tres conversion. A comparer avec notre page pilier pour identifier les manques.",
        metaLeft: "Analyse contenu",
        metaRight: "Cette semaine",
        tag: "Concurrent"
      },
      {
        title: "Hausse des discussions autour des AI Overviews",
        detail: "Verifier les requetes ou les snippets longs pourraient perdre en clics.",
        metaLeft: "Impact SERP",
        metaRight: "A monitorer",
        tag: "Google"
      },
      {
        title: "Opportunite de contenu sur 'seo pour experts-comptables'",
        detail: "Volume modeste mais intention claire, peu de concurrence specialisee.",
        metaLeft: "Idee contenu",
        metaRight: "Backlog Q2",
        tag: "Niche"
      }
    ]
  }
};
