/* SSI Audit — Scénarios de risque types pour une TPE ou une PME (démarche ISO/IEC 27005:2022).
 * Contenu original, à adapter à chaque organisation : gravité de 1 (Faible) à 4 (Critique), mesures liées
 * dans les trois référentiels. La vraisemblance est déduite du niveau de maturité de ces mesures. */
(function (root) {
  'use strict';
  function m(s) {
    return s.split(' ').map(function (x) {
      if (/^A\d+$/.test(x)) return 'ANSSI-' + x.slice(1);
      if (/^C\d+$/.test(x)) return 'CIS-' + x;
      var p = x.split('.'); return 'ISO-A' + p.map(function (y) { return (y.length < 2 ? '0' : '') + y; }).join('-');
    });
  }
  function s(id, titre, actifs, source, vuln, cons, dict, g, mesures) {
    return { modele: id, titre: titre, actifs: actifs, source: source, vulnerabilites: vuln, consequences: cons, gravite: g, mesures: m(mesures),
      dict: { D: dict.indexOf('D') >= 0, I: dict.indexOf('I') >= 0, C: dict.indexOf('C') >= 0, T: dict.indexOf('T') >= 0 } };
  }
  root.SSI_SCENARIOS = [
    s('S01', 'Rançongiciel : fichiers et sauvegardes chiffrés', 'Fichiers partagés, postes, sauvegardes', 'Groupe cybercriminel', 'Sauvegardes connectées en permanence, correctifs en retard, droits trop larges', 'Arrêt de l\'activité pendant plusieurs jours, perte de données, demande de rançon', 'DI', 4, 'A14 A34 A37 A29 A24 8.7 8.8 8.13 5.30'),
    s('S02', 'Compte de messagerie compromis par hameçonnage', 'Messagerie, contacts, pièces jointes', 'Cybercriminel opportuniste', 'Pas de double authentification, personnel peu sensibilisé', 'Lecture des échanges, envoi de messages frauduleux aux clients', 'CI', 3, 'A02 A13 A24 A10 6.3 8.5 6.8'),
    s('S03', 'Virement frauduleux après usurpation d\'identité', 'Trésorerie, coordonnées bancaires des fournisseurs', 'Escroc se faisant passer pour un dirigeant ou un fournisseur', 'Pas de double validation, changement de RIB accepté par courriel', 'Perte financière directe, difficile à récupérer', 'I', 4, 'A02 A24 A13 5.3 6.3'),
    s('S04', 'Vol ou perte d\'un ordinateur ou d\'un téléphone', 'Terminaux nomades et données locales', 'Voleur, négligence', 'Disque non chiffré, verrouillage absent', 'Divulgation de données clients, notification à la CNIL', 'DC', 3, 'A30 A31 A33 7.9 8.1 8.24'),
    s('S05', 'Accès conservé par une personne ayant quitté l\'entreprise', 'Comptes, partages, services en ligne', 'Ancien salarié ou intérimaire', 'Comptes non supprimés, mots de passe partagés', 'Consultation, copie ou suppression de données', 'CIT', 3, 'A06 A08 A09 5.11 5.16 5.18 6.5'),
    s('S06', 'Abus de droits par une personne interne', 'Données clients, comptabilité, paie', 'Salarié malveillant ou curieux', 'Droits trop larges, absence de traces', 'Fuite ou modification d\'informations sans pouvoir identifier l\'auteur', 'ICT', 3, 'A05 A09 A29 A36 5.3 8.2 8.3 8.15'),
    s('S07', 'Défaillance ou piratage d\'un prestataire', 'Services externalisés, accès de télémaintenance', 'Fournisseur défaillant ou compromis', 'Contrat sans exigence de sécurité, accès permanent', 'Indisponibilité ou fuite de données hors du contrôle de l\'entreprise', 'DC', 4, 'A03 A25 A42 5.19 5.20 5.22'),
    s('S08', 'Indisponibilité d\'un service en ligne essentiel', 'CRM, facturation, messagerie hébergée', 'Panne de l\'hébergeur, coupure d\'Internet', 'Dépendance à un seul service, pas de procédure dégradée', 'Commandes et facturation bloquées', 'D', 3, 'A03 A37 5.23 5.29 7.11 8.14'),
    s('S09', 'Panne matérielle avec perte de données', 'Serveur, disque, poste principal', 'Usure, défaut du matériel', 'Restauration jamais testée, matériel non renouvelé', 'Perte de plusieurs jours de travail', 'DI', 3, 'A37 A35 7.13 8.13 8.14'),
    s('S10', 'Incendie, dégât des eaux ou cambriolage des locaux', 'Locaux, matériel, documents papier', 'Sinistre, intrusion', 'Sauvegarde conservée au même endroit, accès peu contrôlé', 'Perte simultanée du matériel et des sauvegardes', 'DC', 4, 'A26 A37 C09 7.2 7.4 7.5 5.30'),
    s('S11', 'Exploitation d\'une faille sur un service exposé à Internet', 'Site web, accès distant, box', 'Attaquant automatisé', 'Correctifs non appliqués, ports ouverts, mots de passe d\'usine', 'Prise de contrôle d\'un équipement, rebond vers le réseau interne', 'DIC', 4, 'A12 A23 A34 A22 C02 C10 C13 C16 C17 8.8 8.9 8.22'),
    s('S12', 'Interception ou intrusion par un Wi-Fi mal protégé', 'Réseau du bureau et réseaux domestiques', 'Voisin, visiteur, attaquant à proximité', 'Clé Wi-Fi faible ou partagée, pas de réseau invités', 'Accès au réseau interne, écoute des échanges', 'IC', 3, 'A20 A32 C05 C06 C11 C12 C18 6.7 8.20'),
    s('S13', 'Erreur de manipulation ou d\'envoi', 'Fichiers partagés, courriels', 'Erreur humaine', 'Pas de relecture ni d\'historique, règles de partage floues', 'Suppression de fichiers ou envoi de données au mauvais destinataire', 'DIC', 2, 'A02 A09 A18 A37 5.14 8.12 8.13'),
    s('S14', 'Manquement au RGPD révélé par une plainte ou un contrôle', 'Données personnelles des clients, salariés et partenaires', 'Personne concernée, CNIL', 'Traitements non recensés, durées de conservation dépassées', 'Sanction, mise en demeure, perte de confiance', 'CT', 3, 'A04 A03 A40 5.31 5.33 5.34 8.10'),
    s('S15', 'Infection par une clé USB ou un logiciel non autorisé', 'Postes de travail, réseau interne', 'Support ou programme piégé', 'Installation libre, supports amovibles non contrôlés', 'Vol d\'identifiants, propagation d\'un programme malveillant', 'DIC', 3, 'A14 A15 A29 7.10 8.7 8.19')
  ];
})(typeof window !== 'undefined' ? window : globalThis);
