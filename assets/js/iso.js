/* SSI Audit — ISO/IEC 27001, ISO/IEC 27005 et NIS 2 : activation des référentiels, reprise des évaluations,
 * orientation NIS 2, déclaration d'applicabilité et calcul des scénarios de risque. Sans dépendance à l'interface, testable sous Node.
 *
 * Reprise       = niveau le plus faible des mesures liées (ANSSI, CIS, et ISO pour NIS 2), retenues et évaluées (choix prudent).
 *                 Le point est marqué « repris » : il n'est pas compté une seconde fois dans la vue globale.
 * Vraisemblance = déduite du niveau moyen (arrondi à l'inférieur) des mesures liées, avec l'échelle de calc.js ;
 *                 l'auditeur peut toujours la fixer lui-même.
 * Risque        = gravité × vraisemblance (1 à 16), mêmes seuils que la matrice. */
(function (root) {
  'use strict';
  var C = root.SSICalc || (typeof require === 'function' ? require('./calc.js') : null);
  var OPTIONS = ['Réduire', 'Partager', 'Éviter', 'Conserver'];
  var SEUILS = [[3, 'Faible (score de 1 à 3)'], [7, 'Moyen ou moins (score de 1 à 7)'], [11, 'Élevé ou moins (score de 1 à 11)']];
  var TAG = /\[Repris des mesures liées\][^\n]*(\n|$)/g;

  var OPT = ['ISO', 'NIS2']; // référentiels optionnels, absents d'un audit tant qu'ils ne sont pas activés
  function active(a, src) { return !!(a.meta && a.meta.referentiels && a.meta.referentiels[src] === true); }
  function isoActive(a) { return active(a, 'ISO'); }
  function optActive(a) { return OPT.filter(function (s) { return active(a, s); }); }
  function isOn(a, it) { var r = (a.meta && a.meta.referentiels) || {}; return OPT.indexOf(it.src) >= 0 ? r[it.src] === true : r[it.src] !== false; }
  function label(it) { return it.src === 'SPEC' ? it.id : (it.src === 'NIS2' ? 'NIS 2' : it.src) + ' ' + (it.ref || it.num); }
  function byId(a) { var m = {}; (a.items || []).forEach(function (it) { m[it.id] = it; }); return m; }

  /** Active un référentiel optionnel : ajoute les points absents sans toucher à ceux qui existent. */
  function activate(a, CAT, src) {
    src = src || 'ISO';
    var known = byId(a), n = 0;
    CAT[src].forEach(function (m) { if (!known[m.id]) { a.items.push(CAT.newItem(m)); n++; } });
    a.meta.referentiels = a.meta.referentiels || {};
    a.meta.referentiels[src] = true;
    if (src === 'NIS2') applyProfile(a);
    return n;
  }

  /** Reprend les niveaux des mesures liées pour les points optionnels non évalués ou déjà repris. */
  function inherit(a, CAT, only) {
    var known = byId(a), n = 0;
    (a.items || []).forEach(function (it) {
      if (OPT.indexOf(it.src) < 0 || (only && it.src !== only) || !isOn(a, it) || it.retenue === false || (C.isLevel(it.niveau) && !it.reprisDe)) return;
      var src = ((CAT.LIENS || CAT.ISO_LIENS)[it.id] || []).map(function (id) { return known[id]; })
        .filter(function (x) { return x && !x.reprisDe && isOn(a, x) && x.retenue !== false && C.isLevel(x.niveau); })
        .map(function (x) { return { it: x, n: C.compute(x).niveauCourant }; });
      if (!src.length) return;
      src.sort(function (x, y) { return x.n - y.n; });
      var weak = src[0];
      n++;
      it.niveau = weak.n;
      it.reprisDe = src.map(function (x) { return x.it.id; });
      it.fiabilite = 'Présomption';
      var own = String(it.constat || '').replace(TAG, '').trim();
      it.constat = '[Repris des mesures liées] ' + src.map(function (x) { return label(x.it) + ' : niveau ' + x.n; }).join(' ; ') + '. Niveau le plus faible retenu, à confirmer pour ce référentiel.' + (own ? '\n' + own : '');
      it.preuves = it.preuves || [];
      src.forEach(function (x) { (x.it.preuves || []).forEach(function (p) { if (it.preuves.indexOf(p) < 0) it.preuves.push(p); }); });
      if (!it.action || /^Traiter avec /.test(it.action)) {
        var gaps = src.filter(function (x) { return C.compute(x.it).ecart > 0; });
        it.action = it.niveau < it.cible && gaps.length ? 'Traiter avec les actions prévues pour ' + gaps.map(function (x) { return label(x.it); }).join(', ') + '.' : '';
        if (it.action) { it.responsable = it.responsable || weak.it.responsable || ''; it.echeance = it.echeance || weak.it.echeance || ''; }
      }
    });
    return n;
  }

  /** L'auditeur fixe lui-même le niveau : le point devient une évaluation propre. */
  function confirmLevel(it) {
    if (!it.reprisDe) return false;
    delete it.reprisDe;
    it.constat = String(it.constat || '').replace(TAG, '').trim();
    if (/^Traiter avec /.test(it.action || '')) it.action = '';
    return true;
  }

  /** Copie de l'audit limitée à une vue : « tous » (sans double compte), « hyg » (référentiels de base), « iso » ou « nis2 ». */
  function scoped(a, scope) {
    var refs = Object.assign({}, a.meta.referentiels), items = a.items;
    var one = { iso: 'ISO', nis2: 'NIS2' }[scope];
    OPT.forEach(function (s) { if (!active(a, s)) refs[s] = false; });
    if (scope === 'hyg') OPT.forEach(function (s) { refs[s] = false; });
    else if (one && active(a, one)) C.SOURCES.forEach(function (s) { refs[s] = s === one; });
    else items = items.filter(function (it) { return !countedElsewhere(a, it); });
    return Object.assign({}, a, { items: items, meta: Object.assign({}, a.meta, { referentiels: refs }) });
  }
  function countedElsewhere(a, it) {
    if (!it.reprisDe || !it.reprisDe.length) return false;
    var known = byId(a);
    return it.reprisDe.some(function (id) { return known[id] && isOn(a, known[id]) && known[id].retenue !== false; });
  }
  function hasOther(a) { return (a.items || []).some(function (it) { return OPT.indexOf(it.src) < 0 && isOn(a, it); }); }

  // ---------- NIS 2 : première orientation et profil ----------
  var SECTEURS = [['', '— à choisir'],
    ['annexe1', 'Hautement critique : énergie, transports, banque, santé, eau, infrastructures numériques, gestion de services TIC, espace'],
    ['annexe2', 'Autre secteur critique : poste, déchets, chimie, alimentation (gros et industrie), fabrication, fournisseurs numériques, recherche'],
    ['numerique', 'Télécoms, services de confiance, noms de domaine ou DNS'], ['public', 'Administration ou collectivité'], ['autre', 'Aucun de ces secteurs']];
  var TAILLES = [['', '— à choisir'], ['petite', 'Moins de 50 personnes, et chiffre d\'affaires ou bilan de 10 M€ au plus'],
    ['moyenne', 'De 50 à 249 personnes, ou chiffre d\'affaires et bilan au-dessus de 10 M€'], ['grande', '250 personnes et plus, ou chiffre d\'affaires au-dessus de 50 M€ et bilan au-dessus de 43 M€']];
  /** Orientation d'après les articles 2 et 3 et les annexes de la directive. Ne remplace pas l'analyse juridique. */
  function orientation(n) {
    n = n || {};
    if (!n.secteur) return null;
    if (n.secteur === 'numerique') return { type: '', titre: 'Cas particulier à vérifier', texte: 'Ces activités peuvent être concernées quelle que soit la taille de l\'entreprise.' };
    if (n.secteur === 'public') return { type: '', titre: 'Cas particulier à vérifier', texte: 'Le classement des administrations et des collectivités dépend de la loi française.' };
    if (n.secteur === 'autre') return { type: 'hors', titre: 'A priori non concernée', texte: 'Le secteur ne figure pas dans les annexes de la directive. Un client concerné peut toutefois imposer des exigences par contrat.' };
    if (!n.taille) return null;
    if (n.taille === 'petite') return { type: 'hors', titre: 'A priori non concernée', texte: 'La taille est sous les seuils, sauf exceptions (fournisseur unique d\'un service essentiel, par exemple). Un client concerné peut toutefois imposer des exigences par contrat.' };
    if (n.secteur === 'annexe1' && n.taille === 'grande') return { type: 'EE', titre: 'Probable entité essentielle', texte: 'Les 20 objectifs de sécurité du référentiel de l\'ANSSI s\'appliqueraient.' };
    return { type: 'EI', titre: 'Probable entité importante', texte: 'Les objectifs de sécurité 1 à 15 du référentiel de l\'ANSSI s\'appliqueraient.' };
  }
  /** Les objectifs 16 à 20 ne sont retenus que pour le profil « entité essentielle ». */
  function applyProfile(a) {
    var ee = !!(a.meta.nis2 && a.meta.nis2.type === 'EE');
    (a.items || []).forEach(function (it) {
      if (it.src !== 'NIS2' || !it.essentiel) return;
      if (ee && it.horsProfil) { it.retenue = true; it.justification = ''; delete it.horsProfil; }
      else if (!ee && it.retenue !== false) { it.retenue = false; it.allegee = false; it.horsProfil = true; it.justification = 'Objectif réservé aux entités essentielles.'; }
    });
  }

  // ---------- Déclaration d'applicabilité ----------
  function status(it) {
    if (it.retenue === false) return 'Exclue';
    var n = C.compute(it).niveauCourant;
    if (!C.isLevel(n)) return 'Non évaluée';
    if (n >= it.cible) return 'En place';
    return n === 0 ? 'Non mise en œuvre' : 'Partielle';
  }
  function risksOf(a, id) { return (a.risques || []).filter(function (r) { return (r.mesures || []).indexOf(id) >= 0; }); }
  /** Justification affichée : saisie de l'auditeur, sinon risques traités par la mesure. */
  function motif(a, it) {
    if (it.retenue === false) return it.justification || '';
    if (it.motifInclusion) return it.motifInclusion;
    var r = risksOf(a, it.id);
    return r.length ? 'Traitement des risques ' + r.map(function (x) { return x.id; }).join(', ') : '';
  }
  function soa(a) {
    var iso = (a.items || []).filter(function (it) { return it.src === 'ISO'; });
    var cl = iso.filter(function (it) { return it.obligatoire; }), an = iso.filter(function (it) { return !it.obligatoire; });
    var app = an.filter(function (it) { return it.retenue !== false; });
    var is = function (st) { return function (it) { return status(it) === st; }; };
    return {
      clauses: cl.length, clausesOk: cl.filter(is('En place')).length, clausesEval: cl.filter(function (it) { return C.isLevel(it.niveau); }).length,
      mesures: an.length, applicables: app.length, exclues: an.length - app.length,
      enPlace: app.filter(is('En place')).length, partielles: app.filter(is('Partielle')).length, absentes: app.filter(is('Non mise en œuvre')).length, nonEvaluees: app.filter(is('Non évaluée')).length,
      sansJustification: an.filter(function (it) { return !String(motif(a, it)).trim(); }).length,
      reprises: iso.filter(function (it) { return it.reprisDe; }).length
    };
  }

  // ---------- Scénarios de risque ----------
  function seuil(a) { var s = a.meta && a.meta.seuilRisque; return [3, 7, 11].indexOf(s) >= 0 ? s : 7; }
  function is4(v) { return typeof v === 'number' && v >= 1 && v <= 4 && Math.floor(v) === v; }
  function linked(a, r, known) {
    known = known || byId(a);
    return (r.mesures || []).map(function (id) { return known[id]; }).filter(function (it) { return it && isOn(a, it); });
  }
  function computeRisk(a, r, known) {
    var all = linked(a, r, known);
    var ev = all.filter(function (it) { return it.retenue !== false && C.isLevel(it.niveau) && !countedElsewhere(a, it); });
    var now = ev.map(function (it) { return C.compute(it).niveauCourant; });
    var next = ev.map(function (it, i) { return Math.max(now[i], C.isLevel(it.cible) ? it.cible : now[i]); });
    var mNow = ev.length ? C.mean(now) : null, mNext = ev.length ? C.mean(next) : null;
    var vAuto = mNow === null ? null : C.vraisemblance(Math.floor(mNow));
    // En EBIOS RM, une gravité non saisie vient des événements redoutés liés (atelier 1).
    var ER = root.SSIEBIOS, gAuto = ER && ER.actif(a) && a.ebios && a.ebios.evenements ? ER.graviteER(a, r) : null;
    var g = is4(r.gravite) ? r.gravite : gAuto, v = is4(r.vraisemblance) ? r.vraisemblance : vAuto;
    var score = g === null || v === null ? null : g * v;
    var opt = r.option || '';
    // Seule l'option « Réduire » fait progresser les mesures ; un risque partagé se cote à la main.
    var vPlan = opt === 'Réduire' && mNext !== null ? Math.min(v === null ? 4 : v, C.vraisemblance(Math.floor(mNext))) : v;
    var gr = is4(r.graviteResiduelle) && opt !== 'Conserver' ? r.graviteResiduelle : g;
    var vr = is4(r.vraisemblanceResiduelle) && opt !== 'Conserver' ? r.vraisemblanceResiduelle : vPlan;
    var evite = opt === 'Éviter';
    var res = evite || !opt || gr === null || vr === null ? null : gr * vr;
    var s = seuil(a), accepte = !!String(r.acceptePar || '').trim(), decision;
    if (score === null) decision = 'Non coté';
    else if (evite) decision = 'Évité';
    else if (!opt) decision = score <= s ? 'Acceptable' : 'À traiter';
    else if (res !== null && res > s) decision = accepte ? 'Accepté' : 'Acceptation requise';
    else if (opt === 'Conserver') decision = accepte ? 'Accepté' : 'Acceptable';
    else decision = 'En traitement';
    return {
      gravite: g, graviteAuto: gAuto, vraisemblance: v, vraisemblanceAuto: vAuto, auto: !is4(r.vraisemblance), score: score, niveau: C.niveauRisque(score),
      graviteResiduelle: evite ? null : gr, vraisemblanceResiduelle: evite ? null : vr, residuel: res, niveauResiduel: C.niveauRisque(res),
      maturite: mNow, mesures: all.length, evaluees: ev.length, auDessus: score !== null && score > s, decision: decision
    };
  }
  /** Recote un risque déplacé dans une carte. `carte` : actuel ou residuel. Renvoie { ok, message }. Une valeur égale au calcul redevient automatique. */
  function placer(a, r, carte, g, v) {
    var k = computeRisk(a, r);
    if (!is4(g) || !is4(v)) return { ok: false, message: '' };
    if (carte === 'actuel') {
      if (g === k.gravite && v === k.vraisemblance) return { ok: false, message: '' };
      if (g !== k.gravite) r.gravite = g === k.graviteAuto ? null : g;
      if (v !== k.vraisemblance) r.vraisemblance = v === k.vraisemblanceAuto ? null : v;
      // Un résiduel fixé à la main ne peut pas rester au-dessus du nouveau risque actuel.
      if (r.graviteResiduelle > g) r.graviteResiduelle = null;
      if (r.vraisemblanceResiduelle > v) r.vraisemblanceResiduelle = null;
      return { ok: true, message: '' };
    }
    if (g === k.graviteResiduelle && v === k.vraisemblanceResiduelle) return { ok: false, message: '' };
    if (r.option === 'Conserver') return { ok: false, message: 'Ce risque est conservé tel quel : changez son option de traitement pour le réduire.' };
    if (k.gravite === null || k.vraisemblance === null) return { ok: false, message: 'Cotez d\'abord le risque actuel.' };
    if (g > k.gravite || v > k.vraisemblance) return { ok: false, message: 'Le risque résiduel ne peut pas dépasser le risque actuel.' };
    var msg = '';
    if (!r.option) { r.option = 'Réduire'; msg = 'Traitement passé à « Réduire ».'; }
    r.graviteResiduelle = null; r.vraisemblanceResiduelle = null;
    var auto = computeRisk(a, r);
    if (g !== auto.graviteResiduelle) r.graviteResiduelle = g;
    if (v !== auto.vraisemblanceResiduelle) r.vraisemblanceResiduelle = v;
    if (String(r.acceptePar || '').trim()) msg += ' Acceptation à faire confirmer.';
    return { ok: true, message: msg.trim() };
  }
  function riskSummary(a) {
    var known = byId(a), rows = (a.risques || []).map(function (r) { return { r: r, k: computeRisk(a, r, known) }; });
    var n = function (f) { return rows.filter(f).length; };
    return {
      rows: rows, total: rows.length, cotes: n(function (x) { return x.k.score !== null; }), auDessus: n(function (x) { return x.k.auDessus; }),
      sansOption: n(function (x) { return x.k.decision === 'À traiter'; }), aAccepter: n(function (x) { return x.k.decision === 'Acceptation requise'; }),
      traites: n(function (x) { return !!x.r.option; }), residuelAuDessus: n(function (x) { return x.k.residuel !== null && x.k.residuel > seuil(a); }), seuil: seuil(a)
    };
  }
  function nextRiskId(a) {
    var max = 0; (a.risques || []).forEach(function (r) { var m = /^R-(\d+)$/.exec(r.id); if (m) max = Math.max(max, +m[1]); });
    return 'R-' + (max + 1 < 10 ? '0' : '') + (max + 1);
  }
  function newRisk(a, model) {
    var r = Object.assign({ titre: '', actifs: '', source: '', vulnerabilites: '', consequences: '', gravite: null, mesures: [], dict: {} }, model ? JSON.parse(JSON.stringify(model)) : {});
    return Object.assign(r, { id: nextRiskId(a), proprietaire: '', vraisemblance: null, option: '', justification: '', graviteResiduelle: null, vraisemblanceResiduelle: null, acceptePar: '', accepteLe: '', revue: '' });
  }
  /** Remet en forme les risques d'un audit importé ou ancien. */
  function normalizeRisks(a) {
    a.risques = (Array.isArray(a.risques) ? a.risques : []).filter(function (r) { return r && typeof r === 'object' && /^[A-Za-z0-9_-]{2,64}$/.test(String(r.id || '')); }).slice(0, 500);
    a.risques.forEach(function (r) {
      r.mesures = (Array.isArray(r.mesures) ? r.mesures : []).filter(function (x) { return typeof x === 'string'; });
      r.dict = r.dict && typeof r.dict === 'object' ? r.dict : {};
      ['gravite', 'vraisemblance', 'graviteResiduelle', 'vraisemblanceResiduelle'].forEach(function (k) { if (!is4(r[k])) r[k] = null; });
      if (OPTIONS.indexOf(r.option) < 0) r.option = '';
    });
  }

  var out = {
    OPT: OPT, SECTEURS: SECTEURS, TAILLES: TAILLES, active: active, optActive: optActive, orientation: orientation, applyProfile: applyProfile,
    OPTIONS: OPTIONS, SEUILS: SEUILS, isoActive: isoActive, isOn: isOn, label: label, activate: activate, inherit: inherit, confirmLevel: confirmLevel,
    scoped: scoped, hasOther: hasOther, countedElsewhere: countedElsewhere, status: status, motif: motif, risksOf: risksOf, soa: soa,
    seuil: seuil, linked: linked, computeRisk: computeRisk, placer: placer, riskSummary: riskSummary, newRisk: newRisk, normalizeRisks: normalizeRisks
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = out;
  else root.SSIISO = out;
})(typeof window !== 'undefined' ? window : globalThis);
