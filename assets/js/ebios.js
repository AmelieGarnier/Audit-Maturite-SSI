/* SSI Audit — Démarche en cinq ateliers d'après la méthode EBIOS Risk Manager de l'ANSSI (guide v1.5, 2024).
 * Les ateliers 1 à 4 alimentent le registre des risques commun ; l'atelier 5 réutilise le calcul de iso.js.
 * EBIOS est une marque déposée du SGDSN. Cet outil n'est pas labellisé par l'ANSSI.
 *
 * Pertinence d'un couple = motivation + ressources + activité, de 1 à 3 chacune (règle propre à l'outil :
 *                          7 à 9 Élevée · 5 ou 6 Moyenne · 3 ou 4 Faible).
 * Menace d'une partie prenante = (dépendance × pénétration) / (maturité cyber × confiance), de 1 à 4 chacune.
 *                          Zones du guide : danger ≥ 2,5 · contrôle ≥ 0,9 · veille ≥ 0,2. */
(function (root) {
  'use strict';
  var LISTES = {
    valeurs: { pre: 'VM', f: ['nom', 'nature', 'responsable'] }, biens: { pre: 'BS', f: ['nom', 'valeur', 'responsable'] },
    evenements: { pre: 'ER', f: ['titre', 'valeur', 'impacts', 'gravite'] }, couples: { pre: 'SR', f: ['source', 'objectif', 'motivation', 'ressources', 'activite', 'retenu'] },
    parties: { pre: 'PP', f: ['nom', 'categorie', 'dependance', 'penetration', 'maturite', 'confiance', 'mesures'] }
  };
  var NOMBRES = { gravite: 4, motivation: 3, ressources: 3, activite: 3, dependance: 4, penetration: 4, maturite: 4, confiance: 4 };
  var PHASES = [['connaitre', 'Connaître', 'reconnaissance, collecte d\'informations'], ['rentrer', 'Rentrer', 'premier accès au système'],
    ['trouver', 'Trouver', 'exploration, élévation de droits'], ['exploiter', 'Exploiter', 'vol, chiffrement, fraude ou sabotage']];
  var ID = /^[A-Z]{2}-\d{1,4}$/;

  function actif(a) { return !!(a.meta && a.meta.methodeRisque === 'ebios'); }
  function entier(v, max) { return typeof v === 'number' && v >= 1 && v <= max && Math.floor(v) === v ? v : null; }
  /** Remet en forme les ateliers d'un audit importé ou ancien. */
  function normalize(a) {
    if (a.meta.methodeRisque !== 'ebios') a.meta.methodeRisque = 'iso27005';
    var e = a.ebios && typeof a.ebios === 'object' && !Array.isArray(a.ebios) ? a.ebios : {}, out = { cadre: {} };
    ['objet', 'participants', 'periode', 'hypotheses'].forEach(function (k) { out.cadre[k] = e.cadre && typeof e.cadre[k] === 'string' ? e.cadre[k] : ''; });
    Object.keys(LISTES).forEach(function (l) {
      out[l] = (Array.isArray(e[l]) ? e[l] : []).filter(function (x) { return x && ID.test(String(x.id)); }).slice(0, 300).map(function (x) {
        var o = { id: x.id };
        LISTES[l].f.forEach(function (k) { o[k] = k === 'retenu' ? x[k] === true : NOMBRES[k] ? entier(x[k], NOMBRES[k]) : typeof x[k] === 'string' ? x[k] : ''; });
        return o;
      });
    });
    a.ebios = out;
    (a.risques || []).forEach(function (r) {
      r.sr = typeof r.sr === 'string' && ID.test(r.sr) ? r.sr : '';
      ['er', 'pp'].forEach(function (k) { r[k] = (Array.isArray(r[k]) ? r[k] : []).filter(function (x) { return ID.test(String(x)); }); });
      var m = r.mode && typeof r.mode === 'object' ? r.mode : {}; r.mode = {};
      PHASES.forEach(function (p) { r.mode[p[0]] = typeof m[p[0]] === 'string' ? m[p[0]] : ''; });
      r.chemin = typeof r.chemin === 'string' ? r.chemin : '';
    });
    return a;
  }
  function add(a, l, val) {
    var pre = LISTES[l].pre, max = 0, o = {};
    a.ebios[l].forEach(function (x) { max = Math.max(max, +x.id.slice(3)); });
    o.id = pre + '-' + (max + 1 < 10 ? '0' : '') + (max + 1);
    LISTES[l].f.forEach(function (k) { o[k] = val && val[k] !== undefined ? val[k] : k === 'retenu' ? false : NOMBRES[k] ? null : ''; });
    a.ebios[l].push(o); return o;
  }
  /** Supprime un élément et les liens qui le citent. */
  function remove(a, l, id) {
    a.ebios[l] = a.ebios[l].filter(function (x) { return x.id !== id; });
    if (l === 'valeurs') ['biens', 'evenements'].forEach(function (k) { a.ebios[k].forEach(function (x) { if (x.valeur === id) x.valeur = ''; }); });
    a.risques.forEach(function (r) { if (r.sr === id) r.sr = ''; r.er = r.er.filter(function (x) { return x !== id; }); r.pp = r.pp.filter(function (x) { return x !== id; }); });
  }
  function find(a, l, id) { return a.ebios[l].filter(function (x) { return x.id === id; })[0]; }
  function pertinence(c) {
    if (!c.motivation || !c.ressources || !c.activite) return null;
    var t = c.motivation + c.ressources + c.activite; return t >= 7 ? 'Élevée' : t >= 5 ? 'Moyenne' : 'Faible';
  }
  function menace(p) { return p.dependance && p.penetration && p.maturite && p.confiance ? p.dependance * p.penetration / (p.maturite * p.confiance) : null; }
  function zone(p) { var m = menace(p); return m === null ? null : m >= 2.5 ? 'Danger' : m >= 0.9 ? 'Contrôle' : m >= 0.2 ? 'Veille' : 'Hors périmètre'; }
  /** Gravité d'un scénario : la plus forte des événements redoutés liés. */
  function graviteER(a, r) {
    var g = (r.er || []).map(function (id) { var x = find(a, 'evenements', id); return x ? x.gravite : null; }).filter(Boolean);
    return g.length ? Math.max.apply(null, g) : null;
  }
  function intentionnels(a) { return a.risques.filter(function (r) { return !!r.sr; }); }
  /** Avancement des cinq ateliers : ce qu'il reste à faire dans chacun. */
  function avancement(a) {
    var e = a.ebios, s = intentionnels(a), ret = e.couples.filter(function (c) { return c.retenu; });
    var has = function (k) { return function (r) { return r.mode[k].trim(); }; };
    return [
      e.cadre.objet.trim() && e.valeurs.length && e.biens.length && e.evenements.length && e.evenements.every(function (x) { return x.gravite; }),
      ret.length && e.couples.every(pertinence),
      s.length && ret.every(function (c) { return s.some(function (r) { return r.sr === c.id; }); }) && s.every(function (r) { return r.er.length; }),
      s.length && s.every(function (r) { return PHASES.every(function (p) { return has(p[0])(r); }); }),
      a.risques.length && a.risques.every(function (r) { return r.option; })
    ].map(Boolean);
  }

  /** Point de départ pour une TPE ou une PME : contenu type à adapter, relié aux scénarios types intentionnels. */
  var DEPART = {
    valeurs: [['Relation clients et ventes', 'Processus'], ['Comptabilité, paie et paiements', 'Processus'], ['Données des clients et des salariés', 'Information']],
    biens: [['Messagerie', 0], ['Postes de travail et téléphones', 0], ['Fichiers partagés et sauvegardes', 2], ['Logiciel de gestion et banque en ligne', 1], ['Box, Wi-Fi et accès distants', 0]],
    evenements: [['Arrêt de l\'activité pendant plusieurs jours', 0, 'Perte de chiffre d\'affaires, clients mécontents', 4], ['Détournement d\'un paiement', 1, 'Perte financière directe', 4], ['Divulgation de données personnelles ou commerciales', 2, 'Sanction, perte de confiance', 3], ['Altération ou perte de fichiers', 2, 'Décisions erronées, travail à refaire', 3]],
    couples: [['Groupe cybercriminel', 'Extorquer une rançon en bloquant l\'activité', 3, 3, 3], ['Escroc', 'Détourner un paiement', 3, 2, 3], ['Cybercriminel opportuniste', 'Voler des comptes et des données à revendre', 2, 2, 3], ['Ancien salarié ou salarié mécontent', 'Emporter ou détruire des données', 2, 1, 2], ['Concurrent', 'Obtenir des informations commerciales', 1, 1, 1]],
    parties: [['Prestataire informatique', 'Prestataire', 4, 4, 2, 3], ['Éditeur ou hébergeur d\'un service en ligne', 'Prestataire', 4, 2, 3, 3], ['Client principal', 'Client', 3, 1, 3, 3], ['Banque', 'Partenaire', 3, 1, 4, 4]],
    // modèle : [couple, événements, parties, chemin, connaître, rentrer, trouver, exploiter]
    scenarios: {
      S01: [0, [0, 3], [], 'Attaque directe par la messagerie', 'Repère les adresses de courriel publiques', 'Envoie une pièce jointe piégée', 'Récupère un compte administrateur et repère les sauvegardes', 'Chiffre les fichiers et les sauvegardes, demande une rançon'],
      S02: [2, [2], [], 'Attaque directe par la messagerie', 'Cible les personnes visibles sur le site et les réseaux', 'Vole un mot de passe avec une fausse page de connexion', 'Lit les échanges et les contacts', 'Revend les accès ou envoie des messages frauduleux'],
      S03: [1, [1], [], 'Usurpation d\'un dirigeant ou d\'un fournisseur', 'Étudie les fournisseurs et les habitudes de paiement', 'Envoie un message crédible à la comptabilité', 'Obtient le calendrier des factures', 'Fait modifier un RIB et détourne un virement'],
      S05: [3, [2, 3], [], 'Accès resté ouvert après un départ', 'Connaît déjà les outils et les dossiers', 'Se connecte avec son ancien compte', 'Retrouve les dossiers sensibles', 'Copie ou supprime des données'],
      S06: [3, [2, 3], [], 'Abus d\'un accès légitime', 'Connaît l\'organisation de l\'intérieur', 'Utilise son propre compte', 'Explore les dossiers ouverts à tous', 'Emporte ou modifie des données'],
      S07: [0, [0, 2], [0, 1], 'Passage par un prestataire connecté', 'Identifie le prestataire informatique', 'Compromet le prestataire et son accès de télémaintenance', 'Se déplace vers les systèmes du client', 'Bloque l\'activité ou vole des données'],
      S11: [0, [0, 2], [], 'Service exposé à Internet', 'Recherche automatiquement les équipements vulnérables', 'Exploite une faille ou un mot de passe d\'usine', 'Rebondit vers le réseau interne', 'Chiffre ou exfiltre les données'],
      S15: [2, [2, 3], [], 'Support ou logiciel piégé', 'Prépare un logiciel ou une clé USB attractifs', 'Compte sur un utilisateur pour l\'exécuter', 'Collecte les mots de passe enregistrés', 'Revend les accès ou propage l\'attaque']
    }
  };
  function vide(a) { return Object.keys(LISTES).every(function (l) { return !a.ebios[l].length; }); }
  /** Remplit les ateliers vides ; les scénarios déjà au registre sont complétés, jamais remplacés. */
  function depart(a, ISO, modeles) {
    if (!vide(a)) return 0;
    var g = {};
    g.valeurs = DEPART.valeurs.map(function (x) { return add(a, 'valeurs', { nom: x[0], nature: x[1] }).id; });
    DEPART.biens.forEach(function (x) { add(a, 'biens', { nom: x[0], valeur: g.valeurs[x[1]] }); });
    g.er = DEPART.evenements.map(function (x) { return add(a, 'evenements', { titre: x[0], valeur: g.valeurs[x[1]], impacts: x[2], gravite: x[3] }).id; });
    g.sr = DEPART.couples.map(function (x) { var c = { source: x[0], objectif: x[1], motivation: x[2], ressources: x[3], activite: x[4] }; c.retenu = pertinence(c) !== 'Faible'; return add(a, 'couples', c).id; });
    g.pp = DEPART.parties.map(function (x) { return add(a, 'parties', { nom: x[0], categorie: x[1], dependance: x[2], penetration: x[3], maturite: x[4], confiance: x[5] }).id; });
    var n = 0;
    Object.keys(DEPART.scenarios).forEach(function (m) {
      var d = DEPART.scenarios[m], r = a.risques.filter(function (x) { return x.modele === m; })[0];
      if (!r) { r = ISO.newRisk(a, modeles.filter(function (x) { return x.modele === m; })[0]); a.risques.push(r); }
      if (r.sr) return;
      r.sr = g.sr[d[0]]; r.er = d[1].map(function (i) { return g.er[i]; }); r.pp = d[2].map(function (i) { return g.pp[i]; }); r.chemin = d[3];
      r.mode = { connaitre: d[4], rentrer: d[5], trouver: d[6], exploiter: d[7] }; n++;
    });
    return n;
  }

  var out = { LISTES: LISTES, PHASES: PHASES, actif: actif, normalize: normalize, add: add, remove: remove, find: find, pertinence: pertinence, menace: menace, zone: zone,
    graviteER: graviteER, intentionnels: intentionnels, avancement: avancement, vide: vide, depart: depart };
  if (typeof module !== 'undefined' && module.exports) module.exports = out;
  else root.SSIEBIOS = out;
})(typeof window !== 'undefined' ? window : globalThis);
