/* SSI Audit — Propositions des listes déroulantes. Chaque champ garde la possibilité d'écrire librement.
 * Clé : chemin du champ sans numéro de ligne (« it. » = fiche d'une mesure). « + » en tête : plusieurs choix possibles.
 * Les listes qui dépendent de l'audit (dates, responsables, preuves…) sont complétées dans app.js. */
(function (root) {
  'use strict';
  root.SSI_SUGGESTIONS = {
    'meta.secteur': ['Commerce de détail', 'Commerce de gros', 'Industrie et fabrication', 'Bâtiment et travaux publics', 'Santé et médico-social', 'Conseil et services aux entreprises', 'Informatique et numérique', 'Transport et logistique', 'Hôtellerie et restauration', 'Banque, assurance, finance', 'Immobilier', 'Éducation et formation', 'Association', 'Collectivité ou administration', 'Agriculture et agroalimentaire', 'Énergie, eau, déchets'],
    'meta.effectif': ['1 personne', '2 à 9 personnes', '10 à 49 personnes', '50 à 249 personnes', '250 personnes et plus'],
    'meta.versionDoc': ['1.0', '1.1', '2.0'],
    'meta.destinataires': ['+', 'Direction', 'Responsable informatique', 'Prestataire informatique', 'Délégué à la protection des données', 'Auditeur'],
    'meta.contexte': ['Entreprise indépendante sur un seul site', 'Entreprise avec plusieurs sites', 'Filiale d\'un groupe', 'Entreprise en forte croissance', 'Association gérée par des bénévoles et des salariés'],
    'meta.implantation': ['+', 'Site unique', 'Plusieurs sites', 'Télétravail régulier', 'Déplacements fréquents', 'Locaux partagés'],
    'meta.perimetre': ['+', 'Messagerie', 'Postes de travail', 'Téléphones professionnels', 'Serveurs et fichiers partagés', 'Sauvegardes', 'Réseau et Wi-Fi', 'Logiciels de gestion et comptabilité', 'Services en ligne', 'Site web', 'Télétravail', 'Prestataires informatiques'],
    'meta.acteurs': ['+', 'Direction', 'Responsable informatique', 'Prestataire informatique', 'Comptabilité', 'Ressources humaines', 'Commerciaux', 'Délégué à la protection des données'],
    'meta.enjeux': ['+', 'Continuité de l\'activité', 'Confidentialité des données clients', 'Conformité au RGPD', 'Exigences d\'un client ou d\'un donneur d\'ordre', 'Préparation à NIS 2', 'Préparation à l\'ISO 27001', 'Assurance cyber', 'Image et confiance'],
    'meta.documents': ['+', 'Politique de sécurité (PSSI)', 'Charte informatique', 'Procédure de sauvegarde', 'Procédure de gestion des incidents', 'Registre des traitements (RGPD)', 'Contrats des prestataires', 'Inventaire du matériel', 'Aucun document existant'],
    'historique.commentaire': ['Création de l\'audit', 'Mise à jour des évaluations', 'Relecture et corrections', 'Validation par la direction'],

    'it.constat': ['Rien n\'est en place.', 'Pratique présente, mais au cas par cas.', 'Pratique régulière, sans règle écrite.', 'Pratique appliquée et écrite dans une procédure.', 'Pratique écrite et contrôlée régulièrement.', 'Information non disponible le jour de l\'audit.'],
    'it.causes': ['+', 'Sujet jamais abordé', 'Aucun responsable désigné', 'Manque de temps ou de budget', 'Manque de compétences', 'Règle inconnue du personnel', 'Matériel ou logiciel inadapté', 'Prestataire non sollicité'],
    'it.pointsForts': ['+', 'Direction impliquée', 'Bonnes habitudes du personnel', 'Outil déjà disponible', 'Prestataire réactif', 'Aucun point fort identifié'],
    'it.couverture': ['Aucun document', 'Politique de sécurité', 'Charte informatique', 'Procédure dédiée', 'Contrat du prestataire'],
    'it.analyseCobit': ['Niveau fondé sur un entretien, à confirmer par une preuve.', 'Niveau confirmé par une preuve.', 'Niveau déduit du questionnaire.', 'Niveau vérifié par un test.'],
    'it.justificatifRealisation': ['+', 'Procédure signée', 'Capture d\'écran', 'Facture ou contrat', 'Compte rendu', 'Rapport de test', 'Attestation de formation'],
    'it.suivi': ['Action lancée', 'En attente d\'un devis', 'En attente du prestataire', 'En attente de la direction', 'Reportée', 'Terminée, à vérifier'],
    'it.justification': ['Aucun système concerné dans l\'organisation', 'Activité confiée à un prestataire, couverte par contrat', 'Aucun développement interne', 'Coût disproportionné par rapport au risque', 'Mesure équivalente déjà en place'],
    'it.motifInclusion': ['+', 'Exigence légale (RGPD, NIS 2…)', 'Exigence d\'un contrat ou d\'un client', 'Bonne pratique déjà appliquée', 'Traitement d\'un risque'],
    'it.nonRetenu.partieNonRetenue': ['Mesure entière', 'Partie de la mesure trop coûteuse', 'Partie sans objet pour l\'organisation'],
    'it.nonRetenu.justificationDetaillee': ['Sans objet dans l\'organisation', 'Coût disproportionné par rapport au risque', 'Mesure équivalente déjà en place', 'Solution technique incompatible'],
    'it.nonRetenu.risqueAssocie': ['+', 'Arrêt de l\'activité', 'Fuite de données', 'Perte de données', 'Accès non autorisé', 'Fraude'],
    'it.nonRetenu.mesureCompensatoire': ['+', 'Sensibilisation du personnel', 'Contrôle manuel régulier', 'Accès limité à quelques personnes', 'Sauvegarde renforcée', 'Clause dans le contrat du prestataire', 'Aucune'],
    'it.nonRetenu.risqueResiduelAccepte': ['Faible', 'Moyen', 'Élevé', 'Critique'],
    'it.nonRetenu.conditionsReevaluation': ['+', 'Nouvel outil ou nouveau système', 'Incident de sécurité', 'Exigence d\'un client', 'Changement de la loi', 'Déménagement ou nouveau site'],
    'it.methodeVerif': ['Entretien', 'Examen de documents', 'Observation sur place', 'Test technique', 'Entretien et examen de documents'],

    'risques.titre': ['Rançongiciel', 'Compte de messagerie piraté', 'Virement frauduleux', 'Vol d\'un ordinateur', 'Panne d\'un service essentiel', 'Fuite de données personnelles', 'Départ d\'une personne clé'],
    'risques.actifs': ['+', 'Messagerie', 'Postes de travail', 'Téléphones', 'Fichiers partagés', 'Sauvegardes', 'Logiciel de gestion', 'Site web', 'Données clients', 'Données des salariés', 'Locaux et matériel'],
    'risques.source': ['Groupe cybercriminel', 'Cybercriminel opportuniste', 'Escroc', 'Salarié malveillant', 'Ancien salarié', 'Erreur humaine', 'Prestataire défaillant', 'Panne matérielle', 'Sinistre (feu, eau, vol)', 'Concurrent'],
    'risques.vulnerabilites': ['+', 'Mots de passe faibles', 'Pas de double authentification', 'Mises à jour en retard', 'Sauvegardes non testées', 'Personnel peu sensibilisé', 'Droits d\'accès trop larges', 'Contrat sans clause de sécurité', 'Matériel non chiffré', 'Pas de procédure'],
    'risques.consequences': ['+', 'Arrêt de l\'activité', 'Perte financière', 'Perte de données', 'Fuite de données personnelles', 'Sanction ou contentieux', 'Perte de confiance des clients', 'Atteinte à l\'image'],
    'risques.justification': ['+', 'Mesures prévues dans le plan d\'action', 'Assurance souscrite', 'Risque transféré par contrat', 'Coût du traitement supérieur au risque', 'Activité arrêtée'],
    'risques.chemin': ['Attaque directe par la messagerie', 'Service exposé à Internet', 'Passage par un prestataire connecté', 'Accès resté ouvert après un départ', 'Abus d\'un accès légitime', 'Usurpation d\'un dirigeant ou d\'un fournisseur', 'Support ou logiciel piégé', 'Vol d\'un équipement'],
    'risques.mode.connaitre': ['Repère les adresses de courriel publiques', 'Étudie le site web et les réseaux sociaux', 'Recherche les équipements vulnérables', 'Identifie les prestataires', 'Connaît déjà l\'organisation'],
    'risques.mode.rentrer': ['Envoie une pièce jointe piégée', 'Vole un mot de passe avec une fausse page', 'Exploite une faille connue', 'Utilise un mot de passe d\'usine', 'Passe par l\'accès d\'un prestataire', 'Se connecte avec un ancien compte'],
    'risques.mode.trouver': ['Lit les échanges et les contacts', 'Repère les sauvegardes', 'Obtient un compte administrateur', 'Explore les dossiers partagés', 'Se déplace d\'un poste à l\'autre'],
    'risques.mode.exploiter': ['Chiffre les fichiers et demande une rançon', 'Copie et revend les données', 'Détourne un virement', 'Supprime ou modifie des données', 'Bloque un service'],

    'ebios.cadre.participants': ['+', 'Direction', 'Responsable informatique', 'Prestataire informatique', 'Responsable métier', 'Comptabilité', 'Ressources humaines', 'Délégué à la protection des données', 'Auditeur'],
    'ebios.cadre.hypotheses': ['+', 'Étude fondée sur les déclarations des participants', 'Prestataires non audités', 'Tests techniques non réalisés', 'Sites secondaires exclus', 'Équipements personnels exclus', 'Risques accidentels traités par le socle'],
    'ebios.valeurs.nom': ['Relation clients et ventes', 'Comptabilité, paie et paiements', 'Production', 'Données des clients', 'Données des salariés', 'Savoir-faire et secrets d\'affaires', 'Logistique et livraisons', 'Communication et image'],
    'ebios.biens.nom': ['Messagerie', 'Postes de travail', 'Téléphones professionnels', 'Fichiers partagés', 'Sauvegardes', 'Logiciel de gestion', 'Banque en ligne', 'Site web', 'Box et Wi-Fi', 'Accès à distance', 'Locaux', 'Prestataire informatique'],
    'ebios.evenements.titre': ['Arrêt de l\'activité pendant plusieurs jours', 'Détournement d\'un paiement', 'Divulgation de données personnelles', 'Divulgation d\'informations commerciales', 'Altération ou perte de fichiers', 'Site web indisponible ou modifié', 'Usurpation de l\'identité de l\'entreprise'],
    'ebios.evenements.impacts': ['+', 'Perte de chiffre d\'affaires', 'Perte financière directe', 'Sanction ou contentieux', 'Perte de confiance', 'Travail à refaire', 'Atteinte à l\'image', 'Danger pour des personnes'],
    'ebios.couples.source': ['Groupe cybercriminel', 'Cybercriminel opportuniste', 'Escroc', 'Concurrent', 'Ancien salarié', 'Salarié mécontent', 'Militant', 'État étranger', 'Prestataire malveillant'],
    'ebios.couples.objectif': ['Extorquer une rançon', 'Détourner un paiement', 'Voler des données à revendre', 'Espionner l\'activité', 'Détruire ou bloquer', 'Nuire à l\'image', 'Atteindre un client ou un partenaire'],
    'ebios.parties.nom': ['Prestataire informatique', 'Hébergeur ou éditeur en ligne', 'Client principal', 'Fournisseur principal', 'Banque', 'Expert-comptable', 'Opérateur Internet', 'Maison mère ou filiale', 'Intérimaires et stagiaires'],
    'ebios.parties.mesures': ['+', 'Clause de sécurité au contrat', 'Accès limité et surveillé', 'Double authentification imposée', 'Obligation d\'alerte en cas d\'incident', 'Questionnaire de sécurité annuel', 'Solution de remplacement prévue'],

    'chantiers.titre': ['Sauvegarder et tester la restauration', 'Sécuriser les comptes et mots de passe', 'Protéger la messagerie', 'Sensibiliser le personnel', 'Mettre à jour les postes et serveurs', 'Sécuriser le réseau et le Wi-Fi', 'Encadrer les prestataires', 'Préparer la gestion des incidents', 'Rédiger les règles de sécurité', 'Mettre en conformité RGPD'],
    'chantiers.indicateur': ['100 % des postes concernés', '100 % du personnel formé', 'Test réussi et daté', 'Procédure signée et diffusée', 'Aucun écart P1 restant'],
    'jalons.titre': ['Urgences traitées', 'Règles écrites et diffusées', 'Personnel sensibilisé', 'Sauvegardes testées', 'Revue annuelle', 'Validation par la direction'],
    'jalons.criteres': ['+', 'Aucun écart P1 restant', 'Preuves collectées', 'Test de restauration réussi', 'Procédures signées', 'Compte rendu de direction'],
    'preuves.titre': ['Politique de sécurité', 'Charte informatique signée', 'Contrat du prestataire informatique', 'Inventaire du matériel', 'Rapport de sauvegarde', 'Test de restauration', 'Attestation de formation', 'Capture de la configuration', 'Compte rendu d\'entretien', 'Liste des comptes et des droits', 'Registre des traitements (RGPD)'],
    'preuves.etablit': ['La règle est écrite', 'La mesure est appliquée', 'La mesure est contrôlée', 'La mesure n\'est pas appliquée', 'À confirmer par un test'],
    'kpi.nom': ['Postes à jour (%)', 'Comptes avec double authentification (%)', 'Personnel sensibilisé (%)', 'Sauvegardes réussies (%)', 'Incidents de sécurité (nombre)', 'Délai de suppression des comptes (jours)', 'Matériel recensé (%)', 'Mots de passe dans un coffre-fort (%)']
  };
})(typeof window !== 'undefined' ? window : globalThis);
