/* Tests du moteur de calcul : node tests/calc.test.js
 * Le jeu Global Green est comparé aux valeurs calculées par la matrice Excel d'origine
 * (tests/fixtures/globalgreen-attendu.json) : chaque point de contrôle et la synthèse. */
'use strict';
const assert = require('assert');
const path = require('path');
const root = path.join(__dirname, '..');
const C = require(path.join(root, 'assets', 'js', 'calc.js'));
['catalog-data.js', 'catalog.js', 'questions.js', 'demo-globalgreen.js'].forEach((f) => require(path.join(root, 'assets', 'data', f)));
const attendu = require(path.join(__dirname, 'fixtures', 'globalgreen-attendu.json'));
const demo = globalThis.SSI_DEMO;
// La matrice v1.3 marque « Non » dans la colonne Retenue les mesures ANSSI 19, 26 et 27, retenues en réalité sous forme
// allégée (corrigé dans la démo). Pour comparer aux valeurs calculées par Excel, on rétablit la colonne d'origine.
const ALLEGEES = ['ANSSI-19', 'ANSSI-26', 'ANSSI-27'];
const matrice = JSON.parse(JSON.stringify(demo));
matrice.items.forEach((it) => { if (ALLEGEES.includes(it.id)) { it.retenue = false; it.allegee = false; } });

let n = 0;
function t(name, fn) { fn(); n++; console.log('ok', n, '-', name); }
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg} : attendu ${b}, obtenu ${a}`);

t('vraisemblance', () => {
  assert.deepStrictEqual([0, 1, 2, 3, 4, 5].map(C.vraisemblance), [4, 3, 2, 1, 1, 1]);
  assert.strictEqual(C.vraisemblance(null), null);
});
t('écart borné à 0', () => {
  assert.strictEqual(C.ecart(1, 3), 2);
  assert.strictEqual(C.ecart(4, 3), 0);
  assert.strictEqual(C.ecart(null, 3), null);
});
t('seuils de priorité', () => {
  assert.deepStrictEqual([16, 12, 11, 8, 7, 1, 0].map(C.priorite), ['P1', 'P1', 'P2', 'P2', 'P3', 'P3', 'OK']);
});
t('niveaux de risque', () => {
  assert.deepStrictEqual([16, 12, 11, 8, 7, 4, 3, 1].map(C.niveauRisque),
    ['Critique', 'Critique', 'Élevé', 'Élevé', 'Moyen', 'Moyen', 'Faible', 'Faible']);
});
t('point de contrôle complet', () => {
  const r = C.compute({ niveau: 0, cible: 4, gravite: 'Critique' });
  assert.deepStrictEqual([r.ecart, r.criticite, r.priorite, r.delaiMois, r.risqueInitial, r.risqueActuel, r.risqueApres],
    [4, 16, 'P1', 3, 16, 16, 4]);
});
t('risque actuel recalculé seulement quand l\'action est réalisée', () => {
  assert.strictEqual(C.compute({ niveau: 1, cible: 3, gravite: 'Élevé', actionRealisee: true, niveauApres: 3 }).risqueActuel, 3);
  assert.strictEqual(C.compute({ niveau: 1, cible: 3, gravite: 'Élevé', actionRealisee: false, niveauApres: 3 }).risqueActuel, 9);
});
t('mesure non retenue : ni écart ni priorité, risque toujours coté', () => {
  const r = C.compute({ niveau: 0, cible: 3, gravite: 'Moyen', retenue: false });
  assert.deepStrictEqual([r.ecart, r.criticite, r.priorite, r.risqueInitial, r.risqueApres], [null, null, 'Non retenue', 8, 2]);
});
t('catalogue : 42 mesures ANSSI et 20 recommandations CIS, avec une question chacune', () => {
  const cat = globalThis.SSI_CATALOG;
  assert.strictEqual(cat.ANSSI.length, 42);
  assert.strictEqual(cat.CIS.length, 20);
  cat.ANSSI.concat(cat.CIS).forEach((m) => {
    assert.ok(C.POIDS[m.gravite], m.id + ' gravité');
    assert.ok(C.isLevel(m.cible), m.id + ' cible');
    assert.ok(globalThis.SSI_QUESTIONS.items[m.id], m.id + ' question');
  });
});

t('Global Green : 88 points de contrôle sur 88 identiques à la matrice Excel', () => {
  assert.strictEqual(matrice.items.length, 88);
  matrice.items.forEach((it) => {
    const r = C.compute(it), e = attendu.points[it.id];
    ['ecart', 'criticite', 'risqueInitial', 'risqueActuel', 'risqueApres'].forEach((k) => assert.strictEqual(r[k], e[k], `${it.id} ${k}`));
    assert.strictEqual(r.priorite, e.priorite, `${it.id} priorité`);
  });
});

t('Global Green : indicateurs clés de la synthèse', () => {
  const s = C.summary(matrice), A = s.parSource.ANSSI, K = s.parSource.CIS, y = attendu.synthese;
  const pair = (label, a, b) => { near(a, y[label][0], label + ' ANSSI'); near(b, y[label][1], label + ' CIS'); };
  pair('Mesures encadrées par une règle écrite (Oui)', A.regleOui, K.regleOui);
  pair('Niveau de capacité actuel moyen (COBIT /5)', A.niveau, K.niveau);
  pair('Niveau cible moyen (COBIT /5)', A.cible, K.cible);
  pair('Taux d\'atteinte de la cible (actuel / cible)', A.tauxAtteinte, K.tauxAtteinte);
  pair('Mesures au niveau 0 (Incomplet)', A.niveau0, K.niveau0);
  pair('Priorités P1 (critiques)', A.P1, K.P1);
  pair('Priorités P2 (importantes)', A.P2, K.P2);
  pair('Priorités P3 (à planifier)', A.P3, K.P3);
  near((A.niveau + K.niveau) / 2, y['Niveau de capacité actuel moyen (COBIT /5)'][2], 'niveau global');
  assert.deepStrictEqual([A.nonRetenus, K.nonRetenus, s.parSource.SPEC.actions.retenues], [5, 1, 26]);
});

t('Global Green : niveaux par domaine, par thème et par logiciel', () => {
  const s = C.summary(matrice), y = attendu.synthese;
  let vus = 0;
  s.parDomaine.forEach((d) => {
    const e = y[d.domaine];
    if (!e) return;
    vus++;
    assert.strictEqual(d.retenus, e[0], d.domaine);
    near(d.niveau, e[1], d.domaine + ' niveau');
    near(d.cible, e[2], d.domaine + ' cible');
  });
  assert.strictEqual(vus, 10 + 6 + 7);
});

t('Global Green : évolution du risque, DICT et méthodes', () => {
  const s = C.summary(matrice), y = attendu.synthese;
  ['Critique', 'Élevé', 'Moyen', 'Faible'].forEach((k) => {
    assert.deepStrictEqual([s.classesRisque.initial[k] || 0, s.classesRisque.actuel[k] || 0, s.classesRisque.apres[k] || 0], y[k], k);
  });
  assert.strictEqual(s.risque.points, 88);
  near(s.risque.initial / s.risque.points, 9.943181818181818, 'score moyen initial');
  near(s.risque.apres / s.risque.points, 2.727272727272727, 'score moyen prévisionnel');
  const dict = { D: [17, 5, 3, 6], I: [31, 9, 6, 15], C: [35, 18, 5, 20], T: [11, 1, 2, 4] };
  Object.keys(dict).forEach((k) => assert.deepStrictEqual([s.dict[k].anssi, s.dict[k].cis, s.dict[k].P1, s.dict[k].P2], dict[k], 'DICT ' + k));
  ['Examen documentaire', 'Entretien', 'Questionnaire', 'Observation', 'Test de contrôle', 'Échantillonnage', 'Analyse', 'Recalcul'].forEach((m) => {
    assert.deepStrictEqual(['ANSSI', 'CIS', 'SPEC'].map((src) => s.parSource[src].methodes[m] || 0), y[m], m);
  });
});

t('Global Green (démo corrigée) : ANSSI 19, 26 et 27 retenues sous forme allégée', () => {
  ALLEGEES.forEach((id) => {
    const it = demo.items.find((x) => x.id === id), r = C.compute(it);
    assert.ok(it.retenue && it.allegee, id);
    assert.deepStrictEqual([r.ecart, r.criticite, r.priorite], [3, 6, 'P3'], id);
  });
  const A = C.summary(demo).parSource.ANSSI;
  assert.deepStrictEqual([A.retenus, A.nonRetenus, A.P1, A.P2, A.P3, A.niveau0], [40, 2, 5, 16, 19, 34]);
  near(A.niveau, 6 / 40, 'niveau moyen ANSSI');
});

t('atteinte des KPI', () => {
  assert.strictEqual(C.kpiAtteinte(50, 100, 'haut'), 50);
  assert.strictEqual(C.kpiAtteinte(120, 100, 'haut'), 100);
  assert.strictEqual(C.kpiAtteinte(3, 5, 'bas'), 100);
  assert.strictEqual(C.kpiAtteinte(10, 5, 'bas'), 50);
});

// ---------- ISO 27001 et ISO 27005 ----------
globalThis.SSICalc = C;
require(path.join(root, 'assets', 'data', 'catalog-iso.js'));
require(path.join(root, 'assets', 'data', 'scenarios.js'));
const ISO = require(path.join(root, 'assets', 'js', 'iso.js'));
const CAT = globalThis.SSI_CATALOG;
const copie = () => { const a = JSON.parse(JSON.stringify(demo)); a.risques = []; return a; };

t('ISO 27001 : 25 exigences et 93 mesures (37, 8, 14, 34), numérotation continue', () => {
  const cl = CAT.ISO.filter((m) => m.obligatoire), an = CAT.ISO.filter((m) => !m.obligatoire);
  assert.strictEqual(cl.length, 25);
  [[5, 37], [6, 8], [7, 14], [8, 34]].forEach(([theme, nb]) => {
    assert.deepStrictEqual(an.map((m) => m.ref).filter((x) => x.startsWith(`A.${theme}.`)), Array.from({ length: nb }, (_, i) => `A.${theme}.${i + 1}`));
  });
  assert.strictEqual(new Set(CAT.ISO.map((m) => m.id)).size, 118);
});
t('ISO 27001 : chaque point a une gravité, une question et des liens valides', () => {
  const ids = new Set(CAT.ANSSI.concat(CAT.CIS).map((m) => m.id));
  CAT.ISO.forEach((m) => {
    assert.ok(C.POIDS[m.gravite], m.id); assert.ok(m.titre && m.attendus && m.domaine, m.id);
    assert.ok(/^[A-Za-z0-9_-]{2,64}$/.test(m.id), m.id); assert.ok(globalThis.SSI_QUESTIONS.items[m.id].texte.endsWith('?'), m.id);
    CAT.ISO_LIENS[m.id].forEach((x) => assert.ok(ids.has(x), `${m.id} -> ${x}`));
  });
  const vus = new Set(Object.values(CAT.ISO_LIENS).flat());
  assert.deepStrictEqual([...ids].filter((x) => x.startsWith('ANSSI') && !vus.has(x)), []);
});
t('Scénarios types : mesures liées existantes', () => {
  const ids = new Set(CAT.ANSSI.concat(CAT.CIS, CAT.ISO).map((m) => m.id));
  globalThis.SSI_SCENARIOS.forEach((x) => { assert.ok(x.gravite >= 1 && x.gravite <= 4); x.mesures.forEach((m) => assert.ok(ids.has(m), `${x.modele} -> ${m}`)); });
});
t('ISO 27001 non activée : la synthèse Global Green ne change pas', () => {
  const a = copie(); assert.deepStrictEqual(C.summary(ISO.scoped(a, 'tous')), C.summary(demo));
});
t('reprise : niveau le plus faible, sans double compte, sans écraser l\'évaluation de l\'auditeur', () => {
  const a = copie(), avant = C.summary(demo);
  assert.strictEqual(ISO.activate(a, CAT), 118); assert.strictEqual(ISO.activate(a, CAT), 0);
  const it = (id) => a.items.find((x) => x.id === id);
  it('ISO-A08-13').niveau = 4;
  it('ANSSI-06').niveau = 2; it('ANSSI-08').niveau = 1; it('ANSSI-06').retenue = it('ANSSI-08').retenue = true;
  ISO.inherit(a, CAT);
  assert.strictEqual(it('ISO-A08-13').niveau, 4); assert.ok(!it('ISO-A08-13').reprisDe);
  assert.strictEqual(it('ISO-A05-16').niveau, 1); assert.deepStrictEqual(it('ISO-A05-16').reprisDe, ['ANSSI-08', 'ANSSI-06']);
  assert.strictEqual(it('ISO-A05-12').fiabilite, 'Présomption');
  assert.strictEqual(it('ISO-A05-01').niveau, null);
  const constat = it('ISO-A05-16').constat; ISO.inherit(a, CAT); assert.strictEqual(it('ISO-A05-16').constat, constat);
  const reprises = a.items.filter((x) => x.reprisDe).length;
  assert.strictEqual(C.summary(ISO.scoped(a, 'tous')).retenus, avant.retenus + 118 - reprises);
  assert.strictEqual(C.summary(ISO.scoped(a, 'hyg')).retenus, avant.retenus);
  assert.strictEqual(C.summary(ISO.scoped(a, 'iso')).retenus, 118);
  ISO.confirmLevel(it('ISO-A05-16')); assert.ok(!it('ISO-A05-16').reprisDe && !it('ISO-A05-16').constat);
});
t('déclaration d\'applicabilité : statuts et justifications', () => {
  const a = copie(); ISO.activate(a, CAT);
  const it = (id) => a.items.find((x) => x.id === id);
  it('ISO-A08-28').retenue = false; it('ISO-A08-25').retenue = false; it('ISO-A08-25').justification = 'Aucun développement';
  it('ISO-A08-13').niveau = 3; it('ISO-A08-07').niveau = 1; it('ISO-A08-08').niveau = 0;
  a.risques.push(ISO.newRisk(a, globalThis.SSI_SCENARIOS[0]));
  const s = ISO.soa(a);
  assert.deepStrictEqual([s.mesures, s.applicables, s.exclues, s.enPlace, s.partielles, s.absentes], [93, 91, 2, 1, 1, 1]);
  assert.strictEqual(ISO.motif(a, it('ISO-A08-13')), 'Traitement des risques R-01');
  assert.strictEqual(s.sansJustification, 93 - 1 - 4);
});
t('risque ISO 27005 : cotation, traitement, résiduel et acceptation', () => {
  const pt = (id, niveau, cible) => ({ id, src: 'ANSSI', num: 1, niveau, cible, gravite: 'Élevé' });
  const a = { meta: { referentiels: { ANSSI: true } }, items: [pt('ANSSI-01', 0, 3), pt('ANSSI-02', 1, 3)], risques: [] };
  const r = Object.assign(ISO.newRisk(a), { gravite: 4, mesures: ['ANSSI-01', 'ANSSI-02', 'ISO-A05-01'] });
  const k = () => ISO.computeRisk(a, r);
  assert.deepStrictEqual([k().score, k().niveau, k().decision, k().residuel], [16, 'Critique', 'À traiter', null]);
  r.option = 'Réduire'; assert.deepStrictEqual([k().residuel, k().decision], [4, 'En traitement']);
  a.meta.seuilRisque = 3; assert.strictEqual(k().decision, 'Acceptation requise');
  r.acceptePar = 'Direction'; assert.strictEqual(k().decision, 'Accepté');
  r.option = 'Conserver'; r.acceptePar = ''; assert.deepStrictEqual([k().residuel, k().decision], [16, 'Acceptation requise']);
  r.option = 'Partager'; r.graviteResiduelle = 2; assert.strictEqual(k().residuel, 8);
  r.option = 'Éviter'; assert.deepStrictEqual([k().residuel, k().decision], [null, 'Évité']);
  r.option = ''; r.vraisemblance = 1; r.gravite = 1; assert.strictEqual(k().decision, 'Acceptable');
  r.gravite = null; assert.strictEqual(k().decision, 'Non coté');
});

require(path.join(root, 'assets', 'data', 'catalog-nis2.js'));
t('NIS 2 : 5 obligations et 20 objectifs, liens et questions valides', () => {
  const ids = new Set(CAT.ANSSI.concat(CAT.CIS, CAT.ISO).map((m) => m.id));
  assert.deepStrictEqual([CAT.NIS2.length, CAT.NIS2.filter((m) => /^OS /.test(m.ref)).length, CAT.NIS2.filter((m) => m.essentiel).map((m) => m.ref).join()], [25, 20, 'OS 16,OS 17,OS 18,OS 19,OS 20']);
  CAT.NIS2.forEach((m) => { assert.ok(C.POIDS[m.gravite] && globalThis.SSI_QUESTIONS.items[m.id].texte.endsWith('?'), m.id); CAT.LIENS[m.id].forEach((x) => assert.ok(ids.has(x), `${m.id} -> ${x}`)); });
});
t('NIS 2 : orientation selon le secteur et la taille', () => {
  const o = (secteur, taille) => (ISO.orientation({ secteur, taille }) || {}).type;
  assert.deepStrictEqual([o('annexe1', 'grande'), o('annexe1', 'moyenne'), o('annexe2', 'grande'), o('annexe2', 'moyenne'), o('annexe2', 'petite'), o('autre', 'grande'), o('numerique', 'petite'), o('annexe1', '')],
    ['EE', 'EI', 'EI', 'EI', 'hors', 'hors', '', undefined]);
});
t('NIS 2 : profil, reprise et absence de double compte avec l\'ISO 27001', () => {
  const a = copie(); ISO.activate(a, CAT); ISO.inherit(a, CAT, 'ISO'); ISO.activate(a, CAT, 'NIS2'); ISO.inherit(a, CAT, 'NIS2');
  const nis = () => a.items.filter((x) => x.src === 'NIS2' && x.retenue !== false).length;
  assert.strictEqual(nis(), 20); a.meta.nis2 = { type: 'EE' }; ISO.applyProfile(a); assert.strictEqual(nis(), 25); a.meta.nis2 = {}; ISO.applyProfile(a); assert.strictEqual(nis(), 20);
  const os13 = a.items.find((x) => x.id === 'NIS2-OS13'); assert.deepStrictEqual(os13.reprisDe, ['ANSSI-37']);
  assert.strictEqual(C.summary(ISO.scoped(a, 'hyg')).retenus, C.summary(demo).retenus);
  assert.strictEqual(C.summary(ISO.scoped(a, 'nis2')).retenus, 20);
  assert.strictEqual(ISO.scoped(a, 'tous').items.filter((x) => x.src === 'NIS2' && x.reprisDe).length, 0);
});
t('catalogue générique : aucune référence au cas d\'étude', () => {
  assert.ok(!/Global ?Green|EBP|Chargé du SI/i.test(JSON.stringify([CAT.ANSSI, CAT.CIS, CAT.ISO, CAT.NIS2])));
});

const EB = globalThis.SSIEBIOS = require(path.join(root, 'assets', 'js', 'ebios.js'));
t('EBIOS RM : pertinence, niveau de menace et zones', () => {
  assert.deepStrictEqual([[3, 3, 3], [2, 2, 2], [1, 1, 1]].map((x) => EB.pertinence({ motivation: x[0], ressources: x[1], activite: x[2] })), ['Élevée', 'Moyenne', 'Faible']);
  const z = (dependance, penetration, maturite, confiance) => EB.zone({ dependance, penetration, maturite, confiance });
  assert.deepStrictEqual([z(4, 4, 2, 3), z(3, 3, 3, 3), z(2, 1, 2, 2), z(1, 1, 4, 4), z(4, 4, 2, null)], ['Danger', 'Contrôle', 'Veille', 'Hors périmètre', null]);
});
t('EBIOS RM : contenu type, gravité des événements redoutés, retour à l\'ISO 27005 sans perte', () => {
  const a = copie(); a.meta.methodeRisque = 'ebios'; EB.normalize(a);
  assert.strictEqual(EB.depart(a, ISO, globalThis.SSI_SCENARIOS), 8); assert.strictEqual(EB.depart(a, ISO, globalThis.SSI_SCENARIOS), 0);
  assert.deepStrictEqual(EB.avancement(a), [false, true, true, true, false]); a.ebios.cadre.objet = 'Site de Lyon'; assert.strictEqual(EB.avancement(a)[0], true);
  const r = a.risques[0]; r.gravite = null; r.er = ['ER-03']; assert.strictEqual(ISO.computeRisk(a, r).gravite, 3); r.er.push('ER-01'); assert.strictEqual(ISO.computeRisk(a, r).gravite, 4);
  EB.remove(a, 'evenements', 'ER-01'); assert.strictEqual(ISO.computeRisk(a, r).gravite, 3);
  a.meta.methodeRisque = 'iso27005'; assert.strictEqual(ISO.computeRisk(a, r).gravite, null); r.gravite = 2; assert.strictEqual(ISO.computeRisk(a, r).gravite, 2);
  assert.strictEqual(a.risques.length, 8); assert.strictEqual(a.ebios.couples.length, 5);
});
t('EBIOS RM : données importées invalides écartées', () => {
  const a = { meta: { methodeRisque: 'x' }, risques: [{ id: 'R-01', sr: '<b>', er: 'x', mode: 3 }], ebios: { valeurs: [{ id: '"><img>' }, { id: 'VM-01', nom: 5 }], evenements: [{ id: 'ER-01', gravite: 9 }], parties: 'x' } };
  EB.normalize(a); assert.strictEqual(a.meta.methodeRisque, 'iso27005');
  assert.deepStrictEqual([a.ebios.valeurs.length, a.ebios.valeurs[0].nom, a.ebios.evenements[0].gravite, a.ebios.parties, a.risques[0].sr, a.risques[0].er], [1, '', null, [], '', []]);
});

require(path.join(root, 'assets', 'data', 'suggestions.js'));
t('listes de propositions : ni doublon, ni séparateur dans un choix multiple', () => {
  Object.entries(globalThis.SSI_SUGGESTIONS).forEach(([k, l]) => {
    assert.strictEqual(new Set(l).size, l.length, k); assert.ok(l.length > 2, k);
    if (l[0] === '+') assert.ok(l.every((x) => !x.includes(';')), k);
  });
});

t('suivi : statut, avancement et réalisation restent d\'accord', () => {
  const L = C.lierSuivi, c = { statut: 'Fait', avancement: 0 };
  L(c, 'statut', '2026-12-24'); assert.deepStrictEqual([c.avancement, c.dateRealisation], [100, '2026-12-24']);
  c.avancement = 40; L(c, 'avancement'); assert.deepStrictEqual([c.statut, c.dateRealisation], ['En cours', '']);
  c.avancement = 0; L(c, 'avancement'); assert.strictEqual(c.statut, 'À faire');
  c.statut = 'En cours'; L(c, 'statut'); assert.strictEqual(c.avancement, 50);
  c.avancement = 30; L(c, 'statut'); assert.strictEqual(c.avancement, 30);
  const m = { statutAction: 'À faire', actionRealisee: true, avancement: 0 };
  L(m, 'realise', '2026-12-24', true); assert.deepStrictEqual([m.statutAction, m.avancement, m.actionRealisee], ['Fait', 100, true]);
  m.avancement = 25; L(m, 'avancement', '', true); assert.deepStrictEqual([m.statutAction, m.actionRealisee], ['En cours', false]);
});

t('simulateur : du niveau actuel jusqu\'à la fin du plan, sans modifier l\'audit', () => {
  const it = (id, niveau, cible, gravite) => ({ id, src: 'ANSSI', niveau, cible, gravite, retenue: true });
  const a = { meta: {}, items: [it('B', 1, 3, 'Moyen'), it('A', 0, 4, 'Critique'), it('C', 3, 3, 'Faible')] }, avant = JSON.stringify(a), p = C.projection(a), s = C.summary(a);
  assert.deepStrictEqual(p.map((x) => x.id), [null, 'A', 'B']); assert.strictEqual(JSON.stringify(a), avant);
  const f = p[p.length - 1], moy = (k) => a.items.reduce((t, i) => t + C.compute(i)[k], 0) / 3;
  assert.ok(Math.abs(p[0].risque - moy('risqueActuel')) < 1e-9 && Math.abs(f.risque - moy('risqueApres')) < 1e-9); assert.ok(Math.abs(f.maturite - 10 / 3) < 1e-9);
  Object.keys(f.classes).forEach((k) => { assert.strictEqual(p[0].classes[k], s.classesRisque.actuel[k] || 0); assert.strictEqual(f.classes[k], s.classesRisque.apres[k] || 0); });
  p.forEach((x, i) => assert.ok(!i || x.risque <= p[i - 1].risque));
});

t('cartes des risques : déplacer un numéro recote le risque', () => {
  const a = { meta: { referentiels: {} }, items: [{ id: 'ANSSI-01', src: 'ANSSI', niveau: 0, cible: 3, gravite: 'Critique', retenue: true }], risques: [] };
  const r = ISO.newRisk(a, { gravite: 4, mesures: ['ANSSI-01'] }); a.risques.push(r); const k = () => ISO.computeRisk(a, r);
  assert.deepStrictEqual([k().gravite, k().vraisemblance], [4, 4]);
  assert.ok(!ISO.placer(a, r, 'actuel', 4, 4).ok);
  assert.ok(ISO.placer(a, r, 'actuel', 3, 2).ok); assert.deepStrictEqual([r.gravite, r.vraisemblance, k().score], [3, 2, 6]);
  assert.ok(ISO.placer(a, r, 'actuel', 3, 4).ok); assert.strictEqual(r.vraisemblance, null);
  assert.ok(!ISO.placer(a, r, 'residuel', 4, 1).ok); assert.strictEqual(r.option, '');
  assert.ok(ISO.placer(a, r, 'residuel', 3, 2).ok); assert.deepStrictEqual([r.option, k().residuel], ['Réduire', 6]);
  ISO.placer(a, r, 'residuel', 3, 1); assert.strictEqual(r.vraisemblanceResiduelle, null);
  ISO.placer(a, r, 'residuel', 2, 3); ISO.placer(a, r, 'actuel', 1, 2); assert.ok(k().graviteResiduelle <= 1 && k().vraisemblanceResiduelle <= 2);
  r.option = 'Conserver'; assert.ok(!ISO.placer(a, r, 'residuel', 1, 1).ok);
});

t('pages : tous les fichiers portent le même numéro de version', () => {
  const v = new Set();
  ['index.html', 'questionnaire.html', 'mentions-legales.html', 'login.php'].forEach((f) => {
    const refs = require('fs').readFileSync(path.join(root, f), 'utf8').match(/(?:src|href)="assets\/(?:js|css|data|vendor)\/[^"]+"/g);
    refs.forEach((r) => { const m = /\?v=([\d.]+)"$/.exec(r); assert.ok(m, f + ' ' + r); v.add(m[1]); });
  });
  assert.strictEqual(v.size, 1);
});

console.log(`\n${n} tests réussis.`);
