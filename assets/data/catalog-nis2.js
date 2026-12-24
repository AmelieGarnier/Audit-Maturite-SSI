/* SSI Audit — Préparation à NIS 2 : obligations de la directive (UE) 2022/2555 et 20 objectifs de sécurité du
 * référentiel ReCyF de l'ANSSI (version de travail 2.5 du 17 mars 2026). Contenu résumé et reformulé.
 * État du droit au 24 décembre 2026 : loi de transposition adoptée le 15 décembre 2026, promulgation, décrets et
 * référentiel définitif à venir. À mettre à jour à leur publication.
 *
 * Ligne : [réf., domaine, intitulé, question, gravité, DICT, public, mesures liées, attendus, réservé aux entités essentielles]
 *   liens : « A37 » = ANSSI 37 · « C05 » = CIS C05 · « I8.13 » = ISO A.8.13 (correspondances proposées par l'outil) */
(function (root) {
  'use strict';
  var D = 'Obligations de la directive', G = 'Gouvernance', P = 'Protection', F = 'Défense', R = 'Résilience';
  var ROWS = [
    ['Art. 3', D, 'Se déclarer auprès de l\'autorité et tenir ses informations à jour', 'L\'organisation est-elle prête à se déclarer auprès de l\'ANSSI (activité, contacts, adresses IP) et à signaler ses changements ?', 'M', 'T', 't', '', 'Fiche d\'enregistrement préparée, responsable désigné', 0],
    ['Art. 20.1', D, 'Faire approuver et superviser les mesures par la direction', 'La direction approuve-t-elle les mesures de cybersécurité et en suit-elle l\'application ?', 'C', 'DICT', 't', 'I5.4', 'Décision ou compte rendu de direction', 0],
    ['Art. 20.2', D, 'Former la direction à la cybersécurité', 'Les dirigeants ont-ils suivi une formation à la cybersécurité ?', 'E', 'DICT', 't', '', 'Attestations de formation des dirigeants', 0],
    ['Art. 23.4 a', D, 'Donner l\'alerte dans les 24 heures', 'Saurait-on reconnaître un incident important et alerter l\'autorité en moins de 24 heures ?', 'C', 'DICT', 't', 'A40 I5.5', 'Critères d\'incident important, contacts du CSIRT, astreinte', 0],
    ['Art. 23.4 b-d', D, 'Notifier sous 72 heures et remettre un rapport final sous un mois', 'Les modèles et responsables de la notification à 72 heures et du rapport final sont-ils prêts ?', 'E', 'DICT', 't', 'I5.26 I5.27', 'Modèles de notification et de rapport', 0],
    ['OS 1', G, 'Recenser les systèmes d\'information', 'Existe-t-il une liste à jour des activités, des services et des systèmes qui les font fonctionner, avec un responsable pour chacun ?', 'E', 'DICT', 't', 'A04 I5.9', 'Liste des activités et systèmes, revue chaque année', 0],
    ['OS 2', G, 'Mettre en place un cadre de gouvernance', 'Une politique de sécurité approuvée par la direction est-elle appliquée et revue chaque année ?', 'E', 'DICT', 't', 'A39 I5.1 I5.2', 'PSSI approuvée, analyse de conformité et plan d\'action. Entités essentielles : point de contact dédié à l\'ANSSI', 0],
    ['OS 3', G, 'Maîtriser l\'écosystème', 'Les prestataires et les interconnexions sont-ils recensés, avec des clauses de sécurité et des contrôles ?', 'C', 'DICT', 't', 'A03 I5.19 I5.20 I5.22', 'Cartographie des prestataires, contacts, clauses, contrôles périodiques', 0],
    ['OS 4', G, 'Intégrer la sécurité dans la gestion des ressources humaines', 'Avez-vous signé une charte informatique et suivi une sensibilisation à la sécurité ?', 'E', 'DIC', 's', 'A01 A02 A06 I6.3', 'Charte, sensibilisation continue, procédure d\'arrivée et de départ, formation des profils numériques. Entités essentielles : clauses dans les contrats de travail', 0],
    ['OS 5', P, 'Maîtriser les systèmes d\'information', 'Les systèmes sont-ils cartographiés, maintenus dans des versions suivies et corrigés rapidement ?', 'C', 'DIC', 't', 'A04 A34 A35 I8.8', 'Cartographie, veille, correctifs des systèmes exposés. Entités essentielles : procédure et correctifs sur l\'ensemble', 0],
    ['OS 6', P, 'Maîtriser les accès physiques', 'L\'accès aux locaux est-il contrôlé et les visiteurs accompagnés ?', 'M', 'DC', 's', 'A26 I7.2', 'Registre des visiteurs, badges. Entités essentielles : protection physique renforcée et droits au strict besoin', 0],
    ['OS 7', P, 'Sécuriser l\'architecture', 'Le réseau est-il cloisonné et filtré, avec des règles revues chaque année ?', 'E', 'DIC', 't', 'A19 A22 A23 I8.20 I8.22', 'Schéma, règles de pare-feu revues. Entités essentielles : cloisonnement par système et passerelles', 0],
    ['OS 8', P, 'Sécuriser les accès distants', 'Les connexions à distance sont-elles chiffrées et authentifiées ?', 'C', 'IC', 't', 'A32 I6.7', 'VPN ou accès chiffré. Entités essentielles : double authentification et chiffrement des postes nomades', 0],
    ['OS 9', P, 'Protéger les systèmes contre les codes malveillants', 'Seuls les appareils autorisés sont-ils connectés, avec une protection contre les logiciels malveillants ?', 'C', 'DIC', 't', 'A07 A14 A15 I8.7', 'Liste des matériels autorisés, supports amovibles limités, protection des postes. Entités essentielles : pas d\'appareils personnels', 0],
    ['OS 10', P, 'Gérer les identités et les accès', 'Chacun a-t-il un compte individuel, avec des droits limités et revus chaque année ?', 'E', 'ICT', 's', 'A08 A09 A10 A12 I5.16 I5.18', 'Comptes nominatifs, comptes inutiles désactivés, revue annuelle des droits', 0],
    ['OS 11', P, 'Maîtriser l\'administration', 'Les tâches d\'administration utilisent-elles des comptes dédiés, réservés à des personnes autorisées ?', 'C', 'ICT', 't', 'A05 A29 I8.2', 'Comptes d\'administration dédiés. Entités essentielles : liste des comptes, protection des annuaires, revue annuelle', 0],
    ['OS 12', F, 'Identifier les incidents de sécurité et y réagir', 'Les événements de sécurité signalés sont-ils analysés et qualifiés ?', 'C', 'DICT', 't', 'A40 I5.25 I5.26', 'Analyse et qualification des événements. Entités essentielles : procédure, collecte des signalements, analyse des causes, preuves', 0],
    ['OS 13', R, 'Assurer la continuité et la reprise d\'activité', 'Les sauvegardes sont-elles protégées et leur restauration testée au moins une fois par an ?', 'C', 'DI', 't', 'A37 I8.13 I5.30', 'Sauvegardes isolées, test annuel. Entités essentielles : durées maximales d\'interruption, plans de continuité et de reprise', 0],
    ['OS 14', R, 'Réagir aux crises d\'origine cyber', 'En cas de cyberattaque majeure, une procédure et des contacts imprimés sont-ils prêts ?', 'E', 'DICT', 't', 'I5.29', 'Procédure de crise, listes de contacts sur papier, retour d\'expérience. Entités essentielles : isolement, reconstruction, communication', 0],
    ['OS 15', R, 'S\'exercer et tester', 'Un exercice de crise sur table a-t-il déjà été réalisé ?', 'M', 'DICT', 't', '', 'Compte rendu d\'exercice. Entités essentielles : stratégie et programme sur trois ans', 0],
    ['OS 16', G, 'Mettre en œuvre une approche par les risques', 'Une analyse de risques est-elle faite pour chaque système et revue au moins tous les trois ans ?', 'C', 'DICT', 't', 'A41', 'Analyses de risques, plan de traitement', 1],
    ['OS 17', G, 'Auditer la sécurité', 'Un programme d\'audits indépendants, avec test d\'intrusion ou audit technique, est-il suivi ?', 'E', 'DICT', 't', 'A38 I5.35', 'Programme d\'audit, rapports, plan d\'action', 1],
    ['OS 18', P, 'Sécuriser la configuration des ressources', 'Les systèmes sont-ils durcis, avec les seuls logiciels nécessaires et une revue annuelle ?', 'E', 'DIC', 't', 'A16 I8.9', 'Configurations de référence, revue annuelle', 1],
    ['OS 19', P, 'Administrer depuis des ressources dédiées', 'L\'administration se fait-elle depuis des postes et un réseau réservés à cet usage ?', 'E', 'ICT', 't', 'A27 A28', 'Postes et réseau d\'administration dédiés, échanges chiffrés', 1],
    ['OS 20', F, 'Superviser la sécurité', 'Les journaux sont-ils analysés sans délai et conservés au moins trois mois ?', 'C', 'DICT', 't', 'A36 I8.15 I8.16', 'Supervision, journaux protégés et conservés', 1]
  ];
  var GRAV = { C: 'Critique', E: 'Élevé', M: 'Moyen', F: 'Faible' };
  function pad(x) { return (+x < 10 ? '0' : '') + x; }
  function link(x) {
    if (x[0] === 'A') return 'ANSSI-' + x.slice(1);
    if (x[0] === 'C') return 'CIS-' + x;
    return 'ISO-A' + x.slice(1).split('.').map(pad).join('-');
  }
  function label(id) {
    if (id.indexOf('ANSSI-') === 0) return 'ANSSI ' + (+id.slice(6));
    if (id.indexOf('CIS-') === 0) return 'CIS ' + id.slice(4);
    return 'ISO A.' + id.slice(5).split('-').map(Number).join('.');
  }
  var LIENS = {}, NIS2 = ROWS.map(function (r, i) {
    var id = r[0].indexOf('OS ') === 0 ? 'NIS2-OS' + pad(r[0].slice(3)) : 'NIS2-D' + pad(i + 1);
    LIENS[id] = r[7] ? r[7].split(' ').map(link) : [];
    if (root.SSI_QUESTIONS) root.SSI_QUESTIONS.items[id] = { public: r[6] === 's' ? 'tous' : 'tech', texte: r[3] };
    return { id: id, src: 'NIS2', num: i + 1, ref: r[0], domaine: r[1], titre: r[2], question: r[3], attendus: r[8], essentiel: !!r[9],
      methodeVerif: 'Examen documentaire ; entretien', indicateur: '', correspondance: LIENS[id].length ? LIENS[id].map(label).join(', ') : 'Pas de mesure liée',
      gravite: GRAV[r[4]], cible: 3, dict: { D: r[5].indexOf('D') >= 0, I: r[5].indexOf('I') >= 0, C: r[5].indexOf('C') >= 0, T: r[5].indexOf('T') >= 0 } };
  });
  if (root.SSI_CATALOG) {
    root.SSI_CATALOG.NIS2 = NIS2;
    root.SSI_CATALOG.LIENS = Object.assign({}, root.SSI_CATALOG.ISO_LIENS, LIENS);
  }
})(typeof window !== 'undefined' ? window : globalThis);
