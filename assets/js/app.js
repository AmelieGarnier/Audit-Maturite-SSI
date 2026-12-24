/* SSI Audit — Interface : vues, graphiques, exports.
 * Aucune gestion d'événement en ligne (CSP script-src 'self') : délégation via data-act. */
(function () {
  'use strict';
  var C = window.SSICalc, CAT = window.SSI_CATALOG, Q = window.SSIQ, S = window.SSIStore, ISO = window.SSIISO, EB = window.SSIEBIOS;
  var main = document.getElementById('main');
  var state = { audit: null, view: 'audits', filters: {}, charts: [], drawerId: null, riskId: null, scope: 'tous', isoTab: 'clauses', saveTimer: null, campaign: null };

  var VIEWS = [
    ['audits', 'Audits', 'folder'], ['tableau', 'Tableau de bord', 'home'], ['organisation', 'Organisation', 'building'],
    ['questionnaire', 'Questionnaire', 'clipboard'], ['matrice', 'Matrice d\'audit', 'grid'],
    ['risques', 'Analyse de risques', 'target'], ['iso', 'ISO 27001', 'shieldcheck'], ['nis2', 'NIS 2', 'flag'], ['plan', 'Plan d\'action', 'tasks'],
    ['preuves', 'Preuves', 'file'], ['kpi', 'KPI', 'gauge']
  ];
  var LISTES = CAT.LISTES;
  var METHODES = LISTES.methodes;
  var FIABILITES = [''].concat(LISTES.fiabilite);
  var REGLES = [''].concat(LISTES.regleEcrite);
  var STATUTS = LISTES.statut;
  var STATUTS_PREUVE = LISTES.statutPreuve;
    // Champs d'analyse d'un point de contrôle (identiques aux colonnes de la matrice).
  var ANALYSE = [['constat', 'Constat (situation observée)', 4], ['causes', 'Causes identifiées', 2], ['consequences', 'Conséquences possibles', 2],
    ['pointsForts', 'Points forts constatés', 2], ['couverture', 'Couverture documentaire', 2], ['preuvesComplementaires', 'Preuves complémentaires à collecter', 2],
    ['analyseCobit', 'Analyse du niveau attribué (COBIT)', 2]];
  var NON_RETENU = [['partieNonRetenue', 'Partie non retenue'], ['justificationDetaillee', 'Justification détaillée'], ['risqueAssocie', 'Risque associé'],
    ['mesureCompensatoire', 'Mesure compensatoire'], ['risqueResiduelAccepte', 'Risque résiduel accepté'], ['acceptePar', 'Accepté par'],
    ['conditionsReevaluation', 'Conditions de réévaluation ou d\'évolution'], ['prochaineReevaluation', 'Prochaine réévaluation']];
  var COLORS = { green: '#1E2642', green2: '#22A06B', light: '#7DAA4C', blue: '#3B82F6', orange: '#F08C2E', red: '#E5484D', yellow: '#F5B342', grey: '#7A8299' };
  var RISK_COLORS = { 'Critique': COLORS.red, 'Élevé': COLORS.orange, 'Moyen': COLORS.yellow, 'Faible': COLORS.green2 };
  var PRIO_COLORS = { P1: COLORS.red, P2: COLORS.orange, P3: COLORS.yellow, OK: COLORS.green2 };

  // ---------- Icônes (traits, grille 24 × 24) ----------
  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
    folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h3"/>',
    clipcheck: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="m9 13 2 2 4-4"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    tasks: '<path d="m4 6 1.5 1.5L8 5"/><path d="m4 12 1.5 1.5L8 11"/><path d="m4 18 1.5 1.5L8 17"/><path d="M11 6h9M11 12h9M11 18h9"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="m9 14 2 2 4-4"/>',
    gauge: '<path d="M12 14 16 9"/><path d="M3.5 17a9 9 0 1 1 17 0"/><circle cx="12" cy="14" r="1.2"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.6 3.2 8.2 7.5 9 4.3-.8 7.5-4.4 7.5-9V6z"/>',
    shieldcheck: '<path d="M12 3 4.5 6v6c0 4.6 3.2 8.2 7.5 9 4.3-.8 7.5-4.4 7.5-9V6z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
    alert: '<path d="M10.3 4.2 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8"/><path d="M4 3.5V8h4.5"/><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16"/><path d="M20 20.5V16h-4.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    up: '<path d="M4 17 10 11l4 4 6-7"/><path d="M15 8h5v5"/>',
    down: '<path d="M4 7l6 6 4-4 6 7"/><path d="M15 16h5v-5"/>',
    flat: '<path d="M4 12h15M14 7l5 5-5 5"/>',
    wifi: '<path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M5.5 12.5a9.5 9.5 0 0 1 13 0"/><path d="M8.7 16a5 5 0 0 1 6.6 0"/><path d="M12 19.5h.01"/>',
    code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    brain: '<path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3.2 3.2 0 0 0 7.5 18 2.5 2.5 0 0 0 12 19.5V5.5A2.5 2.5 0 0 0 9 4.5z"/><path d="M15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 2 5.2 3.2 3.2 0 0 1-3.5 5.3 2.5 2.5 0 0 1-4.5 1.5"/>'
  };
  function icon(n, cls) { return '<svg class="svg-i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || '') + '</svg>'; }

  // ---------- Utilitaires ----------
  function esc(s) {
    return s === null || s === undefined ? '' : String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function uid(p) { return p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fmt(v, d) { return v === null || v === undefined || v === '' ? '—' : (typeof v === 'number' ? String(C.round(v, d === undefined ? 1 : d)).replace('.', ',') : v); }
  function fmtDate(s) { if (!s) return '—'; var p = String(s).slice(0, 10).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : s; }
  function opts(list, cur) {
    return list.map(function (o) { var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : (o === '' ? '—' : o); return '<option value="' + esc(v) + '"' + (String(v) === String(cur === null || cur === undefined ? '' : cur) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('');
  }
  var NIV = ['pas fait', 'parfois, au cas par cas', 'régulier, sans règle écrite', 'régulier, avec une règle écrite', 'règle écrite et contrôles', 'contrôlé et amélioré'];
  function levelOpts(cur, allowEmpty) {
    var l = allowEmpty ? [['', '— non évalué']] : [];
    for (var i = 0; i <= 5; i++) l.push([String(i), i + ' : ' + NIV[i]]);
    return opts(l, cur === null || cur === undefined ? '' : String(cur));
  }
  /** Escalier de maturité : 5 marches (niveaux 1 à 5), remplies jusqu'au niveau, cible encadrée. */
  function stair(v, target, size) {
    var hasV = v !== null && v !== undefined && !isNaN(v);
    var lv = hasV ? Math.max(0, Math.min(5, +v)) : 0, t = target === null || target === undefined ? null : Math.round(+target);
    var html = '';
    for (var k = 1; k <= 5; k++) {
      var cls = '', st = '';
      if (hasV && lv >= k) cls = 'on';
      else if (hasV && lv > k - 1) { cls = 'part'; st = ' style="--f:' + C.round(lv - (k - 1), 2) + '"'; }
      if (t === k) cls += ' tgt';
      html += '<i' + (cls ? ' class="' + cls.trim() + '"' : '') + st + '></i>';
    }
    var label = hasV ? 'Niveau ' + String(C.round(lv, 2)).replace('.', ',') + ' sur 5' + (t !== null ? ', cible ' + t : '') : 'Non évalué';
    return '<span class="stair ' + (size || '') + ' l' + (hasV ? Math.floor(lv + 1e-9) : 0) + '" role="img" aria-label="' + esc(label) + '">' + html + '</span>';
  }
  function badge(text, cls) { return text ? '<span class="badge ' + esc(cls || '') + '">' + esc(text) + '</span>' : '<span class="muted">—</span>'; }
  function prioBadge(p) { return p ? badge(p, 'b-' + slug(p)) : badge(''); }
  function riskBadge(score) { var n = C.niveauRisque(score); return score === null || score === undefined ? badge('') : '<span class="badge b-r-' + esc(slug(n)) + '">' + esc(n) + ' (' + score + ')</span>'; }
  function slug(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
  function download(name, blob) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function fileName(ext) { return 'ssi-audit-' + slug(state.audit ? state.audit.meta.organisation : 'export') + '-' + today() + '.' + ext; }
  function toast(msg, kind) {
    var t = document.createElement('div'); t.className = 'toast ' + (kind || ''); t.textContent = msg;
    $('#toasts').appendChild(t); setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 400); }, 3500);
  }
  function getPath(obj, path) { return path.split('.').reduce(function (o, k) { return o === null || o === undefined ? undefined : o[k]; }, obj); }
  function setPath(obj, path, v) { var ks = path.split('.'), last = ks.pop(); var o = ks.reduce(function (o, k) { if (o[k] === undefined || o[k] === null) o[k] = {}; return o[k]; }, obj); o[last] = v; }
  function pickFile(accept) {
    return new Promise(function (resolve) {
      var i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = true;
      i.addEventListener('change', function () { resolve(Array.prototype.slice.call(i.files || [])); });
      i.click();
    });
  }
  function readJsonFile(f) {
    return new Promise(function (resolve, reject) {
      if (f.size > 8 * 1024 * 1024) return reject(new Error('Fichier trop volumineux'));
      var r = new FileReader();
      r.onload = function () { try { resolve(JSON.parse(r.result)); } catch (e) { reject(new Error('JSON invalide : ' + f.name)); } };
      r.onerror = function () { reject(new Error('Lecture impossible')); };
      r.readAsText(f);
    });
  }

  // ---------- Modale ----------
  var modalEl = $('#modal');
  function modal(title, body, buttons) {
    $('#modal-title').textContent = title;
    $('#modal-body').innerHTML = body;
    var foot = $('#modal-foot'); foot.innerHTML = '';
    (buttons || [{ label: 'Fermer' }]).forEach(function (b) {
      var btn = document.createElement('button'); btn.className = 'btn ' + (b.cls || ''); btn.textContent = b.label; btn.type = 'button';
      btn.addEventListener('click', function () { if (b.onClick && b.onClick() === false) return; modalEl.close(); });
      foot.appendChild(btn);
    });
    assisterTout($('#modal-body'));
    if (typeof modalEl.showModal === 'function') modalEl.showModal(); else modalEl.setAttribute('open', '');
    var f = $$('input,select,textarea', $('#modal-body')).filter(function (x) { return !x.hidden; })[0]; if (f) f.focus();
  }

  // ---------- Modèle ----------
  function createAudit(meta) {
    var items = CAT.ANSSI.concat(CAT.CIS).map(CAT.newItem);
    return {
      id: uid('a'), version: 1,
      meta: Object.assign({ organisation: '', secteur: '', effectif: '', dateAudit: today(), auditeur: '', classification: 'Diffusion restreinte', contexte: '', perimetre: '', referentiels: { ANSSI: true, CIS: true, SPEC: true }, demo: false, agregation: 'mediane' }, meta),
      items: items, preuves: [], chantiers: [], jalons: [], kpis: clone(CAT.KPIS), releves: [],
      historique: [{ date: today(), version: '1.0', auteur: meta.auditeur || '', commentaire: 'Création de l\'audit' }],
      questionnaires: [], risques: [], ebios: {}
    };
  }
  function preuveVide(a, p) { return !['titre', 'source', 'date', 'etablit', 'mesures', 'emplacement', 'commentaire'].some(function (k) { return String(p[k] || '').trim(); }) && !a.items.some(function (it) { return (it.preuves || []).indexOf(p.id) >= 0; }); }
  function normalize(a) {
    ['items', 'preuves', 'chantiers', 'jalons', 'kpis', 'releves', 'historique', 'questionnaires'].forEach(function (k) { if (!Array.isArray(a[k])) a[k] = []; });
    a.meta = a.meta || {};
    a.meta.referentiels = a.meta.referentiels || { ANSSI: true, CIS: true, SPEC: true };
    ISO.OPT.forEach(function (k) { a.meta.referentiels[k] = a.meta.referentiels[k] === true; });
    if (!a.meta.nis2 || typeof a.meta.nis2 !== 'object') a.meta.nis2 = {};
    if (!a.kpis.length) a.kpis = clone(CAT.KPIS);
    ISO.normalizeRisks(a); EB.normalize(a);
    a.preuves = a.preuves.filter(function (p) { return !preuveVide(a, p); });
    a.chantiers.forEach(function (c) { if (c.statut === 'Fait' && +c.avancement !== 100) C.lierSuivi(c, 'statut', ''); });
    a.items.forEach(function (it) {
      it.methodes = it.methodes || []; it.preuves = it.preuves || []; it.dict = it.dict || {};
      if (it.statutAction === 'Réalisé') { it.statutAction = 'Fait'; it.actionRealisee = true; }
      if (it.actionRealisee === undefined) it.actionRealisee = false;
      if (it.avancement === undefined) it.avancement = 0;
      if (it.statutAction === 'Fait' && !it.actionRealisee) C.lierSuivi(it, 'statut', '', true);
    });
    return a;
  }
  function refLabel(it) { return ISO.label(it); }
  function validateAudit(a) {
    if (!a || typeof a !== 'object' || !a.meta || !Array.isArray(a.items)) return 'Ce fichier n\'est pas un audit SSI Audit.';
    if (!String(a.meta.organisation || '').trim()) return 'Le nom de l\'organisation est absent.';
    for (var i = 0; i < a.items.length; i++) {
      var it = a.items[i];
      if (!it || !it.id || C.SOURCES.indexOf(it.src) < 0) return 'Point de contrôle invalide.';
      var bad = ['niveau', 'cible', 'niveauApres'].filter(function (k) { return it[k] !== null && it[k] !== undefined && !C.isLevel(it[k]); });
      if (bad.length) return 'Valeur hors échelle COBIT (' + it.id + ').';
    }
    return null;
  }
  function item(id) { return state.audit.items.filter(function (i) { return i.id === id; })[0]; }

  function markDirty() {
    var s = $('#save-state'); s.dataset.state = 'pending'; s.textContent = 'Modifications en cours'; $('#top-save').dataset.state = 'pending';
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(save, 600);
  }
  function save() {
    if (!state.audit) return Promise.resolve();
    var s = $('#save-state');
    var t = $('#top-save');
    return S.save(state.audit).then(function () { s.dataset.state = 'ok'; s.textContent = 'Enregistré'; t.dataset.state = 'ok'; })
      .catch(function (e) { s.dataset.state = 'err'; s.textContent = 'Échec de l\'enregistrement'; t.dataset.state = 'err'; toast(e.message, 'err'); });
  }

  /** Démonstration : matrice Global Green d'origine, complétée par les scénarios de risque types (absents de la matrice). */
  var DEMO_VERSION = String(window.SSI_DEMO && window.SSI_DEMO.meta.demoVersion || '') + '+iso3';
  function freshDemo() {
    var d = normalize(clone(window.SSI_DEMO));
    d.meta.demoVersion = DEMO_VERSION;
    window.SSI_SCENARIOS.forEach(function (m) { var r = ISO.newRisk(d, m); r.proprietaire = 'Direction'; r.option = 'Réduire'; d.risques.push(r); });
    d.meta.nis2 = { secteur: 'annexe2', taille: 'petite' };
    EB.normalize(d); EB.depart(d, ISO, window.SSI_SCENARIOS);
    return d;
  }
  function openAudit(id) {
    return S.get(id).then(function (a) {
      // Démonstration enregistrée par une version antérieure de l'application : remplacée par la version actuelle.
      if (a && a.id === 'demo-globalgreen' && a.meta && a.meta.demo && window.SSI_DEMO && a.meta.demoVersion !== DEMO_VERSION) { a = freshDemo(); S.save(a); toast('Démonstration Global Green mise à jour.'); }
      state.audit = normalize(a); state.filters = {};
      S.prefs.set('current', a.id);
      updateChrome();
    });
  }

  // ---------- Habillage ----------
  function updateChrome() {
    var a = state.audit;
    $('#audit-name').textContent = a ? a.meta.organisation : 'Aucun audit ouvert';
    $('#audit-sub').textContent = a ? ('Audit du ' + fmtDate(a.meta.dateAudit) + (a.meta.demo ? ', démonstration' : '')) : '';
    var cur = VIEWS.filter(function (v) { return v[0] === state.view; })[0];
    $('#top-audit').innerHTML = icon(state.view === 'tableau' ? 'shieldcheck' : (cur ? cur[2] : 'shield')) + '<span>' + esc(state.view === 'tableau' ? 'Pilotage des risques SSI' : (cur ? cur[1] : 'SSI Audit')) + '</span>';
    $('#top-view').textContent = a ? a.meta.organisation + (a.meta.demo ? ' · démonstration' : '') : 'Aucun audit ouvert';
    var td = $('#top-date');
    td.hidden = !a;
    td.innerHTML = a ? icon('calendar') + '<span>Audit du ' + esc(fmtDate(a.meta.dateAudit)) + '</span>' : '';
    $$('[data-need-audit]').forEach(function (b) { b.disabled = !a; });
    $('#nav').innerHTML = VIEWS.map(function (v) {
      var dis = !a && v[0] !== 'audits';
      return '<a href="#/' + v[0] + '" class="' + (state.view === v[0] ? 'active' : '') + (dis ? ' disabled' : '') + '"' + (dis ? ' aria-disabled="true" tabindex="-1"' : '') + '><span class="ico">' + icon(v[2]) + '</span>' + esc(v[1]) + '</a>';
    }).join('');
  }

  function destroyCharts() { state.charts.forEach(function (c) { c.destroy(); }); state.charts = []; }
  function chart(id, cfg) {
    var el = document.getElementById(id);
    if (!el || !window.Chart) return null;
    var c = new window.Chart(el, cfg); state.charts.push(c); return c;
  }

  function route() {
    var v = (location.hash.replace(/^#\/?/, '').split('?')[0]) || 'audits';
    if (!VIEWS.some(function (x) { return x[0] === v; })) v = 'audits';
    if (!state.audit && v !== 'audits') v = 'audits';
    var changed = state.view !== v;
    state.view = v;
    render();
    if (changed) window.scrollTo(0, 0);
  }
  function go(view, filters) {
    if (filters) state.filters = filters;
    if (location.hash === '#/' + view) route(); else location.hash = '#/' + view;
  }

  /** Ouvre la matrice filtrée en gardant la vue choisie (tous, hors ISO, ISO). */
  function goMatrix(f) {
    var a = state.audit;
    if (state.view === 'tableau' && hasScopes(a)) f.scope = state.scope;
    go('matrice', f);
  }

  function render() {
    destroyCharts();
    updateChrome();
    document.body.classList.remove('nav-open'); $('#menu-toggle').setAttribute('aria-expanded', 'false');
    var fn = { audits: viewAudits, tableau: viewTableau, organisation: viewOrganisation, questionnaire: viewQuestionnaire, matrice: viewMatrice, risques: viewRisques, iso: viewIso, nis2: viewNis2, plan: viewPlan, preuves: viewPreuves, kpi: viewKpi }[state.view];
    main.classList.toggle('enter', state.view !== state.lastView || (state.audit && state.audit.id) !== state.lastAudit);
    state.lastView = state.view; state.lastAudit = state.audit && state.audit.id;
    try { fn(); guide(); assisterTout(main); ajusterTables(); } catch (e) { main.innerHTML = '<div class="card err">Erreur d\'affichage : ' + esc(e.message) + '</div>'; if (window.console) console.error(e); }
    main.scrollTop = 0;
  }

  /** Aucun tableau ne dépasse : s'il est trop large pour sa carte, ses lignes passent en fiches étiquetées. */
  function ajusterTables() {
    var l = $$('.table-wrap > .table', main);
    l.forEach(function (t) { t.classList.remove('pile'); });
    var trop = l.filter(function (t) { return t.offsetParent && t.parentNode.scrollWidth > t.parentNode.clientWidth + 1; });
    trop.forEach(function (t) {
      var th = $$('thead th', t).map(function (x) { return x.textContent; });
      $$('tbody tr', t).forEach(function (tr) { Array.prototype.forEach.call(tr.children, function (td, i) { if (td.colSpan === 1 && th[i]) td.dataset.l = th[i]; }); });
      t.classList.add('pile');
    });
  }
  var largeur = 0;
  window.addEventListener('resize', function () { if (window.innerWidth === largeur) return; largeur = window.innerWidth; clearTimeout(state.ajTimer); state.ajTimer = setTimeout(ajusterTables, 80); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (state.audit) ajusterTables(); });

  function head(title, sub, actions) {
    return '<header class="view-head"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p class="muted">' + sub + '</p>' : '') + '</div><div class="actions">' + (actions || '') + '</div></header>';
  }

  // ---------- Saisie assistée : listes de propositions ----------
  var SUG = window.SSI_SUGGESTIONS, LIBRE = '__libre__';
  var ROLES_R = ['Direction', 'Responsable informatique', 'Prestataire informatique', 'Comptabilité', 'Ressources humaines', 'Délégué à la protection des données', 'Chaque salarié'];
  function dansMois(n) { return C.addMonths(today(), n); }
  function uniq(l) { return l.filter(function (x, i) { return x && l.indexOf(x) === i; }); }
  /** Propositions d'un champ, adaptées à l'audit ouvert. Renvoie { multi, liste: [[valeur, libellé]] } ou null. */
  /** Noms déjà saisis, un par personne ou fonction : sans date, sans liste de membres, sans doublon (« A / B » et « B / A »). */
  function nomsSimples(l) {
    var vus = {}, out = [];
    l.forEach(function (x) {
      x = String(x || '').replace(/[,\s]+\d{1,2}\/\d{1,2}\/\d{2,4}\s*$/, ''); var m = /^(.*?\S)\s*-\s+(.*[;&].*)$/.exec(x);
      (m ? m[1] : x).split(/\s+[\/+]\s+/).forEach(function (n) { n = n.trim(); var k = slug(n); if (!k || vus[k]) return; vus[k] = 1; out.push(n.charAt(0).toUpperCase() + n.slice(1)); });
    });
    return out;
  }
  /** La valeur du champ d'abord, sans reproposer le même nom sous sa forme simple. */
  function avecActuel(cur, l) { var c = nomsSimples([cur]), k = c.length === 1 ? slug(c[0]) : ''; return uniq([cur].concat(l.filter(function (x) { return !k || slug(x) !== k; }))); }
  function propositions(path, box, cur) {
    var a = state.audit, key = path.replace(/\.\d+\./, '.'), it = box ? item(box.dataset.item) : null, l = SUG[key] ? SUG[key].slice() : null, d = function (n, t) { var x = dansMois(n); return [x, t + ' (' + fmtDate(x) + ')']; };
    if (it) { key = 'it.' + path; l = SUG[key] ? SUG[key].slice() : null; }
    if (key === 'kpi.nom') return { multi: false, liste: l.map(function (x) { return [x, x]; }) };
    if (!a) return null;
    var org = a.meta.organisation || 'l\'organisation';
    if (/(^|\.)(responsable|proprietaire|acceptePar)$/.test(key)) {
      l = avecActuel(cur, (nomsSimples((/acceptePar$/.test(key) ? ['Direction'] : ROLES_R).concat(a.items.map(function (x) { return x.responsable; }), a.risques.map(function (x) { return x.proprietaire; })))));
    } else if (key === 'it.echeance' || key === 'chantiers.echeance') {
      return { multi: false, liste: [d(0, 'Immédiatement'), d(1, 'Dans 1 mois'), d(3, 'Dans 3 mois'), d(6, 'Dans 6 mois'), d(12, 'Dans 1 an')] };
    } else if (key === 'it.nonRetenu.prochaineReevaluation') return { multi: false, liste: [d(6, 'Dans 6 mois'), d(12, 'Dans 1 an'), d(24, 'Dans 2 ans')] };
    else if (key === 'it.action') {
      l = ['+', 'Mettre en œuvre : ' + it.titre, 'Écrire la règle et la diffuser', 'Désigner un responsable', 'Demander un devis au prestataire', 'Informer et former le personnel', 'Contrôler l\'application tous les trimestres'];
    } else if (key === 'it.preuvesComplementaires') l = ['+'].concat(uniq(String(it.attendus || '').split(/[,;.]\s*/).map(function (x) { x = x.trim(); return x.charAt(0).toUpperCase() + x.slice(1); })));
    else if (key === 'it.consequences') {
      var dd = it.dict || {}; l = ['+'].concat(dd.D ? ['Arrêt ou ralentissement de l\'activité'] : [], dd.I ? ['Données fausses ou modifiées'] : [], dd.C ? ['Fuite d\'informations confidentielles'] : [], dd.T ? ['Impossibilité de savoir qui a fait quoi'] : [], ['Perte financière', 'Perte de confiance des clients', 'Non-conformité à la loi ou à un contrat']);
    } else if (key === 'ebios.cadre.objet') l = ['Ensemble du système d\'information de ' + org, 'Messagerie, postes de travail et fichiers de ' + org, 'Services en ligne et prestataires de ' + org, 'Télétravail et accès à distance de ' + org, 'Site web et vente en ligne de ' + org];
    else if (key === 'ebios.cadre.periode') {
      var m = new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
      l = ['Étude de ' + m + ', revue dans 6 mois', 'Étude de ' + m + ', revue dans 1 an', 'Étude de ' + m + ', revue dans 3 ans', 'Étude de ' + m + ', revue à chaque changement important'];
    } else if (key === 'risques.actifs') l = ['+'].concat(uniq(a.ebios.biens.map(function (x) { return x.nom; }).concat(l.slice(1))));
    else if (key === 'preuves.source') l = avecActuel(cur, (nomsSimples(ROLES_R.concat(['Auditeur'], a.preuves.map(function (x) { return x.source; }))).slice(0, 25)));
    else if (key === 'jalons.chantiers') l = ['+', 'Tous les chantiers'].concat(a.chantiers.filter(function (c) { return c.type !== 'recurrent'; }).map(function (c) { return c.id + ' ' + c.titre; }));
    else if (key === 'chantiers.actions') l = ['+', 'Désigner un responsable', 'Choisir la solution', 'Demander un devis', 'Installer et configurer', 'Écrire la procédure', 'Former les personnes', 'Vérifier le résultat'];
    else if (key === 'chantiers.justificatif') l = SUG['it.justificatifRealisation'].slice();
    else if (key === 'historique.auteur') l = uniq([a.meta.auditeur, 'Direction']);
    if (!l || !l.length) return null;
    var multi = l[0] === '+';
    return { multi: multi, liste: (multi ? l.slice(1) : l).filter(Boolean).map(function (x) { return [x, x]; }) };
  }
  function choisis(v) { return String(v || '').split(/\s*;\s*/).filter(Boolean); }
  /** Un champ vide ou rempli par une proposition s'affiche comme une simple liste ; un texte libre reste modifiable. */
  function assister(el, libre) {
    var box = el.closest('[data-item]'), path = el.dataset.bind || el.dataset.ibind || el.dataset.sug, p = path && propositions(path, el.dataset.bind ? null : box, el.defaultValue.trim()), old = el.parentNode.querySelector('select.pick');
    if (!p) return;
    var v = el.value.trim(), sel = old || document.createElement('select'), nom = el.getAttribute('aria-label') || (el.closest('label') ? el.closest('label').firstChild.textContent.trim() : 'ce champ');
    var connu = !p.multi && p.liste.some(function (o) { return o[0] === v; }), deja = p.multi ? choisis(v) : [], vide = el.placeholder && el.placeholder.indexOf('Automatique') === 0 ? el.placeholder : 'Choisir…';
    sel.className = 'pick'; sel.setAttribute('aria-label', 'Propositions : ' + nom);
    sel.innerHTML = opts([['', p.multi && v ? 'Ajouter…' : v && !connu ? 'Choisir dans la liste…' : vide]].concat(p.liste.filter(function (o) { return deja.indexOf(o[0]) < 0; }), [[LIBRE, v ? 'Écrire moi-même…' : 'Autre : écrire moi-même…']]), connu ? v : '');
    if (!old) el.parentNode.insertBefore(sel, el);
    var cache = !libre && (!v || connu);
    el.hidden = cache;
    sel.hidden = !cache && !p.multi && !!el.closest('td') && !!v;
    sel.title = connu ? v : '';
    sel.classList.toggle('need', el.classList.contains('need'));
  }
  function assisterTout(ctx) { $$('textarea[data-bind],textarea[data-ibind],input[data-bind],input[data-ibind],[data-sug]', ctx).forEach(function (el) { if (!el.type || /^(text|textarea)$/.test(el.type)) assister(el); }); }
  document.addEventListener('change', function (e) {
    var s = e.target; if (!s.matches || !s.matches('select.pick')) return;
    var el = s.parentNode.querySelector('textarea,input'); if (!el) return;
    if (s.value === LIBRE) { assister(el, true); el.hidden = false; el.focus(); return; }
    var p = propositions(el.dataset.bind || el.dataset.ibind || el.dataset.sug, el.dataset.bind ? null : el.closest('[data-item]'));
    el.value = p && p.multi && s.value ? choisis(el.value).concat([s.value]).join(' ; ') : s.value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    assister(el);
    if (el.isConnected) el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  document.addEventListener('focusout', function (e) {
    var el = e.target; if (!el.matches || !el.matches('textarea,input') || !el.parentNode.querySelector('select.pick')) return;
    setTimeout(function () { if (el.isConnected && document.activeElement !== el) assister(el); }, 150);
  });

  // ---------- Guide : prochaine étape ----------
  function prochaineEtape(a) {
    var s = C.summary(ISO.scoped(a, 'tous')), reste = s.retenus - s.evalues, rk = ISO.riskSummary(a);
    var nb = function (n, un, pl) { return n + ' ' + (n > 1 ? pl : un); };
    var sans = C.retenus(ISO.scoped(a, 'tous')).filter(function (it) { return C.compute(it).ecart > 0 && !C.estRealisee(it) && (!it.responsable || !it.echeance); });
    if (!a.meta.secteur || !a.meta.perimetre) return { n: 1, t: 'Présentez l\'organisation', d: 'Secteur, taille et périmètre : quelques listes à choisir.', b: [['Compléter', 'goto', 'organisation']] };
    if (reste) return { n: 2, t: 'Évaluez les mesures', d: 'Il reste ' + nb(reste, 'mesure', 'mesures') + '. Répondez vous-même, ou envoyez le questionnaire.', b: [['Continuer l\'évaluation', 'eval-next', ''], ['Envoyer le questionnaire', 'goto', 'questionnaire']] };
    if (!rk.total || rk.sansOption || rk.cotes < rk.total) return { n: 3, t: 'Analysez les risques', d: rk.total ? nb(rk.sansOption + rk.total - rk.cotes, 'risque reste', 'risques restent') + ' à coter ou à traiter.' : 'Partez de scénarios tout prêts, déjà reliés à vos mesures.', b: [['Ouvrir l\'analyse', 'goto', 'risques']] };
    if (sans.length) return { n: 4, t: 'Organisez le plan d\'action', d: nb(sans.length, 'action n\'a', 'actions n\'ont') + ' pas encore de responsable ou d\'échéance.', b: [['Compléter la première', 'open-item', sans[0].id], ['Voir le plan', 'goto', 'plan']] };
    return { n: 5, t: 'Votre audit est complet', d: 'Exportez-le en Excel, puis suivez l\'avancement des actions.', b: [['Exporter en Excel', 'export', ''], ['Suivre le plan', 'goto', 'plan']] };
  }
  function guide() {
    var a = state.audit, v = state.view; if (!a || ['audits', 'preuves', 'kpi'].indexOf(v) >= 0) return;
    var h = $('.view-head', main); if (!h) return;
    var div = document.createElement('div');
    if (S.prefs.get('guide', true) === false) { div.innerHTML = '<p class="guide-off"><button class="link" data-act="guide-on">Afficher le guide</button></p>'; h.after(div.firstChild); return; }
    var e = prochaineEtape(a), noms = ['Organisation', 'Évaluation', 'Risques', 'Plan d\'action', 'Restitution'];
    div.innerHTML = '<section class="guide" aria-label="Prochaine étape"><ol>' + noms.map(function (n, i) { return '<li class="' + (i + 1 < e.n ? 'ok' : i + 1 === e.n ? 'cur' : '') + '"' + (i + 1 === e.n ? ' aria-current="step"' : '') + '><b>' + (i + 1 < e.n ? icon('check') : i + 1) + '</b><span>' + n + '</span></li>'; }).join('') + '</ol>' +
      '<div class="guide-b"><div><strong>' + esc(e.t) + '</strong><p>' + esc(e.d) + '</p></div><div class="row-actions">' + e.b.filter(function (b) { return !(b[1] === 'goto' && b[2] === v); }).map(function (b, i) { return '<button class="btn' + (i ? '' : ' primary') + '" data-act="' + b[1] + '" data-view="' + esc(b[2]) + '" data-id="' + esc(b[2]) + '">' + esc(b[0]) + '</button>'; }).join('') +
      '<button class="link" data-act="guide-off">Masquer le guide</button></div></div></section>';
    h.after(div.firstChild);
  }
  /** Mesures parcourues avec « Suivante » : la liste filtrée de la matrice, sinon toutes les mesures suivies. */
  function parcours() {
    var a = state.audit, f = state.view === 'matrice' ? state.filters : {};
    return a.items.filter(function (it) { return ISO.isOn(a, it) && it.retenue !== false && matchFilters(it, C.compute(it), f); }).map(function (it) { return it.id; });
  }

  // ---------- Vue : audits ----------
  function viewAudits() {
    main.innerHTML = head('Audits', 'Créez un audit à partir des catalogues ANSSI, CIS, ISO 27001 et NIS 2, ouvrez un audit existant ou chargez la démonstration.',
      '<button class="btn primary" data-act="new-audit">Nouvel audit</button><button class="btn" data-act="load-demo">Charger la démo</button><button class="btn ghost" data-act="import-audit">Importer (.json)</button>') +
      '<div id="audit-list" class="cards"><p class="loading">Chargement…</p></div>' +
      '<div class="card q-links"><h2>Répondre directement à un questionnaire</h2><p class="muted">Sans créer d\'audit : à la fin, les réponses s\'enregistrent dans un fichier que l\'auditeur importe.</p><div class="row-actions">' +
      [['standard', 'ANSSI et CIS, 62 questions'], ['iso27001', 'ISO 27001, 118 questions'], ['nis2', 'NIS 2, 20 questions']].map(function (x) { return '<a class="btn" href="questionnaire.html#' + x[0] + '" target="_blank" rel="noopener">' + x[1] + '</a>'; }).join('') + '</div></div>';
    S.list().then(function (list) {
      var el = $('#audit-list'); if (!el) return;
      if (!list.length) { el.innerHTML = '<div class="empty card"><h2>Aucun audit pour l\'instant</h2><p>Commencez par <b>Nouvel audit</b> ou explorez le cas <b>Global Green</b> avec <b>Charger la démo</b>.</p></div>'; return; }
      el.innerHTML = list.map(function (a) {
        var cur = state.audit && state.audit.id === a.id;
        return '<article class="card audit-card' + (cur ? ' current' : '') + '"><h2>' + esc(a.organisation) + (a.demo ? ' <span class="badge b-demo">Démonstration</span>' : '') + '</h2>' +
          '<p class="muted">Audit du ' + esc(fmtDate(a.dateAudit)) + (a.modifieLe ? ', modifié le ' + esc(fmtDate(a.modifieLe)) : '') + '</p>' +
          '<div class="row-actions"><button class="btn primary sm" data-act="open-audit" data-id="' + esc(a.id) + '">' + (cur ? 'Ouvert' : 'Ouvrir') + '</button>' +
          '<button class="btn sm" data-act="dup-audit" data-id="' + esc(a.id) + '">Dupliquer</button>' +
          '<button class="btn sm ghost danger" data-act="del-audit" data-id="' + esc(a.id) + '">Supprimer</button></div></article>';
      }).join('');
    }).catch(function (e) { $('#audit-list').innerHTML = '<div class="card err">' + esc(e.message) + '</div>'; });
  }

  function newAuditDialog() {
    modal('Nouvel audit', '<form class="form" id="f-new"><label>Organisation auditée *<input name="organisation" required maxlength="200"></label>' +
      '<label>Date de l\'audit<input type="date" name="dateAudit" value="' + today() + '"></label>' +
      '<label>Auditeur<input name="auditeur" maxlength="200"></label>' +
      '<fieldset><legend>Référentiels</legend><label class="check"><input type="checkbox" name="ANSSI" checked> Guide d\'hygiène ANSSI (42 mesures)</label><label class="check"><input type="checkbox" name="CIS" checked> CIS Télétravail et petit bureau (20 recommandations)</label><label class="check"><input type="checkbox" name="ISO"> ISO 27001:2022 (25 exigences et 93 mesures de l\'annexe A)</label><label class="check"><input type="checkbox" name="NIS2"> NIS 2 (5 obligations et 20 objectifs de sécurité)</label></fieldset></form>',
      [{ label: 'Annuler', cls: 'ghost' }, { label: 'Créer', cls: 'primary', onClick: function () {
        var f = $('#f-new'), org = f.organisation.value.trim();
        if (!org) { f.organisation.focus(); toast('Indiquez le nom de l\'organisation.', 'err'); return false; }
        var a = normalize(createAudit({ organisation: org, dateAudit: f.dateAudit.value || today(), auditeur: f.auditeur.value.trim(), referentiels: { ANSSI: f.ANSSI.checked, CIS: f.CIS.checked, SPEC: true, ISO: false, NIS2: false } }));
        ISO.OPT.forEach(function (k) { if (f[k].checked) ISO.activate(a, CAT, k); });
        state.audit = a; S.prefs.set('current', a.id);
        save().then(function () { toast('Audit créé.'); go('organisation'); });
      } }]);
  }

  // ---------- Vue : tableau de bord ----------
  function cssVar(name, fallback) { var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); return v || fallback; }
  var SRC_TITLE = { ANSSI: 'Guide d\'hygiène de l\'ANSSI', CIS: 'Guide CIS : box et réseau', SPEC: 'Logiciels et contrôles spécifiques', ISO: 'ISO 27001 : exigences et annexe A', NIS2: 'NIS 2 : obligations et objectifs' };
  // Sélecteur de vue, affiché quand un référentiel optionnel (ISO 27001, NIS 2) s'ajoute à d'autres.
  function hasScopes(a) { return ISO.optActive(a).length + (ISO.hasOther(a) ? 1 : 0) > 1; }
  function scopedAudit() { var a = state.audit; return ISO.scoped(a, hasScopes(a) ? state.scope : 'tous'); }
  function scopeBar() {
    var a = state.audit; if (!hasScopes(a)) return '';
    var dup = a.items.filter(function (it) { return ISO.isOn(a, it) && ISO.countedElsewhere(a, it); }).length;
    return '<div class="scope-bar"><div class="seg" role="group" aria-label="Référentiels affichés">' + [['tous', 'Tous']].concat(ISO.hasOther(a) ? [['hyg', 'ANSSI, CIS, logiciels']] : [], ISO.isoActive(a) ? [['iso', 'ISO 27001']] : [], ISO.active(a, 'NIS2') ? [['nis2', 'NIS 2']] : []).map(function (x) {
      return '<button data-act="scope" data-s="' + x[0] + '" aria-pressed="' + (state.scope === x[0]) + '">' + x[1] + '</button>';
    }).join('') + '</div>' + (state.scope === 'tous' && dup ? '<span class="muted small">' + dup + ' points repris d\'un autre référentiel ne sont pas comptés une seconde fois.</span>' : '') + '</div>';
  }
  // ---------- Graphiques interactifs du tableau de bord ----------
  var RK = [['Critique', '--r-crit'], ['Élevé', '--r-high'], ['Moyen', '--r-mid'], ['Faible', '--r-low']];
  function simBornes(p) { var last = function (l) { var n = 0; p.forEach(function (x, i) { if (l.indexOf(x.priorite) >= 0) n = i; }); return n; }; return [['Aujourd\'hui', 0], ['P1 traités', last(['P1'])], ['P1 et P2 traités', last(['P1', 'P2'])], ['Tout le plan', p.length - 1]].filter(function (b, i, l) { return !i || b[1] > l[i - 1][1]; }); }
  function simCard(p) {
    if (p.length < 2) return '';
    return '<section class="card sim"><div class="card-head"><h2>Simulateur du plan d\'action</h2><span class="hint">l\'audit n\'est pas modifié</span></div><div class="sim-g"><div>' +
      '<label for="sim-n">Et si vous réalisiez les actions les plus critiques ? <output id="sim-o" for="sim-n"></output></label><input type="range" id="sim-n" min="0" max="' + (p.length - 1) + '" step="1" value="' + Math.min(state.sim || 0, p.length - 1) + '">' +
      '<div class="sim-b">' + simBornes(p).map(function (b) { return '<button class="btn sm" data-act="sim-set" data-n="' + b[1] + '">' + b[0] + '</button>'; }).join('') + '</div>' +
      '<dl class="sim-k"><div><dt>Risque moyen sur 16</dt><dd id="sim-r"></dd></div><div><dt>Risques critiques</dt><dd id="sim-c"></dd></div><div><dt>Maturité sur 5</dt><dd id="sim-m"></dd></div></dl>' +
      '<div class="sim-bar" id="sim-bar" role="img">' + RK.map(function (k) { return '<i style="background:var(' + k[1] + ')"></i>'; }).join('') + '</div><ul class="prio-legend" id="sim-l"></ul><p class="small" id="sim-a"></p>' +
      '</div><div class="chart"><canvas id="ch-sim" aria-label="Risque moyen selon le nombre d\'actions réalisées"></canvas></div></div></section>';
  }
  function simMaj() {
    var r = $('#sim-n'), p = state.projection; if (!r || !p) return;
    var n = Math.max(0, Math.min(p.length - 1, +r.value)), x = p[n], z = p[0], tot = RK.reduce(function (t, k) { return t + x.classes[k[0]]; }, 0) || 1; state.sim = n;
    var ev = function (v, v0, d) { var e = v - v0; return '<b>' + fmt(v, d) + '</b>' + (Math.abs(e) < 0.005 ? '' : ' <small>' + (e > 0 ? '+' : '−') + fmt(Math.abs(e), d) + '</small>'); };
    $('#sim-o').textContent = n + ' sur ' + (p.length - 1); r.setAttribute('aria-valuetext', n + ' actions sur ' + (p.length - 1));
    $('#sim-r').innerHTML = ev(x.risque, z.risque, 1); $('#sim-c').innerHTML = ev(x.classes.Critique, z.classes.Critique, 0); $('#sim-m').innerHTML = ev(x.maturite, z.maturite, 1);
    $$('#sim-bar i').forEach(function (i, k) { i.style.width = 100 * x.classes[RK[k][0]] / tot + '%'; });
    $('#sim-bar').setAttribute('aria-label', RK.map(function (k) { return k[0] + ' : ' + x.classes[k[0]]; }).join(', '));
    $('#sim-l').innerHTML = RK.map(function (k) { return '<li><i style="background:var(' + k[1] + ')"></i>' + k[0] + ' : ' + x.classes[k[0]] + '</li>'; }).join('');
    var it = x.id && item(x.id);
    $('#sim-a').innerHTML = it ? 'Dernière action ajoutée : <button class="link" data-act="open-item" data-id="' + esc(it.id) + '">' + esc(refLabel(it) + ' ' + it.titre) + '</button>' : 'Déplacez le curseur ou cliquez sur la courbe.';
    $$('.sim-b button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.n === n); });
    if (state.simChart) state.simChart.update('none');
  }
  function simGraph() {
    var p = state.projection, c = cssVar('--red', '#E5484D'); state.simChart = null;
    if (!$('#ch-sim')) return;
    state.simChart = chart('ch-sim', { type: 'line',
      data: { labels: p.map(function (x, i) { return i; }), datasets: [{ label: 'Risque moyen', data: p.map(function (x) { return x.risque; }), borderColor: c, backgroundColor: c + '22', fill: true, stepped: false, borderWidth: 2.5,
        pointRadius: function (q) { return q.dataIndex === (state.sim || 0) ? 7 : 0; }, pointHoverRadius: 5, pointBackgroundColor: c, pointBorderColor: cssVar('--surface', '#fff'), pointBorderWidth: 2 }] },
      options: { maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { display: false }, tooltip: { displayColors: false, callbacks: {
        title: function (t) { var n = t[0].dataIndex; return n + (n > 1 ? ' actions réalisées' : ' action réalisée'); },
        label: function (t) { var x = p[t.dataIndex]; return ['Risque moyen : ' + fmt(x.risque, 1) + ' sur 16', 'Risques critiques : ' + x.classes.Critique, 'Maturité : ' + fmt(x.maturite, 1) + ' sur 5']; } } } },
        scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 8, maxRotation: 0 }, title: { display: true, text: 'Actions réalisées' } }, y: { beginAtZero: true, title: { display: true, text: 'Risque moyen' } } },
        onClick: function (e, els) { if (els.length) { $('#sim-n').value = els[0].index; simMaj(); } } } });
    simMaj();
  }
  /** Maturité par domaine : liste, radar ou barres, un référentiel à la fois pour les graphiques. */
  function matGraph(par, liste) {
    var box = $('#mat-box'); if (!box) return;
    var v = state.matVue || 'liste', srcs = C.SOURCES.filter(function (x) { return par.some(function (d) { return d.src === x; }); });
    $$('[data-act=mat-vue]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); });
    state.charts = state.charts.filter(function (c) { if (c.canvas && c.canvas.id === 'ch-mat') { c.destroy(); return false; } return true; });
    if (v === 'liste' || !srcs.length) { box.innerHTML = liste; return; }
    if (srcs.indexOf(state.matSrc) < 0) state.matSrc = srcs[0];
    var rows = par.filter(function (d) { return d.src === state.matSrc; }), radar = v === 'radar' && rows.length > 2, blue = cssVar('--blue', '#3B82F6'), red = cssVar('--red', '#E5484D');
    var court = function (t, n) { t = String(t).replace(/^[IVX]+ - /, ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
    box.innerHTML = '<div class="form mat-src"><label>Référentiel<select id="mat-src">' + opts(srcs.map(function (x) { return [x, SRC_TITLE[x]]; }), state.matSrc) + '</select></label></div>' + (v === 'radar' && !radar ? '<p class="muted small">Il faut au moins 3 domaines pour un radar : affichage en barres.</p>' : '') +
      '<div class="chart" style="height:' + (radar ? 400 : Math.max(220, 60 + rows.length * 46)) + 'px"><canvas id="ch-mat" aria-label="Maturité et cible par domaine"></canvas></div><p class="muted small">Cliquez sur un domaine pour ouvrir ses mesures, ou sur la légende pour masquer une série.</p>';
    var serie = function (l, k, col, plein) { return { label: l, data: rows.map(function (d) { return d[k]; }), borderColor: col, backgroundColor: radar ? col + (plein ? '33' : '00') : plein ? col : col + '55', borderWidth: radar ? 2 : 0, borderRadius: 4, borderDash: radar && !plein ? [5, 4] : [], pointBackgroundColor: col, pointRadius: 3, pointHoverRadius: 6 }; };
    chart('ch-mat', { type: radar ? 'radar' : 'bar', data: { labels: rows.map(function (d) { return court(d.domaine, radar ? 22 : 30); }), datasets: [serie('Niveau actuel', 'niveau', red, true), serie('Cible', 'cible', blue, false)] },
      options: Object.assign({ maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, boxHeight: 12 } }, tooltip: { callbacks: { title: function (t) { return rows[t[0].dataIndex].domaine; }, label: function (t) { return t.dataset.label + ' : ' + fmt(t.raw, 2) + ' sur 5'; } } } },
        onClick: function (e, els) { if (els.length) goMatrix({ src: rows[els[0].index].src, domaine: rows[els[0].index].domaine }); } },
        radar ? { scales: { r: { min: 0, max: 5, ticks: { stepSize: 1, backdropColor: 'transparent' }, grid: { color: cssVar('--line', '#ddd') }, angleLines: { color: cssVar('--line', '#ddd') }, pointLabels: { font: { size: 11 } } } } }
          : { indexAxis: 'y', scales: { x: { min: 0, max: 5, ticks: { stepSize: 1 } }, y: { grid: { display: false }, ticks: { autoSkip: false } } } }) });
  }
  document.addEventListener('input', function (e) { if (e.target.id === 'sim-n') simMaj(); });
  document.addEventListener('change', function (e) { if (e.target.id === 'mat-src') { state.matSrc = e.target.value; state.matMaj(); } });

  function viewTableau() {
    var a = scopedAudit(), s = C.summary(a);
    var rp = s.risque.points || 0;
    var avg = function (x) { return rp ? x / rp : null; };
    var text = !s.evalues
      ? 'Aucun point n\'est encore évalué. Renseignez la <a href="#/matrice">matrice</a> ou diffusez le <a href="#/questionnaire">questionnaire</a> pour obtenir un premier état des lieux.'
      : 'Sur <strong>' + s.retenus + '</strong> points de contrôle retenus, <strong>' + s.priorites.P1 + '</strong> écarts critiques sont à traiter dans les 3 mois et <strong>' + s.priorites.P2 + '</strong> dans les 6 mois. ' +
        'Une fois le plan d\'action achevé, le score de risque moyen passerait de <strong>' + fmt(avg(s.risque.initial), 1) + '</strong> à <strong>' + fmt(avg(s.risque.apres), 1) + '</strong> sur 16.';
    var lead = '<section class="lead" aria-label="Synthèse">' +
      '<div class="lead-score">' + stair(s.maturite, s.cibleMoyenne, 'lg') +
      '<p class="lead-n"><b>' + fmt(s.maturite, 2) + '</b><span>maturité moyenne sur 5</span></p></div>' +
      '<p class="lead-text">' + text + '</p>' +
      '<dl class="facts"><div><dt>Cible moyenne</dt><dd>' + fmt(s.cibleMoyenne, 2) + '</dd></div>' +
      '<div><dt>Points à la cible</dt><dd>' + fmt(s.conformite) + ' %</dd></div>' +
      '<div><dt>Actions réalisées</dt><dd>' + s.actions.realisees + ' sur ' + s.actions.total + '</dd></div>' +
      '<div><dt>Preuves collectées</dt><dd>' + s.preuves.collectees + ' sur ' + s.preuves.total + '</dd></div></dl></section>';

    var dom = '';
    C.SOURCES.forEach(function (src) {
      var rows = s.parDomaine.filter(function (d) { return d.src === src; });
      if (!rows.length) return;
      dom += '<h3>' + esc(SRC_TITLE[src]) + '</h3><ul class="domains">' + rows.map(function (d) {
        return '<li data-act="filter-dom" data-src="' + esc(d.src) + '" data-dom="' + esc(d.domaine) + '" tabindex="0" title="Ouvrir ces points dans la matrice">' +
          '<span class="d-name">' + esc(d.domaine) + '</span>' + stair(d.niveau, d.cible, 'md') +
          '<span class="d-val"><b>' + fmt(d.niveau, 2) + '</b> cible ' + fmt(d.cible, 1) + '</span></li>';
      }).join('') + '</ul>';
    });

    var pk = [['P1', 'Critiques, sous 3 mois', '--r-crit'], ['P2', 'Importants, sous 6 mois', '--r-high'], ['P3', 'À planifier, sous 12 mois', '--r-mid'], ['OK', 'Cible atteinte', '--r-low']];
    var totP = pk.reduce(function (t, k) { return t + (s.priorites[k[0]] || 0); }, 0);
    var prio = totP ? '<div class="prio-bar">' + pk.filter(function (k) { return s.priorites[k[0]]; }).map(function (k) {
      return '<button data-act="filter-prio" data-p="' + k[0] + '" style="flex:' + s.priorites[k[0]] + ';background:var(' + k[2] + ')' + (k[0] === 'P3' || k[0] === 'P2' ? ';color:#2B2100' : '') + '" title="' + esc(k[1]) + '">' + s.priorites[k[0]] + '</button>';
    }).join('') + '</div><ul class="prio-legend">' + pk.map(function (k) { return '<li><i style="background:var(' + k[2] + ')"></i>' + k[0] + ' : ' + esc(k[1]) + ' (' + (s.priorites[k[0]] || 0) + ')</li>'; }).join('') + '</ul>'
      : '<p class="muted">Aucun point évalué.</p>';

    var heat = '<table class="heat"><caption>Nombre de points par gravité (lignes) et vraisemblance (colonnes)</caption><thead><tr><th></th>' + [1, 2, 3, 4].map(function (v) { return '<th>V' + v + '</th>'; }).join('') + '</tr></thead><tbody>';
    [4, 3, 2, 1].forEach(function (g) {
      heat += '<tr><th>' + esc(C.GRAVITES[4 - g]) + '</th>';
      [1, 2, 3, 4].forEach(function (v) {
        var n = s.heatmap[g + 'x' + v] || 0, cl = slug(C.niveauRisque(g * v));
        heat += '<td class="h-' + cl + (n ? ' clickable' : '') + '"' + (n ? ' data-act="filter-heat" data-g="' + g + '" data-v="' + v + '" tabindex="0"' : '') + '>' + (n ? '<b>' + n + '</b>' : '') + '</td>';
      });
      heat += '</tr>';
    });
    heat += '</tbody></table>';

    var dk = [['D', 'Disponibilité'], ['I', 'Intégrité'], ['C', 'Confidentialité'], ['T', 'Traçabilité']];
    var dict = '<ul class="domains">' + dk.map(function (k) {
      var d = s.dict[k[0]];
      return '<li data-act="filter-dict" data-k="' + k[0] + '" tabindex="0"><span class="d-name">' + esc(k[1]) + ' <span class="d-src">' + (d.total || 0) + ' mesures</span></span>' + stair(d.niveau, d.cible, 'md') + '<span class="d-val"><b>' + fmt(d.niveau, 2) + '</b> cible ' + fmt(d.cible, 1) + '</span></li>';
    }).join('') + '</ul>';

    var mk = Object.keys(s.methodes).sort(function (x, y) { return s.methodes[y] - s.methodes[x]; });
    var maxM = mk.length ? s.methodes[mk[0]] : 1;
    var meth = mk.length ? '<ul class="hbars">' + mk.map(function (m) {
      return '<li data-act="filter-meth" data-m="' + esc(m) + '" tabindex="0"><span>' + esc(m) + '</span><span class="hb-track"><i style="width:' + Math.round(100 * s.methodes[m] / maxM) + '%"></i></span><span class="hb-n">' + s.methodes[m] + '</span></li>';
    }).join('') + '</ul>' : '<p class="muted">Aucune méthode renseignée.</p>';

    // --- Pilotage : démarche, indicateurs clés, écarts, registre, actions, suivi ---
    var rows = C.retenus(a).map(function (it) { return { it: it, c: C.compute(it) }; });
    var done = function (r) { return r.c.realise || r.it.actionRealisee === true || r.it.statutAction === 'Réalisé'; };
    var gaps = rows.filter(function (r) { return r.c.evalue && r.c.ecart > 0; })
      .sort(function (x, y) { return (y.c.criticite - x.c.criticite) || ((y.c.risqueActuel || 0) - (x.c.risqueActuel || 0)) || x.it.id.localeCompare(y.it.id); });
    var open = gaps.filter(function (r) { return !done(r); });
    var p1Open = open.filter(function (r) { return r.c.priorite === 'P1'; }).length;
    var avAvg = gaps.length ? gaps.reduce(function (t, r) { return t + (+r.it.avancement || 0); }, 0) / gaps.length : 0;
    var nResp = (a.questionnaires || []).reduce(function (t, c) { return t + ((c.reponses || []).length); }, 0);
    var nCh = (a.chantiers || []).filter(function (c) { return c.type !== 'recurrent'; }).length;
    var cover = s.retenus ? Math.round(100 * s.evalues / s.retenus) : 0;
    var ci = s.classesRisque.initial.Critique || 0, ca = s.classesRisque.apres.Critique || 0;
    var short = function (t, n) { t = String(t || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
    var srcIco = function (src) { return src === 'CIS' ? 'wifi' : src === 'SPEC' ? 'code' : src === 'ISO' ? 'shieldcheck' : src === 'NIS2' ? 'flag' : 'shield'; };
    var trend = function (r) { return done(r) ? icon('down', 'trend down') : r.c.priorite === 'P1' ? icon('up', 'trend up') : icon('flat', 'trend flat'); };
    var flow = '<nav class="flow" aria-label="Démarche d\'audit">' +
      '<button class="flow-step s1" data-act="goto" data-view="questionnaire"><span class="fi">' + icon('clipboard') + '</span><span class="fl">Questionnaire<small>auto-évaluation</small></span><span class="fb navy">' + nResp + '</span></button><span class="flow-arrow">' + icon('arrow') + '</span>' +
      '<button class="flow-step s2" data-act="goto" data-view="matrice"><span class="fi">' + icon('brain') + '</span><span class="fl">Analyse COBIT<small>' + s.evalues + ' points évalués</small></span></button><span class="flow-arrow">' + icon('arrow') + '</span>' +
      '<button class="flow-step s3" data-act="filter-prio" data-p="P1"><span class="fi">' + icon('alert') + '</span><span class="fl">Écarts prioritaires<small>P1 à traiter sous 3 mois</small></span><span class="fb">' + p1Open + '</span></button><span class="flow-arrow">' + icon('arrow') + '</span>' +
      '<button class="flow-step s4" data-act="goto" data-view="plan"><span class="fi">' + icon('clipcheck') + '</span><span class="fl">Plan d\'action<small>' + gaps.length + ' actions · ' + nCh + ' chantiers</small></span></button></nav>';
    var tile = function (cls, ic, val, label, pct, sub, mark) {
      return '<div class="tile ' + cls + '"><div class="tile-row"><span class="tile-ico">' + icon(ic) + '</span><div><span class="t-value">' + val + '</span><span class="t-label">' + label + '</span></div></div>' +
        '<div class="tbar"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i>' + (mark !== undefined ? '<b style="left:' + mark + '%" title="Cible"></b>' : '') + '</div><span class="t-sub">' + sub + '</span></div>';
    };
    var tiles = '<section class="tiles">' +
      tile('red', 'alert', p1Open, 'Écarts critiques (P1)', gaps.length ? 100 * p1Open / gaps.length : 0, 'P2 : ' + s.priorites.P2 + ' · P3 : ' + s.priorites.P3) +
      tile('orange', 'flag', open.length, 'Actions ouvertes', avAvg, (gaps.length - open.length) + ' réalisée(s) · avancement ' + fmt(avAvg, 0) + ' %') +
      tile('blue', 'shieldcheck', fmt(s.maturite, 1) + '<small> / 5</small>', 'Maturité moyenne', 20 * (s.maturite || 0), 'cible ' + fmt(s.cibleMoyenne, 1) + ' · ' + fmt(s.conformite) + ' % à la cible', 20 * (s.cibleMoyenne || 0)) +
      tile('navy', 'refresh', cover + '<small> %</small>', 'Couverture de l\'évaluation', cover, s.evalues + ' / ' + s.retenus + ' points · critiques ' + ci + ' → ' + ca + ' après plan') +
      '</section>';
    var gapList = gaps.slice(0, 5).map(function (r) {
      return '<button class="ritem ' + slug(r.c.priorite) + '" data-act="open-item" data-id="' + esc(r.it.id) + '"><span class="ri-ico">' + icon(srcIco(r.it.src)) + '</span>' +
        '<span class="ri-body"><span class="ri-title" title="' + esc(r.it.titre) + '">' + esc(r.it.titre) + '</span>' +
        '<span class="ri-meta"><span class="ref">' + esc(refLabel(r.it)) + '</span><span>' + icon('gauge') + 'Niv. ' + r.it.niveau + ' → ' + r.it.cible + '</span><span>' + icon('target') + esc(r.it.gravite || '—') + '</span></span></span>' +
        '<span class="ri-side">' + prioBadge(r.c.priorite) + trend(r) + '</span></button>';
    }).join('') || '<p class="muted">Aucun écart : toutes les mesures évaluées sont à la cible.</p>';
    var stDot = function (it) {
      var m = { 'Réalisé': ['Traité', 'var(--green)'], 'En cours': ['En cours', 'var(--blue)'], 'Reporté': ['Reporté', 'var(--r-high)'] }[it.statutAction] || (it.actionRealisee === true ? ['Traité', 'var(--green)'] : ['Ouvert', 'var(--red)']);
      return '<span class="status-dot" style="--c:' + m[1] + '">' + m[0] + '</span>';
    };
    var reg = gaps.slice().sort(function (x, y) { return ((y.c.risqueActuel || 0) - (x.c.risqueActuel || 0)) || (y.c.criticite - x.c.criticite); }).slice(0, 7);
    var regHtml = reg.length ? '<table class="table reg"><thead><tr><th>Risque</th><th>Sévérité</th><th>Suivi</th></tr></thead><tbody>' + reg.map(function (r) {
      return '<tr class="clickable" data-act="open-item" data-id="' + esc(r.it.id) + '" tabindex="0"><td title="' + esc(r.it.titre) + '">' + esc(short(r.it.titre, 46)) + '</td><td>' + badge(r.c.niveauRisqueActuel, 'b-r-' + slug(r.c.niveauRisqueActuel)) + '</td><td>' + stDot(r.it) + '</td></tr>';
    }).join('') + '</tbody></table>' : '<p class="muted">Aucun risque ouvert.</p>';
    var acts = gaps.slice(0, 6).map(function (r) {
      return '<li class="' + (done(r) ? 'done' : slug(r.c.priorite)) + '" data-act="open-item" data-id="' + esc(r.it.id) + '" tabindex="0">' + icon('check') + '<span>' + esc(short(r.it.action || ('Traiter : ' + r.it.titre), 125)) +
        '<small>' + esc(refLabel(r.it)) + ' · ' + esc(r.it.responsable || 'responsable à désigner') + (r.it.echeance ? ' · ' + esc(r.it.echeance) : '') + '</small></span></li>';
    }).join('') || '<li class="done">' + icon('check') + '<span>Aucune action en attente</span></li>';
    var rk0 = ['Critique', 'Élevé', 'Moyen', 'Faible'], rv0 = ['--r-crit', '--r-high', '--r-mid', '--r-low'];
    var totR = rk0.reduce(function (t, k) { return t + (s.classesRisque.actuel[k] || 0); }, 0);
    var monitor = '<div class="monitor"><div class="mon-donut"><canvas id="ch-mon" aria-label="Répartition du risque actuel"></canvas><div class="mon-center"><div><b>' + totR + '</b><span>risques suivis</span></div></div></div><div class="mon-rows">' +
      rk0.map(function (k, i) { var n = s.classesRisque.actuel[k] || 0, pc = totR ? Math.round(100 * n / totR) : 0; return '<div class="mon-row" data-act="filter-risk" data-r="' + esc(k) + '" tabindex="0"><span class="dot" style="--c:var(' + rv0[i] + ')"></span><span>' + k + '</span><span class="num">' + n + '</span><span class="pc">' + pc + ' %</span><span class="mbar"><i style="width:' + pc + '%;background:var(' + rv0[i] + ')"></i></span></div>'; }).join('') + '</div></div>';

    main.innerHTML = head('Tableau de bord', '<b class="org">' + esc(a.meta.organisation) + '</b> · audit du ' + esc(fmtDate(a.meta.dateAudit)) + '. Chaque élément ouvre la matrice filtrée.') +
      scopeBar() + flow + tiles + simCard(state.projection = C.projection(a)) +
      '<section class="grid3">' +
      '<div class="card"><div class="card-head"><h2>Écarts prioritaires</h2><button class="more" data-act="filter-prio" data-p="P1">Tout voir ' + icon('arrow') + '</button></div><div class="rlist">' + gapList + '</div></div>' +
      '<div class="card"><div class="card-head"><h2>Gravité × vraisemblance</h2></div>' + heat + '</div>' +
      '<div class="card"><div class="card-head"><h2>Registre des risques</h2><button class="more" data-act="goto" data-view="plan">Voir le plan ' + icon('arrow') + '</button></div>' + regHtml + '</div>' +
      '</section>' +
      '<section class="grid64">' +
      '<div class="card"><div class="card-head"><h2>Actions recommandées</h2><span class="hint">triées par criticité</span></div><ul class="checklist">' + acts + '</ul></div>' +
      '<div class="card mon-card"><div class="card-head"><h2>Suivi des risques</h2><span class="hint">risque actuel par point</span></div>' + monitor + '</div>' +
      '</section>' + isoCards() +
      '<h2 class="section-title">Analyse détaillée</h2>' +
      lead +
      '<section class="grid2">' +
      '<div class="card"><div class="card-head"><h2>Maturité par domaine</h2><div class="seg" role="group" aria-label="Affichage">' + [['liste', 'Liste'], ['radar', 'Radar'], ['barres', 'Barres']].map(function (x) { return '<button data-act="mat-vue" data-v="' + x[0] + '" aria-pressed="false">' + x[1] + '</button>'; }).join('') + '</div></div><div id="mat-box"></div></div>' +
      '<div><div class="card"><h2>Priorités des écarts</h2>' + prio + '</div>' +
      '<div class="card"><h2>Évolution du risque</h2><div class="chart"><canvas id="ch-risk" aria-label="Nombre de points par niveau de risque : initial, actuel et après le plan"></canvas></div></div></div>' +
      '<div class="card"><h2>Critères DICT</h2>' + dict + '</div>' +
      '<div class="card"><h2>Méthodes de vérification</h2>' + meth + '</div>' +
      '<div class="card wide"><h2>Les dix écarts les plus critiques</h2>' + (s.top10.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>Réf.</th><th>Mesure</th><th>Écart</th><th class="hide-m">Criticité</th><th>Priorité</th></tr></thead><tbody>' +
        s.top10.map(function (t) { var it = item(t.id); return '<tr class="clickable" data-act="open-item" data-id="' + esc(t.id) + '" tabindex="0"><td class="ref">' + esc(it ? refLabel(it) : t.id) + '</td><td>' + esc(t.titre) + '</td><td>' + t.ecart + '</td><td class="hide-m">' + t.criticite + '</td><td>' + prioBadge(t.priorite) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted">Aucun écart.</p>') + '</div>' +
      '</section>';

    state.matMaj = function () { matGraph(s.parDomaine, dom); }; state.matMaj(); simGraph();
    chart('ch-mon', {
      type: 'doughnut',
      data: { labels: rk0, datasets: [{ data: rk0.map(function (k) { return s.classesRisque.actuel[k] || 0; }), backgroundColor: rv0.map(function (v) { return cssVar(v, '#888'); }), borderColor: cssVar('--surface', '#fff'), borderWidth: 3 }] },
      options: { maintainAspectRatio: false, cutout: '70%', plugins: { legend: { display: false } },
        onClick: function (e, els) { if (els.length) goMatrix({ risque: rk0[els[0].index] }); } }
    });
    var rk = ['Critique', 'Élevé', 'Moyen', 'Faible'], rv = ['--r-crit', '--r-high', '--r-mid', '--r-low'];
    chart('ch-risk', {
      type: 'bar',
      data: { labels: ['Initial', 'Actuel', 'Après le plan'], datasets: rk.map(function (k, i) {
        return { label: k, backgroundColor: cssVar(rv[i], '#888'), borderRadius: 2, data: ['initial', 'actuel', 'apres'].map(function (p) { return s.classesRisque[p][k] || 0; }) };
      }) },
      options: { maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, boxHeight: 12 } } },
        scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, title: { display: true, text: 'Points de contrôle' } } },
        onClick: function (e, els) { if (els.length) goMatrix({ risque: rk[els[0].datasetIndex] }); } }
    });
  }

  // ---------- Vue : organisation ----------
  function field(label, path, type, extra) {
    var v = getPath(state.audit, path);
    if (type === 'textarea') return '<label>' + esc(label) + '<textarea data-bind="' + path + '" rows="3">' + esc(v) + '</textarea></label>';
    return '<label>' + esc(label) + '<input type="' + (type || 'text') + '" data-bind="' + path + '" value="' + esc(v) + '"' + (extra || '') + '></label>';
  }
  // Classification : un niveau choisi dans une liste, plus une précision libre (« Confidentiel : diffusion limitée… »).
  var CLASSIF = ['Public', 'Interne', 'Diffusion restreinte', 'Confidentiel', 'Secret'];
  function splitClassif(v) {
    v = String(v || ''); var i = v.indexOf(' : '), lvl = i >= 0 ? v.slice(0, i) : v, note = i >= 0 ? v.slice(i + 3) : '';
    var key = slug(lvl), found = CLASSIF.filter(function (c) { return key.indexOf(slug(c)) >= 0; })[0];
    if (!found && lvl) { found = ''; note = v; }
    return { niveau: found || '', note: note };
  }
  function classifFields(v) {
    var c = splitClassif(v);
    return '<div class="cols2"><label>Classification<select data-classif="niveau">' + opts([['', '— à choisir']].concat(CLASSIF), c.niveau) + '</select></label>' +
      '<label>Précision (diffusion, stockage…)<input data-classif="note" value="' + esc(c.note) + '" placeholder="ex. diffusion limitée aux destinataires"></label></div>';
  }
  function viewOrganisation() {
    var a = state.audit, m = a.meta, refs = m.referentiels;
    main.innerHTML = head('Organisation', 'Identification du document, contexte, périmètre et référentiels de l\'audit.') +
      '<section class="grid2"><div class="card form">' +
      '<h2>Identification</h2>' + field('Organisation *', 'meta.organisation', 'text', ' required maxlength="200"') + field('Secteur d\'activité', 'meta.secteur') +
      field('Effectif', 'meta.effectif') + field('Date de l\'audit', 'meta.dateAudit', 'date') + field('Auditeur', 'meta.auditeur') +
      '<div class="cols2">' + field('Référence du document', 'meta.reference') + field('Version', 'meta.versionDoc') + '</div>' +
      field('Destinataires', 'meta.destinataires') +
      classifFields(m.classification) +
      '</div><div class="card form"><h2>Contexte et périmètre</h2>' + field('Organisation (présentation)', 'meta.contexte', 'textarea') +
      field('Implantation', 'meta.implantation', 'textarea') + field('Périmètre audité', 'meta.perimetre', 'textarea') + field('Acteurs', 'meta.acteurs', 'textarea') +
      field('Enjeux', 'meta.enjeux', 'textarea') + field('Documents de référence internes', 'meta.documents', 'textarea') +
      '<fieldset><legend>Référentiels activés</legend>' +
      ['ANSSI', 'CIS', 'ISO', 'NIS2', 'SPEC'].map(function (k) { return '<label class="check"><input type="checkbox" data-bind-check="meta.referentiels.' + k + '"' + (refs[k] !== false ? ' checked' : '') + '> ' + ({ ANSSI: 'Guide d\'hygiène informatique ANSSI', CIS: 'CIS Télétravail et petit bureau (box et réseau)', ISO: 'ISO 27001:2022 (exigences et annexe A)', NIS2: 'NIS 2 (directive et référentiel de l\'ANSSI)', SPEC: 'Contrôles spécifiques (logiciels métier)' })[k] + '</label>'; }).join('') +
      '</fieldset></div>' +
      '<div class="card form wide"><h2>Points forts de l\'audit</h2><label>Un point fort par ligne, sous la forme « Intitulé : constat »<textarea data-bind="meta.pointsForts" rows="5">' + esc(m.pointsForts) + '</textarea></label></div>' +
      '<div class="card wide"><div class="card-head"><h2>Historique des versions</h2><button class="btn sm" data-act="add-version">Nouvelle version</button></div>' +
      '<div class="table-wrap"><table class="table"><thead><tr><th>Date</th><th>Version</th><th>Auteur</th><th>Modification</th><th></th></tr></thead><tbody>' +
      a.historique.map(function (h, i) {
        return '<tr><td><input type="date" data-bind="historique.' + i + '.date" value="' + esc(h.date) + '"></td><td><input data-bind="historique.' + i + '.version" value="' + esc(h.version) + '" size="5"></td><td><input data-bind="historique.' + i + '.auteur" value="' + esc(h.auteur) + '"></td><td><input data-bind="historique.' + i + '.commentaire" value="' + esc(h.commentaire) + '" class="full"></td><td><button class="icon-btn" data-act="del-row" data-list="historique" data-i="' + i + '" aria-label="Supprimer">✕</button></td></tr>';
      }).join('') + '</tbody></table></div></div></section>';
  }

  // ---------- Vue : matrice ----------
  function retenueLabel(it) { return it.retenue === false ? 'Non' : it.allegee ? 'Allégée' : 'Oui'; }
  function matchFilters(it, c, f) {
    if (f.src && it.src !== f.src) return false;
    if (f.domaine && it.domaine !== f.domaine) return false;
    if (f.priorite && c.priorite !== f.priorite) return false;
    if (f.retenue && retenueLabel(it) !== f.retenue) return false;
    if (f.risque && c.niveauRisqueActuel !== f.risque) return false;
    if (f.dict && !(it.dict && it.dict[f.dict])) return false;
    if (f.methode && (it.methodes || []).indexOf(f.methode) < 0) return false;
    if (f.heat) { var p = f.heat.split('x'); if (!c.retenu || !c.evalue || C.poids(it.gravite) !== +p[0] || c.vraisemblance !== +p[1]) return false; }
    if (f.scope === 'iso' && it.src !== 'ISO') return false;
    if (f.scope === 'nis2' && it.src !== 'NIS2') return false;
    if (f.scope === 'hyg' && ISO.OPT.indexOf(it.src) >= 0) return false;
    if (f.scope === 'tous' && ISO.countedElsewhere(state.audit, it)) return false;
    if (f.verifier && !it.aVerifier) return false;
    if (f.preuve && (it.preuves || []).indexOf(f.preuve) < 0) return false;
    if (f.q) { var q = f.q.toLowerCase(); if ((it.id + ' ' + refLabel(it) + ' ' + it.titre + ' ' + it.domaine + ' ' + (it.constat || '')).toLowerCase().indexOf(q) < 0) return false; }
    return true;
  }
  function viewMatrice() {
    var a = state.audit, f = state.filters, refs = a.meta.referentiels;
    var domaines = []; a.items.forEach(function (it) { if ((!f.src || it.src === f.src) && domaines.indexOf(it.domaine) < 0) domaines.push(it.domaine); });
    var rows = a.items.filter(function (it) { return refs[it.src] !== false; }).map(function (it) { return { it: it, c: C.compute(it) }; })
      .filter(function (r) { return matchFilters(r.it, r.c, f); });
    var extra = ['risque', 'dict', 'methode', 'heat', 'verifier', 'preuve', 'scope'].filter(function (k) { return f[k]; });
    main.innerHTML = head('Matrice d\'audit', rows.length + (rows.length > 1 ? ' points de contrôle affichés.' : ' point de contrôle affiché.') + ' Ouvrez une ligne pour l\'évaluer.',
      '<button class="btn" data-act="add-spec">Ajouter un contrôle spécifique</button>') +
      '<div class="filters card">' +
      '<input type="search" id="flt-q" placeholder="Rechercher…" value="' + esc(f.q || '') + '" aria-label="Rechercher">' +
      '<select data-filter="src" aria-label="Référentiel">' + opts([['', 'Tous les référentiels'], ['ANSSI', 'ANSSI'], ['CIS', 'CIS']].concat([['ISO', 'ISO 27001'], ['NIS2', 'NIS 2'], ['SPEC', 'Logiciels / spécifiques']]), f.src || '') + '</select>' +
      '<select data-filter="domaine" aria-label="Domaine">' + opts([['', 'Tous les domaines']].concat(domaines), f.domaine || '') + '</select>' +
      '<select data-filter="priorite" aria-label="Priorité">' + opts([['', 'Toutes priorités'], 'P1', 'P2', 'P3', 'OK', 'Non retenue'], f.priorite || '') + '</select>' +
      '<select data-filter="retenue" aria-label="Retenue">' + opts([['', 'Retenue : toutes'], ['Oui', 'Retenue'], ['Allégée', 'Allégée'], ['Non', 'Non retenue']], f.retenue || '') + '</select>' +
      (extra.length ? '<span class="chip">Filtre : ' + esc(extra.map(function (k) { return k === 'verifier' ? 'à vérifier' : k === 'scope' ? { tous: 'sans les points repris', hyg: 'ANSSI, CIS, logiciels', iso: 'ISO 27001', nis2: 'NIS 2' }[f[k]] : k + ' = ' + f[k]; }).join(', ')) + '</span>' : '') +
      (extra.length || ['q', 'src', 'domaine', 'priorite', 'retenue'].some(function (k) { return f[k]; }) ? '<button class="btn ghost sm" data-act="clear-filters">Effacer les filtres</button>' : '') + '</div>' +
      '<div class="table-wrap card"><div class="card-head"><h2>Points de contrôle</h2><span class="hint">' + rows.length + (rows.length > 1 ? ' affichés' : ' affiché') + '</span></div><table class="table matrix"><thead><tr><th>Réf.</th><th>Mesure</th><th>Niveau et cible</th><th class="hide-m">Écart</th><th class="hide-m">Gravité</th><th class="hide-m c2">Criticité</th><th>Priorité</th><th class="hide-m">Risque actuel</th><th class="hide-m c2">Fiabilité</th><th class="hide-m">Action</th></tr></thead><tbody>' +
      (ISO.OPT.indexOf(f.src) >= 0 && !ISO.active(a, f.src) ? '<tr><td colspan="10"><p>Ce référentiel n\'est pas encore dans l\'audit.</p><button class="btn primary sm" data-act="' + (f.src === 'ISO' ? 'iso-on' : 'nis2-on') + '">Ajouter ' + (f.src === 'ISO' ? 'l\'ISO 27001' : 'NIS 2') + '</button></td></tr>' : rows.length ? rows.map(function (r) {
        var it = r.it, c = r.c;
        return '<tr class="clickable' + (it.retenue === false ? ' excluded' : '') + '" data-act="open-item" data-id="' + esc(it.id) + '" tabindex="0">' +
          '<td class="ref">' + esc(refLabel(it)) + (it.aVerifier ? ' <span title="À vérifier en entretien">⚠</span>' : '') + '</td>' +
          '<td><b>' + esc(it.titre) + '</b><small class="muted block">' + esc(it.domaine) + (it.domaineSecurite ? ', ' + esc(it.domaineSecurite) : '') + (it.allegee ? ' (retenue sous forme allégée)' : '') + (it.reprisDe ? ' (niveau repris)' : '') + '</small></td>' +
          '<td><span class="lvl-cell">' + stair(c.evalue ? it.niveau : null, it.cible) + (c.evalue ? '<b>' + it.niveau + '</b>' : '<small>non évalué</small>') + (C.isLevel(it.cible) ? '<small>cible ' + it.cible + '</small>' : '') + '</span></td>' +
          '<td class="hide-m">' + fmt(c.ecart) + '</td><td class="hide-m">' + badge(it.gravite, 'b-r-' + slug(it.gravite)) + '</td><td class="hide-m c2">' + fmt(c.criticite) + '</td><td>' + prioBadge(c.priorite) + '</td>' +
          '<td class="hide-m">' + riskBadge(c.risqueActuel) + '</td><td class="hide-m c2">' + esc(it.fiabilite || '—') + '</td><td class="hide-m">' + (it.action ? esc(C.estRealisee(it) ? 'Réalisée' : it.statutAction) : '<span class="muted">—</span>') + '</td></tr>';
      }).join('') : '<tr><td colspan="10" class="muted">Aucun point ne correspond aux filtres. <button class="link" data-act="clear-filters">Effacer les filtres</button></td></tr>') +
      '</tbody></table></div>';
  }

  // ---------- Fiche (tiroir) ----------
  function tarea(path, label, rows, val, attr) { return '<label>' + esc(label) + '<textarea ' + (attr || 'data-ibind') + '="' + path + '" rows="' + (rows || 2) + '">' + esc(val) + '</textarea></label>'; }
  function tinput(path, label, val, type) { return '<label>' + esc(label) + '<input' + (type ? ' type="' + type + '"' : '') + ' data-ibind="' + path + '" value="' + esc(val) + '"></label>'; }
  function openDrawer(id, top) {
    var it = item(id); if (!it) return;
    state.drawerId = id; state.riskId = null;
    var d = $('#drawer'), scroll = !top && d.classList.contains('open') ? ($('.drawer-body', d) || {}).scrollTop : 0;
    var ouverts = d.classList.contains('open') ? $$('details[data-s][open]', d).map(function (x) { return x.dataset.s; }) : [];
    var chantiers = [['', '—']].concat(state.audit.chantiers.filter(function (c) { return c.type !== 'recurrent'; }).map(function (c) { return [c.id, c.id + ' ' + c.titre]; }));
    var spec = it.src === 'SPEC', nr = it.nonRetenu || {}, rk = ISO.risksOf(state.audit, it.id), ex = it.retenue === false;
    var bloc = function (k, titre, html, ouvert) { return '<details data-s="' + k + '"' + (ouvert || ouverts.indexOf(k) >= 0 ? ' open' : '') + '><summary>' + titre + '</summary>' + html + '</details>'; };
    var ids = parcours(), pos = ids.indexOf(id);
    d.innerHTML = '<div class="drawer-head"><div><span class="ref">' + esc(refLabel(it)) + (pos >= 0 ? ' · ' + (pos + 1) + ' sur ' + ids.length : '') + '</span><h2>' + esc(it.titre) + '</h2></div><button class="icon-btn" data-act="close-drawer" aria-label="Fermer la fiche">✕</button></div>' +
      '<div class="drawer-body form" data-item="' + esc(it.id) + '">' +
      (spec ? '' : '<div class="info"><b>Question à poser</b><p>' + esc(it.question) + '</p>' + (it.attendus ? '<b>Preuves à demander</b><p>' + esc(it.attendus) + '</p>' : '') + '</div>') +
      (it.reprisDe ? '<div class="info"><b>Niveau repris</b><p>' + it.reprisDe.map(function (x) { var y = item(x); return y ? '<button class="link mono" data-act="open-item" data-id="' + esc(x) + '">' + esc(refLabel(y)) + '</button>' : ''; }).join(' ') + '</p><p>Choisissez un niveau pour en faire une évaluation propre à ce référentiel.</p></div>' : '') +
      (it.horsProfil ? '<p class="muted small">Objectif réservé aux entités essentielles : changez le profil dans l\'onglet NIS 2 pour l\'inclure.</p>' : '') +
      '<h3>1. Où en est-on ?</h3><label>Niveau actuel<select data-ibind="niveau" data-num>' + levelOpts(it.niveau, true) + '</select></label>' +
      tarea('constat', 'Ce que vous avez constaté', 3, it.constat) +
      '<h3>2. Que faut-il faire ?</h3>' + tarea('action', 'Action à mener', 3, it.action) +
      '<div class="cols2">' + tinput('responsable', 'Responsable', it.responsable) + tinput('echeance', 'Échéance', it.echeance) +
      '<label>Statut<select data-ibind="statutAction">' + opts(STATUTS, it.statutAction) + '</select></label>' +
      '<label>Avancement<select data-ibind="avancement" data-num>' + opts(uniq([0, 25, 50, 75, 100].concat([+it.avancement || 0]).map(String)).sort(function (x, y) { return x - y; }).map(function (x) { return [x, x + ' %']; }).concat([]), String(+it.avancement || 0)) + '</select></label></div>' +
      '<h3>Résultat</h3><div id="calc-box" class="calc-box"></div>' +
      '<p class="muted small">Le reste est facultatif : ouvrez une rubrique pour aller plus loin.</p>' +
      bloc('app', 'Cette mesure s\'applique-t-elle ?', (it.obligatoire ? '<p class="muted small">Exigence des articles 4 à 10 de l\'ISO 27001 : elle ne peut pas être exclue.</p>' : '') +
        '<label>Mesure retenue<select data-retenue>' + opts(it.obligatoire ? ['Oui'] : [['Oui', 'Oui'], ['Allégée', 'En partie (allégée)'], ['Non', 'Non']], retenueLabel(it)) + '</select></label>' +
        (ex || it.allegee ? tarea('justification', 'Pourquoi ?', 2, it.justification) + NON_RETENU.map(function (k) { return tarea('nonRetenu.' + k[0], k[1], 2, nr[k[0]]); }).join('') : ''), ex || it.allegee) +
      bloc('cible', 'Objectif et gravité', '<div class="cols2"><label>Niveau visé<select data-ibind="cible" data-num>' + levelOpts(it.cible, true) + '</select></label><label>Gravité si la mesure manque<select data-ibind="gravite">' + opts(C.GRAVITES, it.gravite) + '</select></label></div>' +
        (spec ? '' : '<fieldset class="inline"><legend>Critères protégés</legend>' + [['D', 'Disponibilité'], ['I', 'Intégrité'], ['C', 'Confidentialité'], ['T', 'Traçabilité']].map(function (k) { return '<label class="check"><input type="checkbox" data-ibind-check="dict.' + k[0] + '"' + (it.dict && it.dict[k[0]] ? ' checked' : '') + '> ' + k[1] + '</label>'; }).join('') + '</fieldset>')) +
      bloc('analyse', 'Analyse détaillée', ANALYSE.filter(function (k) { return k[0] !== 'constat' && k[0] !== 'preuvesComplementaires' && (!spec || (k[0] !== 'pointsForts' && k[0] !== 'couverture' && k[0] !== 'analyseCobit')); }).map(function (k) { return tarea(k[0], k[1], k[2], it[k[0]]); }).join('') + '<label>Règle écrite<select data-ibind="regleEcrite">' + opts(REGLES, it.regleEcrite) + '</select></label>') +
      bloc('preuves', 'Preuves et vérification', '<label>Fiabilité de la preuve<select data-ibind="fiabilite">' + opts(FIABILITES, it.fiabilite) + '</select></label>' +
        '<fieldset class="inline"><legend>Comment avez-vous vérifié ?</legend>' + METHODES.map(function (m) { return '<label class="check"><input type="checkbox" data-ibind-list="methodes" value="' + esc(m) + '"' + (it.methodes.indexOf(m) >= 0 ? ' checked' : '') + '> ' + esc(m) + '</label>'; }).join('') + '</fieldset>' +
        '<fieldset class="inline"><legend>Preuves du registre</legend>' + (state.audit.preuves.length ? state.audit.preuves.map(function (p) { return '<label class="check"><input type="checkbox" data-ibind-list="preuves" value="' + esc(p.id) + '"' + (it.preuves.indexOf(p.id) >= 0 ? ' checked' : '') + '> ' + esc(p.id) + ' ' + esc(p.titre) + '</label>'; }).join('') : '<span class="muted">Aucune preuve au registre. <a href="#/preuves">Ajouter une preuve</a></span>') + '</fieldset>' +
        tarea('preuvesComplementaires', 'Preuves encore à demander', 2, it.preuvesComplementaires)) +
      bloc('suivi', 'Suivi de l\'action', '<label class="check"><input type="checkbox" data-ibind-check="actionRealisee"' + (it.actionRealisee ? ' checked' : '') + '> Action réalisée (le risque est recalculé)</label>' +
        '<div class="cols2"><label>Date de réalisation<input type="date" data-ibind="dateRealisation" value="' + esc(it.dateRealisation) + '"></label><label>Niveau atteint après action<select data-ibind="niveauApres" data-num>' + levelOpts(it.niveauApres, true) + '</select></label></div>' +
        tinput('justificatifRealisation', 'Justificatif', it.justificatifRealisation) + '<label>Chantier du plan d\'action<select data-ibind="chantier">' + opts(chantiers, it.chantier) + '</select></label>' + tarea('suivi', 'Suivi', 2, it.suivi)) +
      bloc('ref', 'Référence de la mesure', (spec ? tinput('titre', 'Mesure de sécurité standard', it.titre) + '<div class="cols2">' + tinput('domaine', 'Logiciel', it.domaine) + tinput('domaineSecurite', 'Domaine de sécurité', it.domaineSecurite) + '</div>' + tarea('question', 'Point de contrôle (question d\'audit)', 2, it.question)
        : '<p class="muted">' + esc(it.domaine) + (it.correspondance ? ' · ' + esc(it.correspondance) : '') + '</p>') + tarea('attendus', 'Preuves attendues', 2, it.attendus) + tinput('methodeVerif', 'Méthode de vérification', it.methodeVerif) +
        (spec ? tinput('sourceStandard', 'Source du standard', it.sourceStandard) + tinput('exigence', 'Exigence (règle écrite)', it.exigence) + tinput('mesuresAnssi', 'Mesures ANSSI liées', it.mesuresAnssi) : tinput('indicateur', 'Indicateur de vérification (cible)', it.indicateur) + tinput('correspondance', 'Correspondance', it.correspondance)), spec) +
      (rk.length ? bloc('risques', 'Risques traités par cette mesure (' + rk.length + ')', '<p>' + rk.map(function (r) { return '<button class="link" data-act="open-risk" data-id="' + esc(r.id) + '">' + esc(r.id + ' ' + r.titre) + '</button>'; }).join('<br>') + '</p>') : '') +
      (spec ? '<button class="btn ghost danger sm" data-act="del-spec" data-id="' + esc(it.id) + '">Supprimer ce contrôle spécifique</button>' : '') +
      '</div>' + (pos >= 0 && ids.length > 1 ? '<div class="drawer-foot"><button class="btn" data-act="item-nav" data-id="' + esc(ids[pos - 1] || '') + '"' + (pos ? '' : ' disabled') + '>Précédente</button><span class="muted small">Enregistrement automatique</span><button class="btn primary" data-act="item-nav" data-id="' + esc(ids[pos + 1] || '') + '"' + (pos < ids.length - 1 ? '' : ' disabled') + '>Mesure suivante</button></div>' : '');
    renderCalcBox(it); assisterTout(d);
    d.classList.add('open'); d.setAttribute('aria-hidden', 'false'); $('#scrim').classList.add('show');
    if (scroll) $('.drawer-body', d).scrollTop = scroll; else { var first = $('.drawer-body select,.drawer-body input,.drawer-body textarea', d); if (first) first.focus({ preventScroll: true }); }
  }
  function renderCalcBox(it) {
    var c = C.compute(it), el = $('#calc-box'); if (!el) return;
    if (!c.retenu) { el.innerHTML = '<div><span>Priorité</span><b>' + prioBadge(c.priorite) + '</b></div><div><span>Risque initial</span><b>' + riskBadge(c.risqueInitial) + '</b></div><div><span>Risque actuel</span><b>' + riskBadge(c.risqueActuel) + '</b></div><div><span>Prévisionnel</span><b>' + riskBadge(c.risqueApres) + '</b></div>'; return; }
    el.innerHTML = '<div><span>Niveau</span><b>' + stair(c.evalue ? it.niveau : null, it.cible, 'md') + '</b></div><div><span>Écart</span><b>' + fmt(c.ecart) + '</b></div><div><span>Criticité</span><b>' + fmt(c.criticite) + '</b></div>' +
      '<div><span>Priorité</span><b>' + prioBadge(c.priorite) + '</b></div><div><span>Délai</span><b>' + (c.delaiMois ? c.delaiMois + ' mois' : '—') + '</b></div>' +
      '<div><span>Risque initial</span><b>' + riskBadge(c.risqueInitial) + '</b></div><div><span>Risque actuel</span><b>' + riskBadge(c.risqueActuel) + '</b></div><div><span>Après le plan</span><b>' + riskBadge(c.risqueApres) + '</b></div>';
  }
  function closeDrawer() {
    var d = $('#drawer'); if (!d.classList.contains('open')) return;
    d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); $('#scrim').classList.remove('show');
    state.drawerId = null; state.riskId = null; render();
  }

  // ---------- Analyse de risques : ateliers EBIOS RM ----------
  var ATELIERS = ['Cadrage et socle', 'Sources de risque', 'Scénarios stratégiques', 'Scénarios opérationnels', 'Traitement'];
  var ZONE_CLS = { 'Danger': 'b-r-critique', 'Contrôle': 'b-r-eleve', 'Veille': 'b-r-faible', 'Hors périmètre': 'b-muted' };
  var PERT_CLS = { 'Élevée': 'b-r-critique', 'Moyenne': 'b-r-eleve', 'Faible': 'b-r-faible' };
  function methodeBar(a) {
    return '<div class="scope-bar"><div class="seg" role="group" aria-label="Méthode d\'analyse">' + [['iso27005', 'ISO 27005'], ['ebios', 'EBIOS RM']].map(function (x) {
      return '<button data-act="methode" data-m="' + x[0] + '" aria-pressed="' + (a.meta.methodeRisque === x[0]) + '">' + x[1] + '</button>';
    }).join('') + '</div><span class="muted small">' + (EB.actif(a) ? 'Méthode de l\'ANSSI en cinq ateliers, centrée sur les attaques intentionnelles. Le registre des risques est commun aux deux méthodes.' : 'Démarche rapide par scénarios. Vous pouvez changer de méthode sans rien perdre.') + '</span></div>';
  }
  function ebTable(a, l, cols, label) {
    var list = a.ebios[l];
    return '<div class="table-wrap"><table class="table eb"><thead><tr><th>N°</th>' + cols.map(function (c) { return '<th>' + esc(c[1]) + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' + (list.length ? list.map(function (x, i) {
      return '<tr><td class="ref">' + esc(x.id) + '</td>' + cols.map(function (c) {
        var p = 'ebios.' + l + '.' + i + '.' + c[0], v = x[c[0]], al = ' aria-label="' + esc(c[1] + ' ' + x.id) + '"';
        if (typeof c[2] === 'function') return '<td>' + c[2](x) + '</td>';
        if (Array.isArray(c[2])) return '<td><select data-bind="' + p + '"' + (c[3] ? ' data-num' : '') + ' data-rerender' + al + '>' + opts([['', '—']].concat(c[2]), v === null || v === undefined ? '' : String(v)) + '</select></td>';
        if (c[2] === 'check') return '<td><input type="checkbox" data-bind-check="' + p + '" data-rerender' + al + (v ? ' checked' : '') + '></td>';
        return '<td><textarea class="full" rows="2" data-bind="' + p + '"' + al + '>' + esc(v) + '</textarea></td>';
      }).join('') + '<td><button class="icon-btn" data-act="eb-del" data-l="' + l + '" data-id="' + esc(x.id) + '" aria-label="Supprimer ' + esc(x.id) + '">✕</button></td></tr>';
    }).join('') : '<tr><td colspan="' + (cols.length + 2) + '" class="muted">Aucun élément.</td></tr>') + '</tbody></table></div><p><button class="btn sm" data-act="eb-add" data-l="' + l + '">' + esc(label) + '</button></p>';
  }
  function n14(t) { return [1, 2, 3, 4].map(function (n) { return [String(n), n + (t ? ' : ' + t[n - 1] : '')]; }); }
  function viewEbios() {
    var a = state.audit, e = a.ebios, at = state.atelier || 1, done = EB.avancement(a), body = '';
    var vms = e.valeurs.map(function (v) { return [v.id, v.id + ' ' + (v.nom || 'sans nom')]; });
    var nom = function (l, id, k) { var x = EB.find(a, l, id); return x ? x[k] || id : ''; };
    var plus = [['1', '1 : faible'], ['2', '2 : moyenne'], ['3', '3 : forte']];
    if (at === 1) {
      var s = C.summary(a), socle = C.SOURCES.filter(function (k) { return s.parSource[k]; });
      body = '<section class="grid2"><div class="card form"><h2>Cadre de l\'étude</h2>' + [['objet', 'Objet et périmètre de l\'étude'], ['participants', 'Participants aux ateliers'], ['periode', 'Période et date de révision'], ['hypotheses', 'Hypothèses et limites']].map(function (k) { return tarea('ebios.cadre.' + k[0], k[1], 2, e.cadre[k[0]], 'data-bind'); }).join('') + '</div>' +
        '<div class="card"><h2>Socle de sécurité</h2><p>Le socle vient directement de l\'audit : référentiels suivis, niveau atteint et écarts.</p><table class="table"><thead><tr><th>Référentiel</th><th>Points</th><th>À la cible</th><th>Écarts</th></tr></thead><tbody>' + socle.map(function (k) {
          var x = s.parSource[k]; return '<tr class="clickable" data-act="eb-socle" data-src="' + k + '" tabindex="0"><td>' + esc(SRC_TITLE[k]) + '</td><td>' + x.retenus + '</td><td>' + x.OK + '</td><td>' + (x.P1 + x.P2 + x.P3) + '</td></tr>';
        }).join('') + '</tbody></table><p class="muted small">Les risques accidentels et les attaques courantes sont d\'abord traités par ce socle.</p></div></section>' +
        '<div class="card"><h2>Valeurs métier</h2><p class="muted">Ce que l\'organisation doit protéger : activités et informations.</p>' + ebTable(a, 'valeurs', [['nom', 'Valeur métier'], ['nature', 'Nature', [['Processus', 'Processus'], ['Information', 'Information']]], ['responsable', 'Responsable']], 'Ajouter une valeur métier') + '</div>' +
        '<div class="card"><h2>Biens supports</h2><p class="muted">Ce sur quoi elles reposent : matériels, logiciels, personnes, locaux.</p>' + ebTable(a, 'biens', [['nom', 'Bien support'], ['valeur', 'Valeur métier', vms], ['responsable', 'Responsable']], 'Ajouter un bien support') + '</div>' +
        '<div class="card"><h2>Événements redoutés</h2>' + ebTable(a, 'evenements', [['titre', 'Événement redouté'], ['valeur', 'Valeur métier', vms], ['impacts', 'Impacts'], ['gravite', 'Gravité', n14(['Mineure', 'Significative', 'Grave', 'Critique']), 1]], 'Ajouter un événement redouté') + '</div>';
    } else if (at === 2) {
      body = '<div class="card"><h2>Couples source de risque et objectif visé</h2><p class="muted">Qui pourrait nous attaquer, et pour obtenir quoi ? Retenez les plus pertinents, en général de 3 à 6.</p>' +
        ebTable(a, 'couples', [['source', 'Source de risque'], ['objectif', 'Objectif visé'], ['motivation', 'Motivation', plus, 1], ['ressources', 'Ressources', plus, 1], ['activite', 'Activité', plus, 1], ['pertinence', 'Pertinence', function (x) { var p = EB.pertinence(x); return badge(p, PERT_CLS[p]); }], ['retenu', 'Retenu', 'check']], 'Ajouter un couple') + '</div>';
    } else if (at === 3) {
      body = '<div class="card"><h2>Écosystème</h2><p class="muted">Niveau de menace = (dépendance × pénétration) ÷ (maturité cyber × confiance). Une partie prenante en zone de danger est critique.</p>' +
        ebTable(a, 'parties', [['nom', 'Partie prenante'], ['categorie', 'Catégorie', [['Client', 'Client'], ['Partenaire', 'Partenaire'], ['Prestataire', 'Prestataire'], ['Interne', 'Interne']]], ['dependance', 'Dépendance', n14(), 1], ['penetration', 'Pénétration', n14(), 1], ['maturite', 'Maturité', n14(), 1], ['confiance', 'Confiance', n14(), 1],
          ['menace', 'Menace', function (x) { var m = EB.menace(x), z = EB.zone(x); return m === null ? badge('') : '<b>' + fmt(m, 2) + '</b> ' + badge(z, ZONE_CLS[z]); }], ['mesures', 'Mesures sur l\'écosystème']], 'Ajouter une partie prenante') + '</div>' + ebScen(a, false);
    } else if (at === 4) body = ebScen(a, true);
    var bar = '<nav class="ateliers" aria-label="Ateliers">' + ATELIERS.map(function (t, i) {
      return '<button data-act="atelier" data-n="' + (i + 1) + '"' + (at === i + 1 ? ' class="active" aria-current="step"' : '') + '><b>' + (i + 1) + '</b><span>' + t + '<small>' + (done[i] ? 'complet' : 'à compléter') + '</small></span></button>';
    }).join('') + '</nav>' + (EB.vide(a) ? '<div class="card note"><p><b>Par où commencer ?</b> Partez d\'un contenu type pour une TPE ou une PME, relié aux scénarios types, puis adaptez-le.</p><p><button class="btn primary" data-act="eb-depart">Remplir avec un contenu type</button></p></div>'
      : a.meta.demo ? '<p class="note card">Contenu type ajouté par l\'outil pour la démonstration : il ne vient pas du travail d\'origine sur Global Green.</p>' : '');
    return { bar: bar, body: body, nom: nom };
  }
  function ebScen(a, op) {
    var l = EB.intentionnels(a), nm = function (li, id, k) { var x = EB.find(a, li, id); return x ? x[k] || id : id; };
    var sans = a.ebios.couples.filter(function (c) { return c.retenu && !l.some(function (r) { return r.sr === c.id; }); });
    return '<div class="card"><div class="card-head"><h2>' + (op ? 'Scénarios opérationnels' : 'Scénarios stratégiques') + '</h2><button class="more" data-act="eb-scen">Ajouter un scénario</button></div>' +
      '<p class="muted">' + (op ? 'Le mode opératoire de l\'attaquant, étape par étape, et sa vraisemblance.' : 'Le chemin d\'attaque, du point de vue de l\'attaquant, jusqu\'à l\'événement redouté.') + ' Ouvrez une ligne pour la compléter.</p>' +
      (!op && sans.length ? '<p class="note card">Couples retenus sans scénario : ' + esc(sans.map(function (c) { return c.id + ' ' + c.source; }).join(', ')) + '.</p>' : '') +
      '<div class="table-wrap"><table class="table"><thead><tr><th>N°</th><th>Scénario</th>' + (op ? EB.PHASES.map(function (p) { return '<th title="' + esc(p[2]) + '">' + p[1] + '</th>'; }).join('') + '<th>Vraisemblance</th>' : '<th>Source et objectif</th><th>Chemin d\'attaque</th><th>Événements redoutés</th><th>Gravité</th>') + '</tr></thead><tbody>' + (l.length ? l.map(function (r) {
        var k = ISO.computeRisk(a, r), c = EB.find(a, 'couples', r.sr);
        return '<tr class="clickable" data-act="open-risk" data-id="' + esc(r.id) + '" tabindex="0"><td class="ref">' + esc(r.id) + '</td><td><b>' + esc(r.titre || 'Sans titre') + '</b></td>' + (op ? EB.PHASES.map(function (p) { return '<td><small>' + (r.mode[p[0]] ? esc(r.mode[p[0]]) : '<span class="muted">à décrire</span>') + '</small></td>'; }).join('') + '<td>' + (k.vraisemblance ? '<b>V' + k.vraisemblance + '</b> <small class="muted">' + esc(VRAIS_EB[k.vraisemblance - 1]) + '</small>' : '—') + '</td>'
          : '<td><small>' + esc(c ? c.source + ' : ' + c.objectif : '—') + '</small></td><td><small>' + esc(r.chemin || 'à décrire') + (r.pp.length ? '<br><span class="muted">via ' + esc(r.pp.map(function (x) { return nm('parties', x, 'nom'); }).join(', ')) + '</span>' : '') + '</small></td><td><small>' + (r.er.length ? esc(r.er.map(function (x) { return nm('evenements', x, 'titre'); }).join(' ; ')) : '<span class="muted">à choisir</span>') + '</small></td><td>' + (k.gravite ? '<b>G' + k.gravite + '</b>' : '—') + '</td>') + '</tr>';
      }).join('') : '<tr><td colspan="8" class="muted">Aucun scénario relié à une source de risque.</td></tr>') + '</tbody></table></div></div>';
  }
  var VRAIS_EB = ['peu vraisemblable', 'vraisemblable', 'très vraisemblable', 'quasi certain'];
  function ebFields(a, r, p) {
    if (!EB.actif(a)) return '';
    var box = function (l, k, key, leg) { return '<fieldset><legend>' + leg + '</legend>' + (a.ebios[l].length ? a.ebios[l].map(function (x) { return '<label class="check"><input type="checkbox" data-eblink="' + k + '" value="' + esc(x.id) + '"' + (r[k].indexOf(x.id) >= 0 ? ' checked' : '') + '> ' + esc(x.id + ' ' + x[key]) + '</label>'; }).join('') : '<span class="muted">Aucun élément dans l\'atelier.</span>') + '</fieldset>'; };
    return '<h3>EBIOS RM : ateliers 3 et 4</h3><label>Source de risque et objectif visé<select data-bind="' + p + 'sr">' + opts([['', '— aucun : risque accidentel']].concat(a.ebios.couples.map(function (c) { return [c.id, c.id + ' ' + c.source + ' : ' + c.objectif]; })), r.sr) + '</select></label>' +
      box('evenements', 'er', 'titre', 'Événements redoutés') + box('parties', 'pp', 'nom', 'Parties prenantes sur le chemin') + tarea(p + 'chemin', 'Chemin d\'attaque', 2, r.chemin, 'data-bind') +
      EB.PHASES.map(function (x) { return tarea(p + 'mode.' + x[0], x[1] + ' (' + x[2] + ')', 2, r.mode[x[0]], 'data-bind'); }).join('');
  }

  // ---------- Vue : analyse de risques (ISO 27005) ----------
  var GRAV_N = [['1', '1 : Faible'], ['2', '2 : Moyen'], ['3', '3 : Élevé'], ['4', '4 : Critique']];
  var VRAIS_N = [['1', '1 : Peu probable'], ['2', '2 : Possible'], ['3', '3 : Probable'], ['4', '4 : Très probable']];
  var DECISION_CLS = { 'Acceptable': 'b-s-realise', 'Accepté': 'b-s-realise', 'Évité': 'b-s-realise', 'En traitement': 'b-s-en-cours', 'À traiter': 'b-warn', 'Acceptation requise': 'b-warn', 'Non coté': 'b-muted' };
  function risk(id) { return state.audit.risques.filter(function (r) { return r.id === id; })[0]; }
  function decisionBadge(d) { return badge(d, DECISION_CLS[d]); }
  function riskHeat(rows, gk, vk, caption) {
    var carte = gk === 'gravite' ? 'actuel' : 'residuel';
    var h = '<table class="heat heat-r" data-carte="' + carte + '"><caption>' + esc(caption) + '</caption><thead><tr><th></th>' + [1, 2, 3, 4].map(function (v) { return '<th>V' + v + '</th>'; }).join('') + '</tr></thead><tbody>';
    [4, 3, 2, 1].forEach(function (g) {
      h += '<tr><th>' + esc(C.GRAVITES[4 - g]) + '</th>';
      [1, 2, 3, 4].forEach(function (v) {
        var l = rows.filter(function (x) { return x.k[gk] === g && x.k[vk] === v; });
        h += '<td class="h-' + slug(C.niveauRisque(g * v)) + '" data-g="' + g + '" data-v="' + v + '">' + l.map(function (x) { return '<button class="rk' + (x.r[vk] !== null && x.r[vk] !== undefined && x.r[vk] !== '' ? ' fixe' : '') + '" data-act="open-risk" data-id="' + esc(x.r.id) + '" title="' + esc(x.r.id + ' ' + x.r.titre) + '" aria-label="' + esc(x.r.id + ' ' + x.r.titre + ', gravité ' + g + ', vraisemblance ' + v + '. Flèches : déplacer. Entrée : ouvrir.') + '">' + esc(x.r.id.replace(/^R-0?/, '')) + '</button>'; }).join('') + '</td>';
      });
      h += '</tr>';
    });
    return h + '</tbody></table>';
  }
  // Cartes des risques : déplacer un numéro recote le risque (souris, doigt, stylet ou clavier).
  function placerRisque(id, carte, g, v) {
    var r = risk(id), cles = ['gravite', 'vraisemblance', 'graviteResiduelle', 'vraisemblanceResiduelle', 'option'], av = {}; if (!r) return;
    cles.forEach(function (k) { av[k] = r[k]; });
    var o = ISO.placer(state.audit, r, carte, g, v);
    if (!o.ok) { if (o.message) toast(o.message, 'err'); render(); return; }
    state.riskUndo = { audit: state.audit.id, id: id, av: av, texte: id + ' : risque ' + (carte === 'actuel' ? 'actuel' : 'résiduel') + ' passé en gravité ' + g + ', vraisemblance ' + v + '.' + (o.message ? ' ' + o.message : '') };
    markDirty(); render();
  }
  function riskAide(a) {
    var u = state.riskUndo; if (u && (u.audit !== a.id || !risk(u.id))) u = state.riskUndo = null;
    return '<div class="card risk-aide no-print"><p>' + (u ? '<b>' + esc(u.texte) + '</b> <button class="btn sm" data-act="risk-undo">Annuler</button>' : '<b>Faites glisser un numéro</b> d\'une case à l\'autre pour changer sa cotation. Cliquez dessus pour ouvrir sa fiche. Au clavier : flèches.') + '</p>' +
      '<p class="muted small"><span class="rk fixe ex">3</span> Vraisemblance fixée à la main. Les autres viennent du niveau des mesures.</p></div>';
  }
  var pion = null, pionClic = 0;
  document.addEventListener('pointerdown', function (e) {
    pionClic = 0;
    var b = e.target.closest && e.target.closest('.heat-r .rk'); if (!b || e.button) return;
    pion = { b: b, id: b.dataset.id, t: b.closest('table'), x: e.clientX, y: e.clientY, p: e.pointerId, on: false };
  });
  document.addEventListener('pointermove', function (e) {
    if (!pion || e.pointerId !== pion.p) return;
    var dx = e.clientX - pion.x, dy = e.clientY - pion.y;
    if (!pion.on) {
      if (Math.abs(dx) + Math.abs(dy) < 6) return;
      pion.on = true; pion.b.classList.add('drag'); pion.t.classList.add('cible');
      if (pion.t.dataset.carte === 'residuel') { var k = ISO.computeRisk(state.audit, risk(pion.id)); $$('td', pion.t).forEach(function (c) { c.classList.toggle('non', +c.dataset.g > k.gravite || +c.dataset.v > k.vraisemblance); }); }
    }
    e.preventDefault(); pion.b.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    var c = (document.elementsFromPoint(e.clientX, e.clientY).filter(function (x) { return x.tagName === 'TD' && pion.t.contains(x); }) || [])[0];
    if (c !== pion.c) { if (pion.c) pion.c.classList.remove('sur'); if (c) c.classList.add('sur'); pion.c = c; }
  });
  function lacherPion(ok) {
    var p = pion; pion = null; if (!p || !p.on) return; pionClic = Date.now();
    if (ok && p.c) placerRisque(p.id, p.t.dataset.carte, +p.c.dataset.g, +p.c.dataset.v); else render();
  }
  document.addEventListener('pointerup', function () { lacherPion(true); });
  document.addEventListener('pointercancel', function () { lacherPion(false); });
  document.addEventListener('click', function (e) { if (Date.now() - pionClic < 250) { pionClic = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && pion && pion.on) { lacherPion(false); return; }
    var b = e.target, d = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (!d || !b.matches || !b.matches('.heat-r .rk')) return;
    e.preventDefault(); var c = b.closest('td'), t = b.closest('table').dataset.carte, id = b.dataset.id, g = +c.dataset.g + d[0], v = +c.dataset.v + d[1];
    if (g < 1 || g > 4 || v < 1 || v > 4) return;
    placerRisque(id, t, g, v); var n = $$('.heat-r[data-carte=' + t + '] .rk').filter(function (x) { return x.dataset.id === id; })[0]; if (n) n.focus({ preventScroll: true });
  });
  function viewRisques() {
    var a = state.audit, s = ISO.riskSummary(a), eb = EB.actif(a) ? viewEbios() : null;
    var html = head('Analyse de risques', eb ? 'Étude en cinq ateliers, d\'après la méthode EBIOS Risk Manager.' : 'Démarche ISO 27005:2022 : identifier, coter, évaluer, traiter puis faire accepter le risque résiduel.',
      '<button class="btn primary" data-act="add-scenarios">Ajouter des scénarios types</button><button class="btn" data-act="add-risk">Nouveau risque</button>') + methodeBar(a) + (eb ? eb.bar : '');
    if (eb && (state.atelier || 1) < 5) { main.innerHTML = html + eb.body; return; }
    var criteres = '<div class="card form"><h2>Critères</h2><div class="cols2"><label>Risque acceptable sans traitement<select data-bind="meta.seuilRisque" data-num data-rerender>' + opts(ISO.SEUILS.map(function (x) { return [String(x[0]), x[1]]; }), String(s.seuil)) + '</select></label>' +
      '<div class="info"><b>Cotation</b><p>Score = gravité × vraisemblance, de 1 à 16. La vraisemblance est déduite du niveau de maturité des mesures liées ; vous pouvez la fixer vous-même.</p>' + (eb ? '<p>Les risques accidentels, sans source de risque, restent au registre à côté des scénarios d\'attaque.</p>' : '') + '</div></div></div>';
    if (!a.risques.length) {
      main.innerHTML = html + '<div class="card empty"><h2>Aucun risque enregistré</h2><p>Partez des <b>scénarios types</b> (rançongiciel, fraude au virement, vol d\'ordinateur…), déjà reliés aux mesures de l\'audit, puis adaptez-les.</p></div>' + criteres;
      return;
    }
    var rows = s.rows.slice().sort(function (x, y) { return (y.k.score || 0) - (x.k.score || 0) || x.r.id.localeCompare(y.r.id); });
    var t = function (cls, ic, v, l, sub) { return '<div class="tile ' + cls + '"><div class="tile-row"><span class="tile-ico">' + icon(ic) + '</span><div><span class="t-value">' + v + '</span><span class="t-label">' + l + '</span></div></div><span class="t-sub">' + sub + '</span></div>'; };
    main.innerHTML = html + (a.meta.demo ? '<p class="note card">Ces scénarios types sont ajoutés par l\'outil pour la démonstration : ils ne figurent pas dans la matrice Global Green d\'origine. Leur vraisemblance vient des niveaux constatés dans l\'audit.</p>' : '') +
      '<section class="tiles">' + t('blue', 'target', s.total, 'Risques identifiés', s.cotes + ' cotés') +
      t('red', 'alert', s.auDessus, 'Au-dessus du seuil', 'seuil : score de ' + s.seuil) +
      t('orange', 'flag', s.sansOption, 'Sans décision', s.traites + ' avec une option de traitement') +
      t('navy', 'shieldcheck', s.aAccepter, 'Acceptations à signer', 'risque résiduel au-dessus du seuil') + '</section>' +
      '<section class="grid2"><div class="card"><h2>Risque actuel</h2>' + riskHeat(rows, 'gravite', 'vraisemblance', 'Numéros des risques, avant traitement') + '</div>' +
      '<div class="card"><h2>Risque résiduel</h2>' + riskHeat(rows, 'graviteResiduelle', 'vraisemblanceResiduelle', 'Une fois le traitement achevé') + '</div></section>' + riskAide(a) +
      '<div class="card table-wrap"><h2>Registre des risques</h2><table class="table"><thead><tr><th>N°</th><th>Scénario</th><th class="hide-m">Propriétaire</th><th>Actuel</th><th class="hide-m">Traitement</th><th>Résiduel</th><th>Décision</th></tr></thead><tbody>' +
      rows.map(function (x) {
        return '<tr class="clickable" data-act="open-risk" data-id="' + esc(x.r.id) + '" tabindex="0"><td class="ref">' + esc(x.r.id) + '</td><td><b>' + esc(x.r.titre || 'Sans titre') + '</b><small class="muted block">' + x.k.mesures + ' mesures liées' + (x.k.maturite === null ? '' : ', maturité moyenne ' + fmt(x.k.maturite)) + '</small></td>' +
          '<td class="hide-m">' + esc(x.r.proprietaire || '—') + '</td><td>' + riskBadge(x.k.score) + '</td><td class="hide-m">' + esc(x.r.option || '—') + '</td><td>' + riskBadge(x.k.residuel) + '</td><td>' + decisionBadge(x.k.decision) + '</td></tr>';
      }).join('') + '</tbody></table></div>' + criteres;
  }
  function openRisk(id) {
    var r = risk(id); if (!r) return;
    var a = state.audit, i = a.risques.indexOf(r), p = 'risques.' + i + '.', d = $('#drawer');
    var ta = function (k, l, n) { return tarea(p + k, l, n || 2, r[k], 'data-bind'); };
    var ti = function (k, l, type) { return '<label>' + esc(l) + '<input' + (type ? ' type="' + type + '"' : '') + ' data-bind="' + p + k + '" value="' + esc(r[k]) + '"></label>'; };
    var sel = function (k, l, list, empty) { return '<label>' + esc(l) + '<select data-bind="' + p + k + '" data-num>' + opts([['', empty]].concat(list), r[k] === null || r[k] === undefined ? '' : String(r[k])) + '</select></label>'; };
    state.riskId = id; state.drawerId = null;
    d.innerHTML = '<div class="drawer-head"><div><span class="ref">' + esc(r.id) + '</span><h2>' + esc(r.titre || 'Nouveau risque') + '</h2></div><button class="icon-btn" data-act="close-drawer" aria-label="Fermer la fiche">✕</button></div>' +
      '<div class="drawer-body form"><div id="risk-box" class="calc-box"></div>' +
      '<h3>Identification</h3>' + ta('titre', 'Scénario de risque', 2) + ta('actifs', 'Informations et biens concernés') + ta('source', 'Source du risque') +
      ta('vulnerabilites', 'Vulnérabilités') + ta('consequences', 'Conséquences') + ti('proprietaire', 'Propriétaire du risque') + ebFields(a, r, p) +
      '<fieldset class="inline"><legend>Critères touchés (DICT)</legend>' + ['D', 'I', 'C', 'T'].map(function (k) { return '<label class="check"><input type="checkbox" data-bind-check="' + p + 'dict.' + k + '"' + (r.dict[k] ? ' checked' : '') + '> ' + k + '</label>'; }).join('') + '</fieldset>' +
      '<h3>Analyse</h3><div class="cols2">' + sel('gravite', 'Gravité', GRAV_N, EB.actif(a) ? 'Automatique (événements redoutés)' : '— à coter') + sel('vraisemblance', 'Vraisemblance', VRAIS_N, 'Automatique (mesures liées)') + '</div>' +
      '<h3>Traitement</h3><label>Option de traitement<select data-bind="' + p + 'option">' + opts([['', '— à décider'], ['Réduire', 'Réduire : renforcer les mesures liées'], ['Partager', 'Partager : assurance, contrat'], ['Éviter', 'Éviter : arrêter l\'activité à risque'], ['Conserver', 'Conserver : accepter en connaissance de cause']], r.option) + '</select></label>' +
      ta('justification', 'Justification et précisions') +
      '<fieldset><legend>Mesures liées</legend>' + C.SOURCES.map(function (src) {
        var l = a.items.filter(function (it) { return it.src === src && src !== 'NIS2' && ISO.isOn(a, it) && !it.obligatoire; }); if (!l.length) return '';
        var n = l.filter(function (it) { return r.mesures.indexOf(it.id) >= 0; }).length;
        return '<details class="rlinks"' + (n && ISO.OPT.indexOf(src) < 0 ? ' open' : '') + '><summary>' + esc(SRC_TITLE[src]) + ' (' + n + ')</summary>' + l.slice().sort(function (x, y) { return (r.mesures.indexOf(y.id) >= 0) - (r.mesures.indexOf(x.id) >= 0); }).map(function (it) {
          return '<label class="check"><input type="checkbox" data-rlink value="' + esc(it.id) + '"' + (r.mesures.indexOf(it.id) >= 0 ? ' checked' : '') + '><span><span class="mono">' + esc(refLabel(it)) + '</span> ' + esc(it.titre) + (C.isLevel(it.niveau) ? ' <small class="muted">niveau ' + it.niveau + '</small>' : '') + '</span></label>';
        }).join('') + '</details>';
      }).join('') + '</fieldset>' +
      '<h3>Risque résiduel et acceptation</h3><div class="cols2">' + sel('graviteResiduelle', 'Gravité résiduelle', GRAV_N, 'Inchangée') + sel('vraisemblanceResiduelle', 'Vraisemblance résiduelle', VRAIS_N, 'Automatique (cibles des mesures)') +
      ti('acceptePar', 'Accepté par') + ti('accepteLe', 'Accepté le', 'date') + ti('revue', 'Prochaine revue', 'date') + '</div>' +
      '<button class="btn ghost danger sm" data-act="del-risk">Supprimer ce risque</button></div>';
    renderRiskBox(); assisterTout(d);
    d.classList.add('open'); d.setAttribute('aria-hidden', 'false'); $('#scrim').classList.add('show');
    var first = $('.drawer-body select,.drawer-body textarea', d); if (first && !r.titre) first.focus(); else $('.icon-btn', d).focus();
  }
  function renderRiskBox() {
    var r = risk(state.riskId), el = $('#risk-box'); if (!r || !el) return;
    var k = ISO.computeRisk(state.audit, r);
    el.innerHTML = (EB.actif(state.audit) ? '<div><span>Gravité</span><b>' + fmt(k.gravite) + '</b></div>' : '') + '<div><span>Vraisemblance</span><b>' + fmt(k.vraisemblance) + (k.auto && k.vraisemblance !== null ? ' <small>auto</small>' : '') + '</b></div><div><span>Maturité liée</span><b>' + fmt(k.maturite) + '</b></div>' +
      '<div><span>Risque actuel</span><b>' + riskBadge(k.score) + '</b></div><div><span>Résiduel</span><b>' + riskBadge(k.residuel) + '</b></div><div><span>Décision</span><b>' + decisionBadge(k.decision) + '</b></div>';
  }

  // ---------- Vue : ISO 27001 ----------
  var ISO_TABS = [['clauses', 'Exigences 4 à 10'], ['A.5', 'Organisation'], ['A.6', 'Personnes'], ['A.7', 'Physique'], ['A.8', 'Technologie']];
  var SOA_CLS = { 'En place': 'b-s-realise', 'Partielle': 'b-s-en-cours', 'Non mise en œuvre': 'b-warn', 'Non évaluée': 'b-muted', 'Exclue': 'b-non-retenue' };
  function viewIso() {
    var a = state.audit;
    if (!ISO.isoActive(a)) {
      main.innerHTML = head('ISO 27001', 'Exigences du système de management et déclaration d\'applicabilité, d\'après l\'ISO/IEC 27001:2022.') +
        '<div class="card empty"><h2>Référentiel non activé</h2><p>L\'ISO 27001 ajoute <b>25 exigences</b> (articles 4 à 10) et les <b>93 mesures</b> de l\'annexe A. Si vous avez déjà évalué des mesures ANSSI ou CIS, leurs niveaux sont repris comme point de départ.</p>' +
        '<p><button class="btn primary" data-act="iso-on">Activer l\'ISO 27001</button></p></div>';
      return;
    }
    var s = ISO.soa(a), iso = C.summary(ISO.scoped(a, 'iso')), tab = state.isoTab;
    var pct = function (n, d) { return d ? Math.round(100 * n / d) : 0; };
    var t = function (cls, ic, v, l, p, sub) { return '<div class="tile ' + cls + '"><div class="tile-row"><span class="tile-ico">' + icon(ic) + '</span><div><span class="t-value">' + v + '</span><span class="t-label">' + l + '</span></div></div>' + (p === null ? '' : '<div class="tbar"><i style="width:' + p + '%"></i></div>') + '<span class="t-sub">' + sub + '</span></div>'; };
    var list = a.items.filter(function (it) { return it.src === 'ISO' && (tab === 'clauses' ? it.obligatoire : !it.obligatoire && it.ref.indexOf(tab + '.') === 0); });
    var table = '<table class="table soa"><thead><tr><th>Réf.</th><th>' + (tab === 'clauses' ? 'Exigence' : 'Mesure') + '</th>' + (tab === 'clauses' ? '' : '<th>Applicable</th><th>Justification</th>') + '<th>Niveau et cible</th><th>Mise en œuvre</th></tr></thead><tbody>' + list.map(function (it) {
      var c = C.compute(it), ex = it.retenue === false, auto = !ex && !it.motifInclusion ? ISO.motif(a, it) : '', need = !it.obligatoire && !ISO.motif(a, it).trim();
      return '<tr data-item="' + esc(it.id) + '"' + (ex ? ' class="excluded"' : '') + '><td class="ref">' + esc(it.ref) + '</td><td><button class="link soa-t" data-act="open-item" data-id="' + esc(it.id) + '">' + esc(it.titre) + '</button><small class="muted block">' + esc(it.correspondance) + '</small></td>' +
        (it.obligatoire ? '' : '<td><select data-soa aria-label="Applicable">' + opts(['Oui', 'Non'], ex ? 'Non' : 'Oui') + '</select></td><td><textarea class="full' + (need ? ' need' : '') + '" rows="2" aria-label="Justification" data-ibind="' + (ex ? 'justification' : 'motifInclusion') + '" placeholder="' + esc((auto && 'Automatique : ' + auto) || (ex ? 'Pourquoi cette mesure est-elle exclue ?' : 'Risque traité, loi, contrat…')) + '">' + esc(ex ? it.justification : it.motifInclusion) + '</textarea></td>') +
        '<td><span class="lvl-cell">' + stair(c.evalue ? it.niveau : null, it.cible) + (c.evalue ? '<b>' + it.niveau + '</b>' : '') + '<small>cible ' + esc(it.cible) + '</small></span></td><td>' + badge(ISO.status(it), SOA_CLS[ISO.status(it)]) + (it.reprisDe ? '<small class="muted block">niveau repris</small>' : '') + '</td></tr>';
    }).join('') + '</tbody></table>';
    main.innerHTML = head('ISO 27001', 'Exigences du système de management et déclaration d\'applicabilité, d\'après l\'ISO/IEC 27001:2022.', '<button class="btn primary" data-act="iso-inherit">Reprendre les niveaux ANSSI et CIS</button>') +
      '<section class="tiles">' + t('blue', 'clipcheck', s.clausesOk + '<small> / ' + s.clauses + '</small>', 'Exigences à la cible', pct(s.clausesOk, s.clauses), s.clausesEval + ' évaluées') +
      t('navy', 'grid', s.applicables + '<small> / ' + s.mesures + '</small>', 'Mesures applicables', pct(s.applicables, s.mesures), s.exclues + ' exclues') +
      t('orange', 'shieldcheck', s.enPlace + '<small> / ' + s.applicables + '</small>', 'Mesures en place', pct(s.enPlace, s.applicables), s.partielles + ' partielles · ' + s.nonEvaluees + ' non évaluées') +
      t('red', 'alert', s.sansJustification, 'Justifications manquantes', pct(s.sansJustification, s.mesures), 'à compléter dans la déclaration') + '</section>' +
      '<div class="card"><h2>Maturité par thème</h2><ul class="domains">' + iso.parDomaine.map(function (d) {
        return '<li data-act="filter-dom" data-src="ISO" data-dom="' + esc(d.domaine) + '" tabindex="0"><span class="d-name">' + esc(d.domaine) + ' <span class="d-src">' + d.evalues + ' sur ' + d.retenus + ' évaluées</span></span>' + stair(d.niveau, d.cible, 'md') + '<span class="d-val"><b>' + fmt(d.niveau, 2) + '</b> cible ' + fmt(d.cible, 1) + '</span></li>';
      }).join('') + '</ul></div>' +
      '<div class="tabs">' + ISO_TABS.map(function (x) { return '<button class="tab' + (x[0] === tab ? ' active' : '') + '" data-act="iso-tab" data-t="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="card table-wrap"><h2>' + (tab === 'clauses' ? 'Exigences du système de management' : 'Déclaration d\'applicabilité') + '</h2>' + table + '</div>' +
      '<p class="muted small">Cet outil prépare une démarche ISO 27001 : il ne délivre pas de certification. Les intitulés sont reformulés ; la norme fait foi.</p>';
  }
  // ---------- Vue : NIS 2 ----------
  function viewNis2() {
    var a = state.audit, on = ISO.active(a, 'NIS2'), n = a.meta.nis2 = a.meta.nis2 || {}, o = ISO.orientation(n);
    var sel = function (k, l, list) { return '<label>' + esc(l) + '<select data-bind="meta.nis2.' + k + '" data-rerender>' + opts(list, n[k] || '') + '</select></label>'; };
    var html = head('NIS 2', 'Se situer par rapport à la directive (UE) 2022/2555 et préparer les objectifs de sécurité de l\'ANSSI.',
      on ? '<button class="btn primary" data-act="nis2-inherit">Reprendre les niveaux liés</button>' : '');
    var orient = '<section class="grid2"><div class="card form"><h2>Mon organisation est-elle concernée ?</h2>' + sel('secteur', 'Secteur d\'activité', ISO.SECTEURS) + sel('taille', 'Taille de l\'entreprise', ISO.TAILLES) +
      (o ? '<div class="info" role="status"><b>Première orientation</b><p><strong>' + esc(o.titre) + '.</strong> ' + esc(o.texte) + '</p></div>' : '') +
      sel('type', 'Profil retenu pour l\'audit', [['', 'Entité importante, ou démarche volontaire (objectifs 1 à 15)'], ['EE', 'Entité essentielle (objectifs 1 à 20)']]) +
      '<p class="muted small">Indication simplifiée : elle ne vaut pas avis juridique. Le <a href="https://messervices.cyber.gouv.fr/nis2" target="_blank" rel="noopener noreferrer">simulateur de l\'ANSSI</a> fait référence.</p></div>' +
      '<div class="card"><h2>Où en est la loi ?</h2><p>La loi qui transpose NIS 2 en France a été adoptée le <b>15 décembre 2026</b>. Au 24 décembre 2026, sa promulgation, ses décrets et le référentiel définitif restaient à venir.</p>' +
      '<p>Cette page suit la directive et la <b>version de travail 2.5</b> du référentiel ReCyF de l\'ANSSI (17 mars 2026). Son contenu peut donc changer.</p>' +
      '<h3>En cas d\'incident important</h3><ul class="nis-steps"><li><b>24 h</b><span>Alerte précoce</span></li><li><b>72 h</b><span>Notification avec une première évaluation</span></li><li><b>1 mois</b><span>Rapport final, à compter de la notification</span></li></ul>' +
      '<p class="muted small">Une violation de données personnelles se notifie aussi à la CNIL, séparément, sous 72 heures.</p></div></section>';
    if (!on) {
      main.innerHTML = html + orient + '<div class="card empty"><h2>Référentiel non activé</h2><p>NIS 2 ajoute <b>5 obligations</b> de la directive et les <b>20 objectifs de sécurité</b> de l\'ANSSI, dont 5 réservés aux entités essentielles. Les niveaux déjà évalués sont repris comme point de départ.</p><p><button class="btn primary" data-act="nis2-on">Activer NIS 2</button></p></div>';
      return;
    }
    var list = a.items.filter(function (it) { return it.src === 'NIS2'; }), act = list.filter(function (it) { return it.retenue !== false; });
    var count = function (st) { return act.filter(function (it) { return ISO.status(it) === st; }).length; };
    var ok = count('En place'), t = function (cls, ic, v, l, sub) { return '<div class="tile ' + cls + '"><div class="tile-row"><span class="tile-ico">' + icon(ic) + '</span><div><span class="t-value">' + v + '</span><span class="t-label">' + l + '</span></div></div><span class="t-sub">' + sub + '</span></div>'; };
    main.innerHTML = html +
      '<section class="tiles">' + t('blue', 'flag', act.length, 'Points applicables', n.type === 'EE' ? 'profil entité essentielle' : 'objectifs 1 à 15 et directive') +
      t('navy', 'shieldcheck', ok + '<small> / ' + act.length + '</small>', 'En place', 'niveau cible atteint') +
      t('orange', 'gauge', count('Partielle'), 'Partiels', 'niveau sous la cible') +
      t('red', 'alert', count('Non mise en œuvre'), 'Non mis en œuvre', count('Non évaluée') + ' non évalués') + '</section>' + orient +
      '<div class="card table-wrap"><h2>Obligations et objectifs de sécurité</h2><table class="table soa"><thead><tr><th>Réf.</th><th>Objectif</th><th class="hide-m">Attendus</th><th>Niveau et cible</th><th>Mise en œuvre</th></tr></thead><tbody>' + list.map(function (it) {
        var c = C.compute(it), ex = it.retenue === false;
        return '<tr' + (ex ? ' class="excluded"' : '') + '><td class="ref">' + esc(it.ref) + '</td><td><button class="link soa-t" data-act="open-item" data-id="' + esc(it.id) + '">' + esc(it.titre) + '</button><small class="muted block">' + esc(it.domaine) + ' · ' + esc(it.correspondance) + '</small></td><td class="hide-m"><small>' + esc(it.attendus) + '</small></td>' +
          '<td><span class="lvl-cell">' + stair(c.evalue ? it.niveau : null, it.cible) + (c.evalue ? '<b>' + it.niveau + '</b>' : '') + '<small>cible ' + esc(it.cible) + '</small></span></td><td>' + (it.horsProfil ? badge('Hors profil', 'b-non-retenue') : badge(ISO.status(it), SOA_CLS[ISO.status(it)])) + (it.reprisDe && !ex ? '<small class="muted block">niveau repris</small>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="muted small">« Art. » renvoie à la directive, « OS » aux objectifs de sécurité du ReCyF. Intitulés résumés : les textes officiels font foi.</p>';
  }

  /** Cartes ISO du tableau de bord : premiers risques et avancement de l'ISO 27001. */
  function isoCards() {
    var a = state.audit, iso = ISO.isoActive(a), nis = ISO.active(a, 'NIS2'), on = iso || nis, rs = ISO.riskSummary(a), html = '';
    if (rs.total) {
      var top = rs.rows.filter(function (x) { return x.k.score !== null; }).sort(function (x, y) { return y.k.score - x.k.score || x.r.id.localeCompare(y.r.id); }).slice(0, 5);
      html += '<div class="card' + (on ? '' : ' wide') + '"><div class="card-head"><h2>Scénarios de risque</h2><button class="more" data-act="goto" data-view="risques">Voir l\'analyse ' + icon('arrow') + '</button></div><table class="table reg"><thead><tr><th>Scénario</th><th>Actuel</th><th>Résiduel</th></tr></thead><tbody>' +
        top.map(function (x) { return '<tr class="clickable" data-act="open-risk" data-id="' + esc(x.r.id) + '" tabindex="0"><td>' + esc(x.r.titre) + '</td><td>' + riskBadge(x.k.score) + '</td><td>' + riskBadge(x.k.residuel) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
    if (on) {
      var s = ISO.soa(a), np = a.items.filter(function (it) { return it.src === 'NIS2' && it.retenue !== false; }), bar = function (l, n, d, v) { return '<li data-act="goto" data-view="' + (v || 'iso') + '" tabindex="0"><span>' + l + '</span><span class="hb-track"><i style="width:' + (d ? Math.round(100 * n / d) : 0) + '%"></i></span><span class="hb-n">' + n + '/' + d + '</span></li>'; };
      html += '<div class="card' + (rs.total ? '' : ' wide') + '"><div class="card-head"><h2>' + (iso && nis ? 'ISO 27001 et NIS 2' : iso ? 'ISO 27001' : 'NIS 2') + '</h2><button class="more" data-act="goto" data-view="' + (iso ? 'iso' : 'nis2') + '">Voir le détail ' + icon('arrow') + '</button></div><ul class="hbars iso-bars">' +
        (iso ? bar('Exigences ISO en place', s.clausesOk, s.clauses) + bar('Mesures ISO en place', s.enPlace, s.applicables) + bar('Mesures ISO justifiées', s.mesures - s.sansJustification, s.mesures) : '') +
        (nis ? bar('Points NIS 2 en place', np.filter(function (it) { return ISO.status(it) === 'En place'; }).length, np.length, 'nis2') : '') + '</ul></div>';
    }
    return html ? '<section class="grid2">' + html + '</section>' : '';
  }

  // ---------- Vue : plan d'action ----------
  function isoDate(s) { return /^\d{4}-\d\d-\d\d$/.test(String(s || '')); }
  function viewPlan() {
    var a = state.audit;
    var actions = C.retenus(scopedAudit()).map(function (it) { return { it: it, c: C.compute(it) }; })
      .filter(function (r) { return r.c.evalue && (r.c.ecart > 0 || r.it.action); })
      .sort(function (x, y) { return (y.c.criticite || 0) - (x.c.criticite || 0) || x.it.id.localeCompare(y.it.id); });
    var dates = [];
    a.chantiers.forEach(function (c) { if (isoDate(c.debut)) dates.push(c.debut); if (isoDate(c.fin)) dates.push(c.fin); (c.mois || []).forEach(function (m) { dates.push(m); }); });
    a.jalons.forEach(function (j) { if (isoDate(j.date)) dates.push(j.date); });
    dates.sort();
    var count = {}; a.items.forEach(function (it) { if (it.chantier) count[it.chantier] = (count[it.chantier] || 0) + 1; });
    var gantt = '<p class="muted">Ajoutez des chantiers avec des dates de début et de fin pour afficher le diagramme de Gantt.</p>';
    if (dates.length >= 2) {
      var t0 = new Date(dates[0].slice(0, 8) + '01T00:00:00Z').getTime();
      var endD = new Date(dates[dates.length - 1] + 'T00:00:00Z'); endD.setUTCMonth(endD.getUTCMonth() + 1, 1);
      var t1 = endD.getTime(), span = t1 - t0;
      var pos = function (d) { return Math.max(0, Math.min(100, 100 * (new Date(d + 'T00:00:00Z').getTime() - t0) / span)); };
      var months = [], m = new Date(t0);
      while (m.getTime() < t1) { months.push({ l: m.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit', timeZone: 'UTC' }), x: pos(m.toISOString().slice(0, 10)) }); m.setUTCMonth(m.getUTCMonth() + 1); }
      var nowX = pos(today()), now = nowX > 0 && nowX < 100 ? '<i class="g-now" style="left:' + nowX + '%"></i>' : '';
      var monthW = 100 / months.length;
      gantt = '<p class="muted small no-print">Faites glisser une barre pour déplacer un chantier, ou son bord droit pour changer la fin. Au clavier : flèches, et Majuscule + flèches.</p><div class="gantt" data-span="' + span + '"><div class="g-row g-scale"><div class="g-label"></div><div class="g-track">' + months.map(function (mm) { return '<span style="left:' + mm.x + '%">' + esc(mm.l) + '</span>'; }).join('') + '</div></div>' +
        a.chantiers.filter(function (c) { return c.type !== 'recurrent' && isoDate(c.debut) && isoDate(c.fin); }).map(function (c) {
          var x = pos(c.debut), w = Math.max(1, pos(c.fin) - x);
          return '<div class="g-row"><div class="g-label"><b>' + esc(c.titre) + '</b><small>' + (count[c.id] || 0) + ' points de contrôle' + (c.responsable ? ', ' + esc(c.responsable) : '') + '</small></div><div class="g-track">' + now +
            '<div class="g-bar mv' + (c.statut === 'Fait' ? ' fait' : '') + '" tabindex="0" role="group" data-g="' + a.chantiers.indexOf(c) + '" aria-label="' + esc(c.titre + ', du ' + fmtDate(c.debut) + ' au ' + fmtDate(c.fin) + '. Flèches : déplacer. Majuscule et flèches : changer la fin.') + '" style="left:' + x + '%;width:' + w + '%" title="' + esc('Du ' + fmtDate(c.debut) + ' au ' + fmtDate(c.fin) + ', avancement ' + (c.avancement || 0) + ' %') + '"><i style="width:' + Math.max(0, Math.min(100, +c.avancement || 0)) + '%"></i><span>' + (c.statut === 'Fait' ? 'Fait' : (c.avancement || 0) + ' %') + '</span><em aria-hidden="true"></em></div></div></div>';
        }).join('') +
        a.chantiers.filter(function (c) { return c.type === 'recurrent'; }).map(function (c) {
          var marks = (c.mois && c.mois.length) ? c.mois.map(function (d) { return '<span class="g-dot" style="left:' + (pos(d) + monthW / 2) + '%" title="' + esc(fmtDate(d)) + '">●</span>'; }).join('')
            : (isoDate(c.debut) && isoDate(c.fin) ? '<div class="g-bar rec" style="left:' + pos(c.debut) + '%;width:' + Math.max(1, pos(c.fin) - pos(c.debut)) + '%"></div>' : '');
          return '<div class="g-row"><div class="g-label"><b>' + esc(c.titre) + '</b><small>Activité récurrente' + (c.responsable ? ', ' + esc(c.responsable) : '') + '</small></div><div class="g-track">' + now + marks + '</div></div>';
        }).join('') +
        a.jalons.filter(function (j) { return isoDate(j.date); }).map(function (j) {
          return '<div class="g-row"><div class="g-label"><b>◆ ' + esc(j.titre) + '</b><small>Jalon du ' + esc(fmtDate(j.date)) + (j.chantiers ? ', ' + esc(j.chantiers.toLowerCase()) : '') + '</small></div><div class="g-track">' + now + '<span class="g-milestone" style="left:clamp(13px,' + pos(j.date) + '%,calc(100% - 13px))" title="' + esc(j.criteres || j.titre) + '">◆</span></div></div>';
        }).join('') + '</div><p class="legend"><span class="lg-bar"></span> Chantier <span class="lg-bar fait"></span> Terminé <span class="lg-dot">●</span> Activité récurrente <span class="lg-ms">◆</span> Jalon <span class="lg-now"></span> Aujourd\'hui</p>';
    }
    main.innerHTML = head('Plan d\'action', 'Chantiers, plan de déploiement, jalons et actions correctives triées par criticité.') + scopeBar() +
      '<div class="card"><h2>Plan de déploiement</h2>' + gantt + '</div>' +
      '<div class="card"><div class="card-head"><h2>Chantiers et activités récurrentes</h2><div class="row-actions"><button class="btn sm" data-act="add-chantier">Ajouter un chantier</button><button class="btn sm ghost" data-act="add-recurrent">Ajouter une activité récurrente</button></div></div>' +
      '<div class="table-wrap"><table class="table"><thead><tr><th>N°</th><th>Chantier</th><th>Responsable</th><th>Début</th><th>Fin</th><th>Avancement (%)</th><th>Statut</th><th></th></tr></thead><tbody>' +
      (a.chantiers.length ? a.chantiers.map(function (c, i) {
        return '<tr><td class="mono">' + esc(c.id) + '</td><td><textarea class="full" rows="2" data-bind="chantiers.' + i + '.titre">' + esc(c.titre) + '</textarea><small class="muted block">' + (c.type === 'recurrent' ? 'Activité récurrente' : (count[c.id] || 0) + ' points de contrôle' + (c.cout ? ', coût ' + esc(c.cout).toLowerCase() : '')) + '</small></td>' +
          '<td><input data-bind="chantiers.' + i + '.responsable" value="' + esc(c.responsable) + '"></td>' +
          '<td><input type="date" data-bind="chantiers.' + i + '.debut" value="' + esc(c.debut) + '"></td><td><input type="date" data-bind="chantiers.' + i + '.fin" value="' + esc(c.fin) + '"></td>' +
          '<td><input type="number" min="0" max="100" step="5" data-bind="chantiers.' + i + '.avancement" data-num value="' + esc(c.avancement) + '" class="num"></td>' +
          '<td><select data-bind="chantiers.' + i + '.statut">' + opts(STATUTS, c.statut || 'À faire') + '</select></td>' +
          '<td class="nowrap"><button class="btn sm ghost" data-act="edit-chantier" data-i="' + i + '">Détails</button><button class="icon-btn" data-act="del-row" data-list="chantiers" data-i="' + i + '" aria-label="Supprimer">✕</button></td></tr>';
      }).join('') : '<tr><td colspan="8" class="muted center">Aucun chantier.</td></tr>') + '</tbody></table></div></div>' +
      '<div class="card"><div class="card-head"><h2>Jalons et critères de passage</h2><button class="btn sm" data-act="add-jalon">Ajouter un jalon</button></div>' +
      '<div class="table-wrap"><table class="table"><thead><tr><th>Jalon</th><th>Intitulé</th><th>Date</th><th>Chantiers</th><th>Critères de passage (preuves attendues)</th><th></th></tr></thead><tbody>' +
      (a.jalons.length ? a.jalons.map(function (j, i) {
        return '<tr><td class="mono">' + esc(j.id) + '</td><td><textarea class="full" rows="2" data-bind="jalons.' + i + '.titre">' + esc(j.titre) + '</textarea></td><td><input type="date" data-bind="jalons.' + i + '.date" value="' + esc(j.date) + '"></td>' +
          '<td><input data-bind="jalons.' + i + '.chantiers" value="' + esc(j.chantiers) + '"></td><td><textarea class="full" rows="2" data-bind="jalons.' + i + '.criteres">' + esc(j.criteres) + '</textarea></td>' +
          '<td><button class="icon-btn" data-act="del-row" data-list="jalons" data-i="' + i + '" aria-label="Supprimer">✕</button></td></tr>';
      }).join('') : '<tr><td colspan="6" class="muted center">Aucun jalon.</td></tr>') + '</tbody></table></div></div>' +
      '<div class="card"><h2>Actions correctives (' + actions.length + ')</h2><div class="table-wrap"><table class="table"><thead><tr><th>Réf.</th><th>Action corrective proposée</th><th>Priorité</th><th>Crit.</th><th>Responsable</th><th>Échéance</th><th>Chantier</th><th>Statut</th></tr></thead><tbody>' +
      (actions.length ? actions.map(function (r) {
        var it = r.it, late = isoDate(it.echeance) && it.echeance < today() && !C.estRealisee(it);
        return '<tr class="clickable" data-act="open-item" data-id="' + esc(it.id) + '" tabindex="0"><td class="mono">' + esc(refLabel(it)) + '</td><td>' + (it.action ? esc(it.action) : '<span class="muted">Action à définir pour : ' + esc(it.titre) + '</span>') + '</td><td>' + prioBadge(r.c.priorite) + '</td><td>' + fmt(r.c.criticite) + '</td><td>' + esc(it.responsable || '—') + '</td><td' + (late ? ' class="late"' : '') + '>' + esc(isoDate(it.echeance) ? fmtDate(it.echeance) : (it.echeance || '—')) + '</td><td>' + esc(it.chantier || '—') + '</td><td>' + badge(C.estRealisee(it) ? 'Réalisée' : it.statutAction, 'b-s-' + slug(C.estRealisee(it) ? 'realise' : it.statutAction)) + '</td></tr>';
      }).join('') : '<tr><td colspan="8" class="muted center">Aucune action : tous les points évalués atteignent leur cible.</td></tr>') + '</tbody></table></div></div>';
  }

  // Diagramme : déplacer un chantier (souris, stylet ou clavier). Au doigt, les dates du tableau restent la voie normale.
  function jourPlus(d, n) { return new Date(new Date(d + 'T00:00:00Z').getTime() + n * 864e5).toISOString().slice(0, 10); }
  function decaler(c, n, finSeule) { var fin = jourPlus(c.fin, n); if (finSeule) return { debut: c.debut, fin: fin < c.debut ? c.debut : fin }; return { debut: jourPlus(c.debut, n), fin: fin }; }
  function poser(i, d) {
    var c = state.audit.chantiers[i]; if (c.debut === d.debut && c.fin === d.fin) return;
    c.debut = d.debut; c.fin = d.fin; markDirty(); render(); toast(c.id + ' : du ' + fmtDate(c.debut) + ' au ' + fmtDate(c.fin) + '.');
  }
  var glisse = null;
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.g-bar.mv'); if (!b || e.button || e.pointerType === 'touch') return;
    var t = b.parentNode.getBoundingClientRect();
    glisse = { b: b, i: +b.dataset.g, x: e.clientX, fin: e.target.tagName === 'EM', jour: t.width / (+b.closest('.gantt').dataset.span / 864e5), w: b.offsetWidth, l: b.offsetLeft, n: 0 };
    b.classList.add('drag'); b.setPointerCapture(e.pointerId); e.preventDefault(); b.focus({ preventScroll: true });
  });
  document.addEventListener('pointermove', function (e) {
    if (!glisse) return;
    var g = glisse, c = state.audit.chantiers[g.i]; g.n = Math.round((e.clientX - g.x) / g.jour); g.d = decaler(c, g.n, g.fin);
    if (g.fin) g.b.style.width = Math.max(6, g.w + g.n * g.jour) + 'px'; else g.b.style.left = g.l + g.n * g.jour + 'px';
    $('span', g.b).textContent = fmtDate(g.d.debut).slice(0, 5) + ' → ' + fmtDate(g.d.fin).slice(0, 5);
  });
  function lacher(ok) { var g = glisse; glisse = null; if (!g) return; g.b.classList.remove('drag'); if (ok && g.n && g.d) poser(g.i, g.d); else render(); }
  document.addEventListener('pointerup', function () { lacher(true); });
  document.addEventListener('pointercancel', function () { lacher(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && glisse) { lacher(false); return; }
    if (!e.target.matches || !e.target.matches('.g-bar.mv') || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault(); var i = e.target.dataset.g; poser(+i, decaler(state.audit.chantiers[+i], e.key === 'ArrowRight' ? 1 : -1, e.shiftKey));
    var b = $('.g-bar.mv[data-g="' + i + '"]'); if (b) b.focus({ preventScroll: true });
  });

  // ---------- Vue : preuves ----------
  // Colonne « Citée par » : 6 références au plus, puis un lien vers la matrice filtrée.
  function citesCell(pid, list) {
    if (!list.length) return '<span class="muted">—</span>';
    var shown = list.slice(0, 6).map(function (it) { return '<button class="link mono" data-act="open-item" data-id="' + esc(it.id) + '">' + esc(refLabel(it)) + '</button>'; }).join(' ');
    var more = list.length > 6 ? ' <button class="link more-cites" data-act="filter-preuve" data-p="' + esc(pid) + '">+' + (list.length - 6) + ' autres</button>' : '';
    return '<span class="cites-n">' + list.length + ' point' + (list.length > 1 ? 's' : '') + '</span> ' + shown + more;
  }
  var TYPES_PREUVE = ['Document', 'Entretien', 'Questionnaire', 'Observation', 'Capture', 'Capture / test', 'Test', 'Extraction', 'Échantillonnage', 'Analyse', 'Autre'];
  /** Emmène à la ligne qui vient d'être ajoutée et la met en évidence. */
  function montrer(liste, i) {
    var c = $$('[data-bind^="' + liste + '.' + i + '."]', main)[0], tr = c && c.closest('tr'); if (!tr) return;
    tr.scrollIntoView({ block: 'center' }); tr.classList.add('flash'); setTimeout(function () { tr.classList.remove('flash'); }, 2500);
    var f = $$('select,input,textarea', tr).filter(function (x) { return !x.hidden; })[0]; if (f) f.focus({ preventScroll: true });
  }
  function viewPreuves() {
    var a = state.audit;
    var cites = {};
    a.items.forEach(function (it) { (it.preuves || []).forEach(function (p) { (cites[p] = cites[p] || []).push(it); }); });
    main.innerHTML = head('Registre des preuves', a.preuves.length + ' preuves, dont ' + a.preuves.filter(function (p) { return C.PREUVE_OK.indexOf(p.statut) >= 0; }).length + ' collectées. Chaque preuve renvoie aux points de contrôle qui la citent.', '<button class="btn primary" data-act="add-preuve">Ajouter une preuve</button>') +
      '<div class="card table-wrap"><h2>Preuves de l\'audit</h2><table class="table preuves"><thead><tr><th>ID</th><th>Intitulé et type</th><th>Source et date</th><th>Statut</th><th>Ce que la preuve établit</th><th>Mesures concernées</th><th></th></tr></thead><tbody>' +
      (a.preuves.length ? a.preuves.map(function (p, i) {
        return '<tr><td class="mono">' + esc(p.id) + '</td>' +
          '<td><textarea class="full" rows="2" data-bind="preuves.' + i + '.titre" aria-label="Intitulé">' + esc(p.titre) + '</textarea><div class="sous"><select aria-label="Type" data-bind="preuves.' + i + '.type">' + opts(TYPES_PREUVE, p.type) + '</select></div></td>' +
          '<td><div><input aria-label="Source ou auteur" data-bind="preuves.' + i + '.source" value="' + esc(p.source) + '"></div><div class="sous"><input type="date" aria-label="Date de collecte" data-bind="preuves.' + i + '.date" value="' + esc(p.date) + '"></div></td>' +
          '<td><select data-bind="preuves.' + i + '.statut">' + opts(STATUTS_PREUVE.indexOf(p.statut) < 0 && p.statut ? STATUTS_PREUVE.concat([p.statut]) : STATUTS_PREUVE, p.statut) + '</select></td>' +
          '<td><textarea class="full" rows="2" data-bind="preuves.' + i + '.etablit">' + esc(p.etablit || p.commentaire) + '</textarea></td>' +
          '<td><input data-bind="preuves.' + i + '.mesures" aria-label="Mesures concernées" value="' + esc(p.mesures) + '"><div class="sous cites">' + citesCell(p.id, cites[p.id] || []) + '</div></td>' +
          '<td><button class="icon-btn" data-act="del-preuve" data-i="' + i + '" aria-label="Supprimer">✕</button></td></tr>';
      }).join('') : '<tr><td colspan="7" class="muted center">Aucune preuve enregistrée.</td></tr>') + '</tbody></table></div>';
  }

  // ---------- Vue : KPI ----------
  function kpiValue(k, s) {
    if (k.mode === 'auto') return C.kpiAuto(k.formule, s);
    var rel = state.audit.releves.filter(function (r) { return r.kpi === k.id; }).sort(function (x, y) { return String(x.date).localeCompare(String(y.date)); });
    return rel.length ? rel[rel.length - 1].valeur : null;
  }
  function viewKpi() {
    var a = state.audit, s = C.summary(scopedAudit());
    main.innerHTML = head('Indicateurs (KPI)', 'Indicateurs manuels avec historique des mesures et indicateurs calculés à partir de la matrice.', '<button class="btn primary" data-act="add-kpi">Ajouter un indicateur</button>') + scopeBar() +
      '<section class="grid2"><div class="card chart-card"><h2>Atteinte des cibles</h2><div class="chart tall"><canvas id="ch-kpi"></canvas></div></div>' +
      '<div class="card chart-card"><div class="card-head"><h2>Évolution des indicateurs manuels</h2><div class="seg" role="group" aria-label="Période">' + [[3, '3 mois'], [12, '1 an'], [0, 'Tout']].map(function (x) { return '<button data-act="kpi-periode" data-p="' + x[0] + '" aria-pressed="' + ((state.kpiPeriode || 0) === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div><div class="chart tall"><canvas id="ch-kpi-evo"></canvas></div></div></section>' +
      '<div class="card table-wrap"><h2>Liste des indicateurs</h2><table class="table"><thead><tr><th>N°</th><th>Indicateur</th><th>Type</th><th>Valeur</th><th>Cible</th><th>Atteinte</th><th>Nouvelle mesure</th><th></th></tr></thead><tbody>' +
      a.kpis.map(function (k, i) {
        var v = kpiValue(k, s), at = C.kpiAtteinte(v, k.cible, k.sens);
        return '<tr><td class="mono">' + esc(k.id) + '</td><td>' + (k.mode === 'auto' ? esc(k.nom) : '<input class="full" data-bind="kpis.' + i + '.nom" value="' + esc(k.nom) + '">') + '<small class="muted block">' + (k.sens === 'bas' ? 'Plus bas = mieux' : 'Plus haut = mieux') + '</small></td>' +
          '<td>' + (k.mode === 'auto' ? badge('Calculé', 'b-auto') : badge('Manuel', '')) + '</td>' +
          '<td><b>' + fmt(v) + '</b> ' + esc(k.unite) + '</td>' +
          '<td>' + (k.mode === 'auto' ? fmt(k.cible) : '<input type="number" step="any" data-bind="kpis.' + i + '.cible" data-num value="' + esc(k.cible) + '" class="num">') + ' ' + esc(k.unite) + '</td>' +
          '<td><div class="meter" title="' + fmt(at) + ' %"><i style="width:' + (at || 0) + '%" class="' + (at >= 100 ? 'ok' : at >= 60 ? 'mid' : 'low') + '"></i></div>' + fmt(at) + ' %</td>' +
          '<td>' + (k.mode === 'auto' ? '<span class="muted">automatique</span>' : '<form class="inline-form" data-kpi="' + esc(k.id) + '"><input type="date" name="date" value="' + today() + '" aria-label="Date"><input type="number" step="any" name="valeur" required class="num" aria-label="Valeur"><button class="btn sm">Ajouter</button></form>' +
            '<small class="muted">' + a.releves.filter(function (r) { return r.kpi === k.id; }).length + ' mesures. <button class="link" data-act="kpi-history" data-id="' + esc(k.id) + '">historique</button></small>') + '</td>' +
          '<td>' + (k.mode === 'auto' ? '' : '<button class="icon-btn" data-act="del-kpi" data-i="' + i + '" aria-label="Supprimer">✕</button>') + '</td></tr>';
      }).join('') + '</tbody></table></div>';

    chart('ch-kpi', {
      type: 'bar',
      data: { labels: a.kpis.map(function (k) { return k.id; }), datasets: [{ label: 'Atteinte de la cible (%)', data: a.kpis.map(function (k) { return C.kpiAtteinte(kpiValue(k, s), k.cible, k.sens); }),
        backgroundColor: a.kpis.map(function (k) { var at = C.kpiAtteinte(kpiValue(k, s), k.cible, k.sens); return at >= 100 ? COLORS.green2 : at >= 60 ? COLORS.yellow : COLORS.red; }) }] },
      options: { maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { display: false }, tooltip: { callbacks: { title: function (it) { return a.kpis[it[0].dataIndex].nom; } } } }, scales: { y: { min: 0, max: 100 } },
        onClick: function (e, els) { var tr = els.length && $$('.table > tbody > tr', main)[els[0].index]; if (!tr) return; tr.scrollIntoView({ block: 'center', behavior: 'smooth' }); tr.classList.add('flash'); setTimeout(function () { tr.classList.remove('flash'); }, 1800); } }
    });
    var manual = a.kpis.filter(function (k) { return k.mode !== 'auto'; });
    var allDates = []; a.releves.forEach(function (r) { if (allDates.indexOf(r.date) < 0) allDates.push(r.date); }); allDates.sort();
    if (state.kpiPeriode) { var depuis = C.addMonths(today(), -state.kpiPeriode); allDates = allDates.filter(function (d) { return d >= depuis; }); }
    var palette = [COLORS.green, COLORS.blue, COLORS.orange, COLORS.red, COLORS.yellow, COLORS.green2, COLORS.grey];
    chart('ch-kpi-evo', {
      type: 'line',
      data: { labels: allDates.map(fmtDate), datasets: manual.map(function (k, i) {
        return { label: k.id + ' ' + k.nom, data: allDates.map(function (d) { var r = a.releves.filter(function (x) { return x.kpi === k.id && x.date === d; }); return r.length ? r[r.length - 1].valeur : null; }),
          borderColor: palette[i % palette.length], backgroundColor: palette[i % palette.length], spanGaps: true, tension: 0.2 };
      }) },
      options: { maintainAspectRatio: false, interaction: { mode: 'nearest', axis: 'x', intersect: false }, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } } }
    });
  }

  // ---------- Vue : questionnaire ----------
  var FIXED = ['standard', 'iso27001', 'nis2']; // questionnaires à lien fixe
  function campaignLink(c) {
    var base = location.href.split('#')[0].split('?')[0].replace(/[^\/]*$/, '') + 'questionnaire.html';
    if (S.mode === 'server' && c.token) return base + '?t=' + encodeURIComponent(c.token);
    if (FIXED.indexOf(c.id) >= 0) return base + '#' + c.id;
    return base + '#q=' + Q.encodeCampaign(c);
  }
  function campaignQuestionIds(a, src) {
    return C.retenus(a).filter(function (it) { return src ? it.src === src : ISO.OPT.indexOf(it.src) < 0; }).map(function (it) { return it.id; });
  }
  function localResponses(c) {
    try { var raw = localStorage.getItem(Q.localKey(c.id)); return raw ? JSON.parse(raw) : []; } catch (e) { return []; }
  }
  function mergeResponses(c, list) {
    c.reponses = c.reponses || [];
    var known = {}; c.reponses.forEach(function (r) { known[r.id] = true; });
    var added = 0;
    list.forEach(function (r) {
      var s = Q.sanitizeResponse(r, c.questions);
      if (s && !known[s.id] && Object.keys(s.answers).length) { c.reponses.push(s); known[s.id] = true; added++; }
    });
    return added;
  }
  function viewQuestionnaire() {
    var a = state.audit;
    var cur = a.questionnaires.filter(function (c) { return c.id === state.campaign; })[0] || a.questionnaires[a.questionnaires.length - 1];
    var html = head('Questionnaire', 'Auto-évaluation par lien : chaque personne répond en langage courant, les réponses génèrent automatiquement l\'audit.', '<button class="btn primary" data-act="std-campaign">Questionnaire standard</button>' + '<button class="btn" data-act="opt-campaign" data-src="ISO">Questionnaire ISO 27001</button><button class="btn" data-act="opt-campaign" data-src="NIS2">Questionnaire NIS 2</button>' + '<button class="btn" data-act="new-campaign">Questionnaire personnalisé</button>');
    if (!a.questionnaires.length) {
      main.innerHTML = html + '<div class="card empty"><h2>Aucun questionnaire</h2><ol class="steps"><li><b>Utilisez</b> le <b>questionnaire standard</b> (lien fixe, 62 questions ANSSI + CIS), le questionnaire <b>ISO 27001</b> (118 questions) ou <b>NIS 2</b> (20 questions, 25 pour une entité essentielle), ou <b>créez</b> un questionnaire personnalisé : une question par mesure retenue (' + campaignQuestionIds(a).length + ' questions).</li><li><b>Partagez</b> le lien : les salariés ne voient que les questions d\'usage, la direction et l\'informatique voient aussi les questions techniques.</li><li><b>Générez l\'audit</b> : les réponses sont converties en niveaux COBIT et la matrice est recalculée.</li></ol>' +
        (S.mode !== 'server' ? '<p class="note">Mode local : sur ce même navigateur, les réponses sont intégrées directement (bouton <b>Actualiser</b>). Ailleurs, le répondant télécharge un fichier <code>.json</code> à importer ici.</p>' : '') + '</div>';
      return;
    }
    state.campaign = cur.id;
    var agg = Q.aggregate(cur.questions, cur.reponses || [], a.meta.agregation || 'mediane');
    var roles = {}; (cur.reponses || []).forEach(function (r) { roles[r.role] = (roles[r.role] || 0) + 1; });
    var link = campaignLink(cur);
    html += '<div class="tabs">' + a.questionnaires.map(function (c) { return '<button class="tab' + (c.id === cur.id ? ' active' : '') + '" data-act="sel-campaign" data-id="' + esc(c.id) + '">' + esc(c.titre) + '</button>'; }).join('') + '</div>' +
      '<section class="grid2"><div class="card"><h2>' + esc(cur.titre) + '</h2><p class="muted">' + cur.questions.length + ' questions, créé le ' + esc(fmtDate(cur.createdAt)) + '. ' + (cur.statut === 'clos' ? 'Clos.' : 'Ouvert aux réponses.') + '</p>' +
      (S.mode === 'server' && !cur.token ? '<p><button class="btn primary" data-act="publish-campaign">Publier sur le serveur</button></p>' :
        '<label>Lien à partager<div class="copy"><input readonly id="q-link" value="' + esc(link) + '"><button class="btn sm" data-act="copy-link">Copier</button><a class="btn sm ghost" href="' + esc(link) + '" target="_blank" rel="noopener">Ouvrir</a></div></label>') +
      '<div class="row-actions"><button class="btn" data-act="refresh-responses">Actualiser</button><button class="btn" data-act="import-responses">Importer des réponses (.json)</button><button class="btn ghost danger" data-act="del-campaign">Supprimer</button></div></div>' +
      '<div class="card form"><h2>Réponses : ' + (cur.reponses || []).length + '</h2><ul class="plain">' + Q.roles.map(function (r) { return '<li>' + esc(r.label) + ' : <b>' + (roles[r.v] || 0) + '</b></li>'; }).join('') + '</ul>' +
      '<label>Agrégation<select data-bind="meta.agregation" data-rerender>' + opts([['mediane', 'Médiane (par défaut)'], ['min', 'Minimum (prudent)'], ['moyenne', 'Moyenne']], a.meta.agregation || 'mediane') + '</select></label>' +
      '<button class="btn primary block" data-act="apply-campaign"' + ((cur.reponses || []).length ? '' : ' disabled') + '>Générer l\'audit à partir des réponses</button>' +
      '<p class="muted small">Un audit issu d\'un questionnaire est déclaratif : à confirmer par l\'examen des preuves.</p></div></section>' +
      '<div class="card table-wrap"><h2>Résultats par question</h2><table class="table"><thead><tr><th>Point</th><th>Question</th><th>Réponses</th><th>Niveau proposé</th><th>Signalements</th></tr></thead><tbody>' +
      cur.questions.map(function (id) {
        var g = agg[id] || { n: 0 }, it = item(id);
        var flags = [];
        if (g.divergent) flags.push(badge('Divergent', 'b-warn'));
        if (g.meconnue) flags.push(badge('Méconnue', 'b-warn'));
        if (g.nonConcerne) flags.push(badge('Non concerné', 'b-muted'));
        return '<tr><td class="mono">' + esc(id) + '</td><td>' + esc(Q.questionText(id, it)) + '</td><td>' + g.n + (g.nsp ? ' <small class="muted">(' + g.nsp + ' NSP)</small>' : '') + '</td><td>' + (g.niveau === null || g.niveau === undefined ? '—' : '<span class="lvl l' + g.niveau + '">' + g.niveau + '</span>') + '</td><td>' + flags.join(' ') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    main.innerHTML = html;
  }

  // ---------- Exports ----------
  function exportXlsx() {
    var a = clone(state.audit);
    download(fileName('xlsx'), window.XLSXLite.build(window.SSIExport.build(a, C, CAT)));
    toast('Classeur exporté : il s\'ouvre sur la Synthèse et ses graphiques.');
  }
  function exportJson() {
    download(fileName('json'), new Blob([JSON.stringify(state.audit, null, 2)], { type: 'application/json' }));
    toast('Sauvegarde JSON téléchargée.');
  }

  // ---------- Actions ----------
  function nextId(list, prefix) {
    var max = 0; list.forEach(function (x) { var m = new RegExp('^' + prefix + '-(\\d+)$').exec(x.id); if (m) max = Math.max(max, +m[1]); });
    return prefix + '-' + (max + 1 < 10 ? '0' : '') + (max + 1);
  }

  var ACTIONS = {
    'new-audit': newAuditDialog,
    'iso-on': function () {
      var a = state.audit; ISO.activate(a, CAT);
      var n = ISO.inherit(a, CAT, 'ISO'); markDirty(); render();
      toast('ISO 27001 activée' + (n ? ' : ' + n + ' niveaux repris de l\'ANSSI et du CIS.' : '.'));
    },
    'iso-inherit': function () {
      var n = ISO.inherit(state.audit, CAT, 'ISO'); if (n) markDirty(); render();
      toast(n ? n + ' niveaux repris. Vos propres évaluations sont conservées.' : 'Aucun niveau à reprendre.');
    },
    'risk-undo': function () { var u = state.riskUndo, r = u && risk(u.id); state.riskUndo = null; if (r) { Object.assign(r, u.av); markDirty(); } render(); },
    'sim-set': function (el) { $('#sim-n').value = el.dataset.n; simMaj(); },
    'mat-vue': function (el) { state.matVue = el.dataset.v; state.matMaj(); },
    'kpi-periode': function (el) { state.kpiPeriode = +el.dataset.p; render(); },
    'eval-next': function () {
      var a = state.audit, n = C.retenus(ISO.scoped(a, 'tous')).filter(function (it) { return !C.isLevel(it.niveau); })[0]; if (!n) return;
      go('matrice', {}); setTimeout(function () { openDrawer(n.id, true); }, 60);
    },
    'item-nav': function (el) { if (el.dataset.id) openDrawer(el.dataset.id, true); },
    'export': function () { exportXlsx(); },
    'guide-off': function () { S.prefs.set('guide', false); render(); },
    'guide-on': function () { S.prefs.set('guide', true); render(); },
    'nis2-on': function () {
      var a = state.audit; ISO.activate(a, CAT, 'NIS2');
      var n = ISO.inherit(a, CAT, 'NIS2'); markDirty(); render();
      toast('NIS 2 activée' + (n ? ' : ' + n + ' niveaux repris des mesures liées.' : '.'));
    },
    'nis2-inherit': function () {
      var n = ISO.inherit(state.audit, CAT, 'NIS2'); if (n) markDirty(); render();
      toast(n ? n + ' niveaux repris. Vos propres évaluations sont conservées.' : 'Aucun niveau à reprendre.');
    },
    'iso-tab': function (el) { state.isoTab = el.dataset.t; var y = window.scrollY; render(); window.scrollTo(0, y); },
    'open-risk': function (el) { openRisk(el.dataset.id); },
    'methode': function (el) { state.audit.meta.methodeRisque = el.dataset.m === 'ebios' ? 'ebios' : 'iso27005'; markDirty(); render(); },
    'atelier': function (el) { state.atelier = +el.dataset.n; render(); },
    'eb-depart': function () { var n = EB.depart(state.audit, ISO, window.SSI_SCENARIOS); markDirty(); render(); toast('Ateliers remplis, ' + n + ' scénarios d\'attaque reliés. À adapter à votre organisation.'); },
    'eb-add': function (el) { EB.add(state.audit, el.dataset.l); markDirty(); render(); montrer('ebios.' + el.dataset.l, state.audit.ebios[el.dataset.l].length - 1); },
    'eb-del': function (el) { if (!confirm('Supprimer ' + el.dataset.id + ' et les liens qui le citent ?')) return; EB.remove(state.audit, el.dataset.l, el.dataset.id); markDirty(); render(); },
    'eb-socle': function (el) { go('matrice', { src: el.dataset.src }); },
    'eb-scen': function () {
      var a = state.audit, c = a.ebios.couples.filter(function (x) { return x.retenu; })[0] || a.ebios.couples[0];
      if (!c) { state.atelier = 2; render(); return toast('Ajoutez d\'abord une source de risque.'); }
      var r = ISO.newRisk(a); r.sr = c.id; a.risques.push(r); EB.normalize(a); markDirty(); render(); openRisk(r.id);
    },
    'add-risk': function () { var a = state.audit, r = ISO.newRisk(a); a.risques.push(r); EB.normalize(a); markDirty(); render(); openRisk(r.id); },
    'del-risk': function () {
      if (!confirm('Supprimer ce risque ?')) return;
      state.audit.risques = state.audit.risques.filter(function (r) { return r.id !== state.riskId; }); markDirty(); closeDrawer();
    },
    'add-scenarios': function () {
      var a = state.audit, left = window.SSI_SCENARIOS.filter(function (m) { return !a.risques.some(function (r) { return r.modele === m.modele; }); });
      if (!left.length) return toast('Tous les scénarios types sont déjà dans le registre.');
      modal('Scénarios types', '<form class="form" id="f-scen"><p class="muted">Décochez ceux qui ne concernent pas l\'organisation. Tout reste modifiable ensuite.</p>' + left.map(function (m) { return '<label class="check"><input type="checkbox" name="s" value="' + esc(m.modele) + '" checked> ' + esc(m.titre) + '</label>'; }).join('') + '</form>',
        [{ label: 'Annuler', cls: 'ghost' }, { label: 'Ajouter', cls: 'primary', onClick: function () {
          var ids = $$('#f-scen input:checked').map(function (x) { return x.value; });
          left.filter(function (m) { return ids.indexOf(m.modele) >= 0; }).forEach(function (m) { a.risques.push(ISO.newRisk(a, m)); });
          EB.normalize(a);
          if (ids.length) markDirty(); render(); toast(ids.length + ' risques ajoutés.');
        } }]);
    },
    'load-demo': function () {
      if (!window.SSI_DEMO) return toast('Jeu de démonstration indisponible.', 'err');
      var d = freshDemo();
      S.save(d).then(function () { state.audit = d; S.prefs.set('current', d.id); toast('Démonstration Global Green chargée.'); go('tableau'); }).catch(function (e) { toast(e.message, 'err'); });
    },
    'import-audit': function () {
      pickFile('.json,application/json').then(function (files) {
        if (!files.length) return;
        readJsonFile(files[0]).then(function (a) {
          var err = validateAudit(a); if (err) throw new Error(err);
          a = normalize(a);
          return S.list().then(function (list) {
            if (!a.id || !Q.ID_RE.test(a.id) || list.some(function (x) { return x.id === a.id; }) && !confirm('Un audit avec cet identifiant existe déjà. Le remplacer ? (Annuler = importer comme copie)')) a.id = uid('a');
            return S.save(a).then(function () { state.audit = a; S.prefs.set('current', a.id); toast('Audit importé.'); go('tableau'); });
          });
        }).catch(function (e) { toast(e.message, 'err'); });
      });
    },
    'open-audit': function (el) { openAudit(el.dataset.id).then(function () { go('tableau'); }).catch(function (e) { toast(e.message, 'err'); }); },
    'dup-audit': function (el) {
      S.get(el.dataset.id).then(function (a) {
        a = normalize(clone(a)); a.id = uid('a'); a.meta.organisation += ' (copie)'; a.meta.demo = false;
        a.historique.push({ date: today(), version: '', auteur: '', commentaire: 'Copie de l\'audit' });
        return S.save(a);
      }).then(function () { toast('Audit dupliqué.'); render(); }).catch(function (e) { toast(e.message, 'err'); });
    },
    'del-audit': function (el) {
      if (!confirm('Supprimer définitivement cet audit ?')) return;
      S.remove(el.dataset.id).then(function () {
        if (state.audit && state.audit.id === el.dataset.id) { state.audit = null; S.prefs.set('current', null); }
        toast('Audit supprimé.'); render();
      }).catch(function (e) { toast(e.message, 'err'); });
    },
    'open-item': function (el) { openDrawer(el.dataset.id); },
    'close-drawer': closeDrawer,
    'clear-filters': function () { state.filters = {}; render(); },
    'filter-heat': function (el) { goMatrix({ heat: el.dataset.g + 'x' + el.dataset.v }); },
    'scope': function (el) { state.scope = el.dataset.s; render(); },
    'filter-dom': function (el) { goMatrix({ src: el.dataset.src, domaine: el.dataset.dom }); },
    'filter-prio': function (el) { goMatrix({ priorite: el.dataset.p }); },
    'filter-risk': function (el) { goMatrix({ risque: el.dataset.r }); },
    'goto': function (el) { go(el.dataset.view); },
    'filter-dict': function (el) { goMatrix({ dict: el.dataset.k }); },
    'filter-meth': function (el) { goMatrix({ methode: el.dataset.m }); },
    'filter-preuve': function (el) { go('matrice', { preuve: el.dataset.p }); },
    'add-spec': function () {
      var a = state.audit, n = 1, id;
      do { id = 'SPEC-' + (n < 10 ? '0' : '') + n; n++; } while (item(id));
      var it = CAT.newItem({ id: id, src: 'SPEC', num: n - 1, domaine: 'Contrôles spécifiques', titre: 'Nouveau contrôle spécifique', question: '', attendus: '', methodeVerif: '', indicateur: '', gravite: 'Moyen', cible: 3, dict: {} });
      a.items.push(it); a.meta.referentiels.SPEC = true; markDirty(); render(); openDrawer(id);
    },
    'del-spec': function (el) {
      if (!confirm('Supprimer ce contrôle spécifique ?')) return;
      state.audit.items = state.audit.items.filter(function (i) { return i.id !== el.dataset.id; }); markDirty(); closeDrawer();
    },
    'del-row': function (el) {
      if (!confirm('Supprimer cette ligne ?')) return;
      state.audit[el.dataset.list].splice(+el.dataset.i, 1); markDirty(); render();
    },
    'add-version': function () { state.audit.historique.push({ date: today(), version: '', auteur: state.audit.meta.auditeur || '', commentaire: '' }); markDirty(); render(); montrer('historique', state.audit.historique.length - 1); },
    'add-chantier': function () { var a = state.audit; a.chantiers.push({ id: nextId(a.chantiers, 'CH'), titre: 'Nouveau chantier', mesures: '', actions: '', responsable: '', echeance: '', cout: '', indicateur: '', statut: 'À faire', debut: today(), fin: C.addMonths(today(), 3), avancement: 0, type: 'chantier' }); markDirty(); render(); montrer('chantiers', a.chantiers.length - 1); },
    'add-recurrent': function () { var a = state.audit; a.chantiers.push({ id: nextId(a.chantiers, 'REC'), titre: 'Nouvelle activité récurrente', responsable: '', statut: 'À faire', debut: today(), fin: C.addMonths(today(), 12), avancement: 0, type: 'recurrent', mois: [0, 3, 6, 9].map(function (k) { return C.addMonths(today().slice(0, 8) + '01', k); }) }); markDirty(); render(); montrer('chantiers', a.chantiers.length - 1); },
    'edit-chantier': function (el) {
      var i = +el.dataset.i, c = state.audit.chantiers[i]; if (!c) return;
      var b = function (k, label, rows) { return '<label>' + esc(label) + '<textarea data-bind="chantiers.' + i + '.' + k + '" rows="' + (rows || 2) + '">' + esc(c[k]) + '</textarea></label>'; };
      modal(c.id + ' ' + c.titre, '<div class="form">' + (c.type === 'recurrent'
        ? '<label>Mois concernés (AAAA-MM, séparés par des virgules)<input data-mois="' + i + '" value="' + esc((c.mois || []).map(function (m) { return m.slice(0, 7); }).join(', ')) + '"></label>'
        : b('mesures', 'Mesures couvertes') + b('actions', 'Actions clés', 3) + '<div class="cols2"><label>Échéance<input data-bind="chantiers.' + i + '.echeance" value="' + esc(c.echeance) + '"></label><label>Coût estimé<select data-bind="chantiers.' + i + '.cout">' + opts([['', '—'], 'Faible', 'Moyen', 'Élevé'].concat(c.cout && ['Faible', 'Moyen', 'Élevé'].indexOf(c.cout) < 0 ? [c.cout] : []), c.cout || '') + '</select></label></div>' +
          b('indicateur', 'Indicateur de réussite') + b('justificatif', 'Justificatif / preuve de réalisation')) + '</div>',
        [{ label: 'Fermer', cls: 'primary', onClick: function () { render(); } }]);
    },
    'add-jalon': function () { var a = state.audit, n = a.jalons.length + 1; while (a.jalons.some(function (j) { return j.id === 'J' + n; })) n++; a.jalons.push({ id: 'J' + n, titre: 'Nouveau jalon', date: C.addMonths(today(), 1), chantiers: '', criteres: '' }); markDirty(); render(); montrer('jalons', a.jalons.length - 1); },
    'add-preuve': function () {
      var a = state.audit, its = a.items.filter(function (it) { return ISO.isOn(a, it) && it.retenue !== false; });
      modal('Nouvelle preuve', '<form class="form" id="f-preuve"><label>Intitulé *<input name="titre" data-sug="preuves.titre" maxlength="300"></label>' +
        '<div class="cols2"><label>Type<select name="type">' + opts(TYPES_PREUVE, 'Document') + '</select></label><label>Statut<select name="statut">' + opts(STATUTS_PREUVE, 'À collecter') + '</select></label></div>' +
        '<div class="cols2"><label>Source ou auteur<input name="source" data-sug="preuves.source" maxlength="300"></label><label>Date de collecte<input type="date" name="date"></label></div>' +
        '<label>Ce que la preuve établit<input name="etablit" data-sug="preuves.etablit" maxlength="500"></label>' +
        '<label>Mesure concernée<select name="mesure">' + opts([['', 'À relier plus tard']].concat(its.map(function (it) { return [it.id, refLabel(it) + ' ' + it.titre]; })), '') + '</select></label></form>',
        [{ label: 'Annuler', cls: 'ghost' }, { label: 'Ajouter', cls: 'primary', onClick: function () {
          var f = $('#f-preuve'), v = function (k) { return f.elements[k].value.trim(); };
          if (!v('titre')) { toast('Choisissez ou écrivez un intitulé.', 'err'); return false; }
          var p = { id: nextId(a.preuves, 'PR'), titre: v('titre'), type: v('type'), source: v('source'), statut: v('statut'), date: v('date'), etablit: v('etablit'), mesures: '', emplacement: '', commentaire: '' }, it = v('mesure') && item(v('mesure'));
          a.preuves.push(p); if (it) it.preuves = (it.preuves || []).concat([p.id]);
          markDirty(); render(); setTimeout(function () { montrer('preuves', a.preuves.length - 1); }, 0); toast(p.id + ' ajoutée au registre.');
        } }]);
    },
    'del-preuve': function (el) {
      var a = state.audit, p = a.preuves[+el.dataset.i];
      if (!p || !confirm('Supprimer la preuve ' + p.id + ' ? Elle sera retirée des points de contrôle qui la citent.')) return;
      a.preuves.splice(+el.dataset.i, 1);
      a.items.forEach(function (it) { it.preuves = (it.preuves || []).filter(function (x) { return x !== p.id; }); });
      markDirty(); render();
    },
    'add-kpi': function () {
      modal('Nouvel indicateur', '<form class="form" id="f-kpi"><label>Intitulé *<input name="nom" data-sug="kpi.nom" required maxlength="200"></label><div class="cols3"><label>Unité<input name="unite" value="%" maxlength="10"></label><label>Cible<input type="number" step="any" name="cible" value="100"></label><label>Sens<select name="sens"><option value="haut">Plus haut = mieux</option><option value="bas">Plus bas = mieux</option></select></label></div></form>',
        [{ label: 'Annuler', cls: 'ghost' }, { label: 'Ajouter', cls: 'primary', onClick: function () {
          var f = $('#f-kpi'); if (!f.nom.value.trim()) { toast('Choisissez ou écrivez un intitulé.', 'err'); return false; }
          var a = state.audit;
          a.kpis.push({ id: nextId(a.kpis, 'KPI'), nom: f.nom.value.trim(), unite: f.unite.value.trim(), cible: f.cible.value === '' ? null : +f.cible.value, sens: f.sens.value, mode: 'manuel' });
          markDirty(); render();
        } }]);
    },
    'del-kpi': function (el) {
      var a = state.audit, k = a.kpis[+el.dataset.i];
      if (!k || !confirm('Supprimer l\'indicateur ' + k.id + ' et ses mesures ?')) return;
      a.kpis.splice(+el.dataset.i, 1); a.releves = a.releves.filter(function (r) { return r.kpi !== k.id; }); markDirty(); render();
    },
    'kpi-history': function (el) {
      var a = state.audit, id = el.dataset.id;
      var rel = a.releves.map(function (r, i) { return { r: r, i: i }; }).filter(function (x) { return x.r.kpi === id; }).sort(function (x, y) { return String(x.r.date).localeCompare(String(y.r.date)); });
      modal('Historique de ' + id, rel.length ? '<table class="table"><thead><tr><th>Date</th><th>Valeur</th><th></th></tr></thead><tbody>' + rel.map(function (x) { return '<tr><td>' + esc(fmtDate(x.r.date)) + '</td><td>' + fmt(x.r.valeur) + '</td><td><button class="icon-btn" data-act="del-releve" data-i="' + x.i + '" aria-label="Supprimer">✕</button></td></tr>'; }).join('') + '</tbody></table>' : '<p class="muted">Aucune mesure.</p>');
    },
    'del-releve': function (el) { state.audit.releves.splice(+el.dataset.i, 1); markDirty(); modalEl.close(); render(); },
    'new-campaign': function () {
      var a = state.audit, ids = campaignQuestionIds(a), optIds = ISO.optActive(a).reduce(function (l, src) { return l.concat(campaignQuestionIds(a, src)); }, []), both = ids.length && optIds.length;
      if (!ids.length) { ids = optIds; }
      modal('Nouveau questionnaire', '<form class="form" id="f-camp"><label>Titre<input name="titre" value="Auto-évaluation ' + esc(a.meta.organisation) + '" maxlength="200"></label><p class="muted">' + ids.length + ' questions (une par mesure retenue). Les salariés verront environ ' + ids.filter(Q.isPublic).length + ' questions d\'usage.</p>' + (both ? '<label class="check"><input type="checkbox" name="iso"> Ajouter les ' + optIds.length + ' questions ' + ISO.optActive(a).map(function (x) { return x === 'ISO' ? 'ISO 27001' : 'NIS 2'; }).join(' et ') + '</label>' : '') + '</form>',
        [{ label: 'Annuler', cls: 'ghost' }, { label: 'Créer', cls: 'primary', onClick: function () {
          var extra = {};
          if (both && $('#f-camp').iso.checked) ids = ids.concat(optIds);
          ids.forEach(function (id) { var it = item(id); if (it.src === 'SPEC') extra[id] = it.question || it.titre; });
          var c = { id: uid('q'), auditId: a.id, titre: $('#f-camp').titre.value.trim() || 'Questionnaire', organisation: a.meta.organisation, questions: ids, extra: extra, createdAt: today(), statut: 'ouvert', reponses: [] };
          a.questionnaires.push(c); state.campaign = c.id; markDirty(); render();
        } }]);
    },
    'std-campaign': function () {
      var a = state.audit, c = a.questionnaires.filter(function (x) { return x.id === 'standard'; })[0];
      if (!campaignQuestionIds(a).length) return toast('Cet audit ne contient ni mesure ANSSI ni mesure CIS : utilisez le questionnaire dédié.');
      if (!c) {
        c = { id: 'standard', auditId: a.id, titre: 'Questionnaire standard', organisation: a.meta.organisation, questions: campaignQuestionIds(a).filter(function (id) { return id.indexOf('SPEC') !== 0; }), extra: {}, createdAt: today(), statut: 'ouvert', reponses: [] };
        a.questionnaires.push(c); markDirty();
      }
      state.campaign = c.id; render();
    },
    'opt-campaign': function (el) {
      var a = state.audit, src = el.dataset.src === 'NIS2' ? 'NIS2' : 'ISO', cid = src === 'ISO' ? 'iso27001' : 'nis2', c = a.questionnaires.filter(function (x) { return x.id === cid; })[0];
      if (!ISO.active(a, src)) { ISO.activate(a, CAT, src); markDirty(); toast((src === 'ISO' ? 'ISO 27001' : 'NIS 2') + ' ajoutée à l\'audit.'); }
      if (!c) {
        c = { id: cid, auditId: a.id, titre: 'Questionnaire ' + (src === 'ISO' ? 'ISO 27001' : 'NIS 2'), organisation: a.meta.organisation, questions: campaignQuestionIds(a, src), extra: {}, createdAt: today(), statut: 'ouvert', reponses: [] };
        a.questionnaires.push(c); markDirty();
      }
      state.campaign = c.id; render();
    },
    'sel-campaign': function (el) { state.campaign = el.dataset.id; render(); },
    'copy-link': function () {
      var i = $('#q-link'); i.select();
      (navigator.clipboard ? navigator.clipboard.writeText(i.value) : Promise.reject()).then(function () { toast('Lien copié.'); }, function () { document.execCommand('copy'); toast('Lien copié.'); });
    },
    'publish-campaign': function () {
      var c = curCampaign();
      S.api('q_publish', {}, { auditId: state.audit.id, campaignId: c.id, titre: c.titre, organisation: c.organisation,
        questions: c.questions.map(function (id) { return { id: id, texte: Q.questionText(id, item(id)), public: Q.isPublic(id) ? 'tous' : 'tech' }; }) })
        .then(function (r) { c.token = r.token; markDirty(); render(); toast('Questionnaire publié.'); }).catch(function (e) { toast(e.message, 'err'); });
    },
    'refresh-responses': function () {
      var c = curCampaign();
      var p = S.mode === 'server' && c.token ? S.api('q_responses', { campaign: c.id }).then(function (j) { return j.responses; }) : Promise.resolve(localResponses(c));
      p.then(function (list) { var n = mergeResponses(c, list); if (n) markDirty(); render(); toast(n ? n + ' nouvelle(s) réponse(s).' : 'Aucune nouvelle réponse.'); }).catch(function (e) { toast(e.message, 'err'); });
    },
    'import-responses': function () {
      var c = curCampaign();
      pickFile('.json,application/json').then(function (files) {
        return Promise.all(files.map(readJsonFile)).then(function (arr) {
          var list = [];
          arr.forEach(function (x) { (Array.isArray(x) ? x : [x]).forEach(function (r) { if (r && (!r.campaign || r.campaign === c.id || FIXED.indexOf(r.campaign) >= 0)) list.push(r); }); });
          var n = mergeResponses(c, list); if (n) markDirty(); render(); toast(n + ' réponse(s) importée(s).');
        });
      }).catch(function (e) { toast(e.message, 'err'); });
    },
    'del-campaign': function () {
      var a = state.audit, c = curCampaign();
      if (!confirm('Supprimer ce questionnaire et ses réponses ?')) return;
      a.questionnaires = a.questionnaires.filter(function (x) { return x.id !== c.id; });
      if (S.mode === 'server' && c.token) S.api('q_delete', { campaign: c.id }, {}).catch(function () {});
      state.campaign = null; markDirty(); render();
    },
    'apply-campaign': function () {
      var a = state.audit, c = curCampaign();
      if (!confirm('Générer l\'audit : les niveaux des points concernés seront remplacés par ceux issus des réponses. Continuer ?')) return;
      var agg = Q.aggregate(c.questions, c.reponses || [], a.meta.agregation || 'mediane');
      var n = Q.applyToAudit(a, c, agg, C);
      a.historique.push({ date: today(), version: '', auteur: a.meta.auditeur || '', commentaire: 'Audit généré depuis le questionnaire « ' + c.titre + ' » (' + (c.reponses || []).length + ' réponses)' });
      markDirty(); toast(n + ' point(s) de contrôle mis à jour.'); go('tableau');
    }
  };
  function curCampaign() { return state.audit.questionnaires.filter(function (c) { return c.id === state.campaign; })[0]; }

  // ---------- Événements ----------
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    var fn = ACTIONS[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && $('#drawer').classList.contains('open')) { closeDrawer(); return; }
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { toggleNav(false); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-act][tabindex]')) { e.preventDefault(); e.target.click(); }
  });
  function toggleNav(open) {
    document.body.classList.toggle('nav-open', open);
    $('#menu-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  $('#scrim').addEventListener('click', function () { if (document.body.classList.contains('nav-open')) toggleNav(false); else closeDrawer(); });

  function bindValue(el) {
    if (el.dataset.num !== undefined) return el.value === '' ? null : Number(el.value);
    return el.value;
  }
  function onInput(e) {
    var el = e.target;
    if (!state.audit) return;
    if (el.dataset.bind) {
      setPath(state.audit, el.dataset.bind, bindValue(el)); markDirty();
      var mc = /^chantiers\.(\d+)\.(statut|avancement)$/.exec(el.dataset.bind);
      if (mc && e.type === 'change') {
        var ch = C.lierSuivi(state.audit.chantiers[+mc[1]], mc[2], today());
        var ouv = state.audit.items.filter(function (x) { return x.chantier === ch.id && x.retenue !== false && !C.estRealisee(x); }).length;
        if (ch.statut === 'Fait' && ouv) toast(ch.id + ' est terminé. ' + (ouv > 1 ? ouv + ' mesures liées restent' : '1 mesure liée reste') + ' à confirmer dans leur fiche.');
      }
      if (el.dataset.bind === 'meta.nis2.type') ISO.applyProfile(state.audit);
      if (el.dataset.bind === 'meta.organisation' || el.dataset.bind === 'meta.dateAudit') updateChrome();
      if (e.type === 'change' && el.dataset.rerender !== undefined) render();
      if (state.riskId) renderRiskBox();
      return;
    }
    if (el.dataset.bindCheck) {
      setPath(state.audit, el.dataset.bindCheck, el.checked); markDirty();
      ISO.OPT.forEach(function (k) { if (el.dataset.bindCheck === 'meta.referentiels.' + k && el.checked) { ISO.activate(state.audit, CAT, k); toast('Référentiel ajouté à l\'audit.'); } });
      if (el.dataset.rerender !== undefined) render();
      return;
    }
    if (el.dataset.eblink) {
      var re = risk(state.riskId), lk = el.dataset.eblink === 'pp' ? 'pp' : 'er'; if (!re) return;
      re[lk] = re[lk].filter(function (x) { return x !== el.value; }); if (el.checked) re[lk].push(el.value);
      markDirty(); renderRiskBox(); return;
    }
    if (el.dataset.rlink !== undefined) {
      var rr = risk(state.riskId); if (!rr) return;
      rr.mesures = rr.mesures.filter(function (x) { return x !== el.value; }); if (el.checked) rr.mesures.push(el.value);
      markDirty(); renderRiskBox(); return;
    }
    var box = el.closest('[data-item]'); if (!box) return;
    if (el.dataset.soa !== undefined) {
      if (e.type !== 'change') return;
      var si = item(box.dataset.item); if (!si || si.obligatoire) return;
      si.retenue = el.value === 'Oui'; if (!si.retenue) si.allegee = false;
      markDirty(); render(); return;
    }
    if (el.dataset.ibind && el.dataset.ibind.indexOf('nonRetenu.') === 0) { var itn = item(box.dataset.item); if (itn) { itn.nonRetenu = itn.nonRetenu || {}; } }
    var it = item(box.dataset.item); if (!it) return;
    if (el.dataset.ibind) {
      setPath(it, el.dataset.ibind, bindValue(el));
      if (el.dataset.ibind === 'niveau' && e.type === 'change' && ISO.confirmLevel(it)) { markDirty(); openDrawer(it.id); return; }
      if (el.dataset.ibind === 'niveau' && e.type === 'change') {
        var c = C.compute(it);
        if (c.ecart > 0 && !it.echeance && c.delaiMois) { it.echeance = C.addMonths(state.audit.meta.dateAudit, c.delaiMois); var ec = $('[data-ibind="echeance"]', box); if (ec) ec.value = it.echeance; }
      }
    } else if (el.dataset.ibindCheck) {
      setPath(it, el.dataset.ibindCheck, el.checked);
    } else if (el.dataset.retenue !== undefined) {
      if (e.type !== 'change') return;
      it.retenue = el.value !== 'Non'; it.allegee = el.value === 'Allégée';
      markDirty(); openDrawer(it.id); return;
    } else if (el.dataset.ibindList) {
      var list = it[el.dataset.ibindList] = it[el.dataset.ibindList] || [];
      var i = list.indexOf(el.value);
      if (el.checked && i < 0) list.push(el.value); if (!el.checked && i >= 0) list.splice(i, 1);
    } else return;
    if (el.dataset.ibind === 'motifInclusion' || el.dataset.ibind === 'justification') el.classList.toggle('need', it.src === 'ISO' && !it.obligatoire && !ISO.motif(state.audit, it).trim());
    var lien = { statutAction: 'statut', avancement: 'avancement' }[el.dataset.ibind] || (el.dataset.ibindCheck === 'actionRealisee' ? 'realise' : '');
    if (lien && e.type === 'change') {
      C.lierSuivi(it, lien, today(), true); markDirty(); openDrawer(it.id);
      if (it.actionRealisee && !C.isLevel(it.niveauApres)) {
        var ds = $('#drawer details[data-s="suivi"]'); if (ds) ds.open = true;
        toast('Indiquez le niveau atteint (rubrique « Suivi de l\'action ») pour recalculer le risque.');
      }
      return;
    }
    renderCalcBox(it); markDirty();
  }
  document.addEventListener('input', function (e) { if (e.target.matches('input:not([type=checkbox]),textarea')) onInput(e); });
  document.addEventListener('change', function (e) {
    if (e.target.matches('select,input[type=checkbox],input[type=date],input[type=number]')) onInput(e);
    if (e.target.matches('[data-filter]')) { state.filters[e.target.dataset.filter] = e.target.value || undefined; render(); }
    if (e.target.matches('[data-bind^="chantiers"],[data-bind^="jalons"]')) render();
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'flt-q') {
      state.filters.q = e.target.value; clearTimeout(state.qTimer);
      state.qTimer = setTimeout(function () { render(); var i = $('#flt-q'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250);
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target.dataset && e.target.dataset.mois !== undefined && state.audit) {
      var c = state.audit.chantiers[+e.target.dataset.mois];
      c.mois = e.target.value.split(/[,;\s]+/).filter(function (x) { return /^\d{4}-\d\d$/.test(x); }).map(function (x) { return x + '-01'; });
      markDirty();
    }
  });
  function onClassif() {
    if (!state.audit) return;
    var n = $('[data-classif="niveau"]'), t = $('[data-classif="note"]'); if (!n || !t) return;
    var note = t.value.trim();
    state.audit.meta.classification = n.value && note ? n.value + ' : ' + note : (n.value || note);
    markDirty();
  }
  document.addEventListener('change', function (e) { if (e.target.dataset && e.target.dataset.classif) onClassif(); });
  document.addEventListener('input', function (e) { if (e.target.dataset && e.target.dataset.classif === 'note') onClassif(); });
  document.addEventListener('submit', function (e) {
    var f = e.target;
    e.preventDefault();
    if (f.dataset.kpi) {
      var v = f.valeur.value; if (v === '') return;
      state.audit.releves.push({ kpi: f.dataset.kpi, date: f.date.value || today(), valeur: Number(v) });
      markDirty(); render(); toast('Mesure ajoutée.');
    }
  });

  $('#btn-xlsx').addEventListener('click', function () { if (state.audit) exportXlsx(); });
  $('#btn-json').addEventListener('click', function () { if (state.audit) exportJson(); });
  $('#btn-print').addEventListener('click', function () { if (state.audit) window.print(); });
  $('#btn-audits').addEventListener('click', function () { go('audits'); });
  $('#menu-toggle').addEventListener('click', function () { toggleNav(!document.body.classList.contains('nav-open')); });
  $('#lb-close').addEventListener('click', function () { $('#local-banner').hidden = true; S.prefs.set('bannerClosed', true); });
  window.addEventListener('hashchange', route);
  window.addEventListener('beforeunload', function (e) { if ($('#save-state').dataset.state === 'pending') { save(); e.preventDefault(); e.returnValue = ''; } });

  function chartTheme() {
    if (!window.Chart) return;
    window.Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
    var cs = getComputedStyle(document.documentElement);
    window.Chart.defaults.color = cs.getPropertyValue('--ink-2').trim() || '#4A5560';
    window.Chart.defaults.borderColor = cs.getPropertyValue('--grid').trim() || 'rgba(0,0,0,.08)';
    if (window.Chart.defaults.scales && window.Chart.defaults.scales.radialLinear) window.Chart.defaults.scales.radialLinear.ticks.color = window.Chart.defaults.color;
  }
  chartTheme();
  document.addEventListener('ssi:theme', function (e) {
    chartTheme(); if (!state.audit && state.view !== 'audits') return;
    var an = window.Chart ? window.Chart.defaults.animation : null, y = window.scrollY;
    if (window.Chart) window.Chart.defaults.animation = false; // la page doit être complète avant l'impression
    render(); if (window.Chart) window.Chart.defaults.animation = an;
    if (!e.detail.impression) window.scrollTo(0, y);
  });

  // ---------- Démarrage ----------
  S.init().then(function () {
    var badgeEl = $('#mode-badge');
    badgeEl.textContent = S.mode === 'server' ? 'Mode serveur' : 'Mode local';
    badgeEl.dataset.mode = S.mode;
    $('#top-mode').textContent = S.mode === 'server' ? 'Serveur' : 'Local';
    $('#top-mode').dataset.mode = S.mode;
    $('#top-mode').title = S.mode === 'server' ? 'Mode serveur : base SQLite' : 'Mode local : données dans ce navigateur';
    if (S.mode === 'local' && !S.prefs.get('bannerClosed', false)) $('#local-banner').hidden = false;
    if (S.mode === 'server' && S.authEnabled) $('#btn-logout').hidden = false;
    var cur = S.prefs.get('current', null);
    return cur ? openAudit(cur).catch(function () { S.prefs.set('current', null); }) : null;
  }).then(route).catch(function (e) { main.innerHTML = '<div class="card err">Impossible de démarrer : ' + esc(e.message) + '</div>'; });
})();
