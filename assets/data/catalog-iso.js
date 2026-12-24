/* SSI Audit — Référentiel ISO/IEC 27001:2022 : exigences des articles 4 à 10 et 93 mesures de l'annexe A.
 * Les intitulés et les questions sont des reformulations originales : ils ne reproduisent pas le texte de la norme,
 * à consulter auprès de l'ISO ou de l'AFNOR. La numérotation est celle de la norme.
 *
 * Ligne : [réf., intitulé, question en langage courant, gravité, DICT, public, mesures ANSSI / CIS liées, attendus]
 *   gravité : C Critique, E Élevé, M Moyen, F Faible · public : « s » question d'usage posée à tous, « t » technique
 *   liens   : « A37 » = ANSSI 37, « C05 » = CIS C05 (correspondances proposées par l'outil, non officielles) */
(function (root) {
  'use strict';
  var CLAUSES = [
    ['4.1', 'Comprendre le contexte de l\'organisation', 'Les enjeux internes et externes qui influencent la sécurité de l\'information sont-ils identifiés, changement climatique compris ?', 'M', 'DICT', 't', '', 'Analyse du contexte, note de cadrage'],
    ['4.2', 'Identifier les parties intéressées et leurs attentes', 'Les attentes de sécurité des clients, partenaires, salariés et autorités sont-elles recensées ?', 'M', 'DICT', 't', '', 'Liste des parties intéressées et de leurs exigences'],
    ['4.3', 'Définir le périmètre du système de management', 'Le périmètre couvert par la démarche de sécurité (sites, activités, systèmes) est-il écrit ?', 'E', 'DICT', 't', 'A04', 'Document de périmètre du SMSI'],
    ['4.4', 'Établir et faire vivre le système de management', 'La démarche de sécurité est-elle organisée en processus suivis dans la durée ?', 'E', 'DICT', 't', '', 'Cartographie des processus du SMSI'],
    ['5.1', 'Engager la direction', 'La direction soutient-elle concrètement la sécurité (décisions, moyens, exemple) ?', 'C', 'DICT', 's', '', 'Comptes rendus de direction, budget sécurité'],
    ['5.2', 'Établir une politique de sécurité de l\'information', 'Une politique de sécurité validée par la direction est-elle diffusée à tous ?', 'E', 'DICT', 's', '', 'Politique de sécurité datée, approuvée et diffusée'],
    ['5.3', 'Attribuer les rôles et responsabilités du SMSI', 'Les responsabilités en matière de sécurité sont-elles attribuées et connues ?', 'E', 'DICT', 's', 'A39', 'Fiches de fonction, organigramme sécurité'],
    ['6.1.1', 'Planifier le traitement des risques et opportunités', 'Les risques et opportunités qui pèsent sur la démarche de sécurité sont-ils pris en compte dans un plan ?', 'M', 'DICT', 't', 'A41', 'Plan d\'actions du SMSI'],
    ['6.1.2', 'Définir et appliquer une méthode d\'appréciation des risques', 'Une méthode écrite permet-elle d\'identifier, de coter et de comparer les risques de façon constante ?', 'C', 'DICT', 't', 'A41', 'Méthode d\'appréciation, critères d\'acceptation, registre des risques'],
    ['6.1.3', 'Traiter les risques et produire la déclaration d\'applicabilité', 'Chaque risque a-t-il une décision de traitement approuvée par son propriétaire, et une déclaration d\'applicabilité est-elle tenue ?', 'C', 'DICT', 't', '', 'Plan de traitement approuvé, déclaration d\'applicabilité'],
    ['6.2', 'Fixer des objectifs de sécurité mesurables', 'Des objectifs de sécurité mesurables, avec responsable et échéance, sont-ils fixés ?', 'M', 'DICT', 't', '', 'Tableau des objectifs et indicateurs'],
    ['6.3', 'Planifier les changements du système de management', 'Les changements importants de la démarche de sécurité sont-ils préparés avant d\'être appliqués ?', 'M', 'DICT', 't', '', 'Dossiers de changement'],
    ['7.1', 'Fournir les ressources nécessaires', 'La sécurité dispose-t-elle de temps, de budget et de personnes identifiés ?', 'E', 'DICT', 't', '', 'Budget, plan de charge'],
    ['7.2', 'S\'assurer des compétences', 'Les personnes en charge de la sécurité ont-elles les compétences requises, avec des preuves ?', 'E', 'DICT', 't', 'A01', 'Attestations, plan de formation'],
    ['7.3', 'Sensibiliser le personnel à la politique et à son rôle', 'Savez-vous ce que la politique de sécurité attend de vous et ce que vous risquez à ne pas la suivre ?', 'E', 'DICT', 's', 'A02', 'Supports de sensibilisation, émargements'],
    ['7.4', 'Organiser la communication interne et externe', 'Est-il défini qui communique sur la sécurité, à qui, quand et comment ?', 'M', 'DICT', 't', '', 'Plan de communication'],
    ['7.5', 'Maîtriser les informations documentées', 'Les documents de sécurité sont-ils datés, versionnés, validés et faciles à retrouver ?', 'M', 'DICT', 't', '', 'Liste des documents maîtrisés, règles de gestion documentaire'],
    ['8.1', 'Planifier et maîtriser les opérations', 'Les processus de sécurité, y compris ceux confiés à des prestataires, sont-ils exécutés selon des critères définis ?', 'E', 'DICT', 't', 'A03', 'Procédures, preuves d\'exécution'],
    ['8.2', 'Refaire l\'appréciation des risques à intervalles prévus', 'Les risques sont-ils réévalués régulièrement et à chaque changement important ?', 'E', 'DICT', 't', 'A41', 'Registres des risques datés'],
    ['8.3', 'Mettre en œuvre le plan de traitement des risques', 'Le plan de traitement des risques est-il exécuté et suivi ?', 'C', 'DICT', 't', '', 'Suivi du plan de traitement'],
    ['9.1', 'Surveiller, mesurer et évaluer', 'Des indicateurs de sécurité sont-ils mesurés et analysés régulièrement ?', 'E', 'DICT', 't', 'A38', 'Tableau de bord, relevés d\'indicateurs'],
    ['9.2', 'Réaliser des audits internes', 'Des audits internes sont-ils planifiés et menés par des personnes impartiales ?', 'E', 'DICT', 't', 'A38', 'Programme et rapports d\'audit interne'],
    ['9.3', 'Tenir des revues de direction', 'La direction examine-t-elle la démarche de sécurité à intervalles réguliers, avec un compte rendu ?', 'E', 'DICT', 't', '', 'Comptes rendus de revue de direction'],
    ['10.1', 'Améliorer en continu', 'La démarche de sécurité est-elle améliorée d\'une année sur l\'autre ?', 'M', 'DICT', 't', 'A38', 'Plan d\'amélioration'],
    ['10.2', 'Traiter les non-conformités', 'Quand une règle n\'est pas respectée, la cause est-elle recherchée et corrigée ?', 'E', 'DICT', 't', 'A38', 'Registre des non-conformités et actions correctives']
  ];
  var ANNEXE = [
    // 5. Mesures organisationnelles (37)
    ['A.5.1', 'Rédiger, approuver et réviser les politiques de sécurité', 'Des règles de sécurité écrites, validées et revues régulièrement existent-elles ?', 'E', 'DICT', 's', '', 'PSSI et politiques thématiques datées, preuve de revue'],
    ['A.5.2', 'Définir les fonctions et responsabilités de sécurité', 'Savez-vous qui est responsable de quoi en matière de sécurité ?', 'E', 'DICT', 's', 'A39', 'Matrice des responsabilités, lettre de désignation'],
    ['A.5.3', 'Séparer les tâches incompatibles', 'Une même personne est-elle empêchée de réaliser seule une opération sensible de bout en bout (saisir et valider un paiement, par exemple) ?', 'E', 'IT', 't', '', 'Matrice de séparation des tâches, circuits de validation'],
    ['A.5.4', 'Faire appliquer les règles par l\'encadrement', 'Les responsables vérifient-ils que leur équipe applique les règles de sécurité ?', 'M', 'DICT', 's', '', 'Notes de service, points d\'équipe'],
    ['A.5.5', 'Savoir contacter les autorités compétentes', 'Les coordonnées des autorités à prévenir (CNIL, ANSSI, police, 17Cyber) sont-elles à portée de main ?', 'M', 'DCT', 't', 'A40', 'Annuaire de crise'],
    ['A.5.6', 'Entretenir des contacts avec des groupes spécialisés', 'L\'organisation suit-elle un réseau ou une source professionnelle en cybersécurité ?', 'F', 'DIC', 't', '', 'Adhésions, abonnements'],
    ['A.5.7', 'Suivre et exploiter le renseignement sur les menaces', 'Les alertes de sécurité (CERT-FR, éditeurs) sont-elles suivies et traduites en actions ?', 'M', 'DIC', 't', '', 'Abonnement aux alertes, actions décidées'],
    ['A.5.8', 'Intégrer la sécurité dans la conduite de projet', 'La sécurité est-elle examinée dès le lancement d\'un nouveau projet ou outil ?', 'M', 'DICT', 't', '', 'Grille sécurité projet'],
    ['A.5.9', 'Tenir l\'inventaire des informations et des actifs', 'Existe-t-il un inventaire à jour des équipements, logiciels et données, avec un responsable pour chacun ?', 'E', 'DIC', 't', 'A04', 'Inventaire des actifs daté'],
    ['A.5.10', 'Fixer les règles d\'utilisation des actifs', 'Une charte précise-t-elle ce qui est autorisé avec le matériel et les données de l\'entreprise ?', 'M', 'DIC', 's', '', 'Charte informatique signée'],
    ['A.5.11', 'Récupérer les actifs au départ d\'une personne', 'Le matériel, les badges et les clés sont-ils systématiquement rendus lors d\'un départ ?', 'M', 'CT', 's', 'A06', 'Bons de restitution'],
    ['A.5.12', 'Classer les informations selon leur sensibilité', 'Savez-vous distinguer une information publique, interne ou confidentielle ?', 'E', 'C', 's', 'A04', 'Échelle de classification'],
    ['A.5.13', 'Marquer les informations selon leur classification', 'Les documents confidentiels portent-ils une mention visible ?', 'F', 'C', 's', '', 'Exemples de documents marqués'],
    ['A.5.14', 'Encadrer les transferts d\'information', 'Des règles précisent-elles comment envoyer une information sensible (courriel, lien, support, oral) ?', 'E', 'IC', 's', 'A18 A24', 'Procédure de transfert, outil de partage sécurisé'],
    ['A.5.15', 'Définir une politique de contrôle d\'accès', 'Les accès sont-ils accordés selon une règle écrite fondée sur le besoin réel ?', 'E', 'ICT', 't', 'A09', 'Politique de contrôle d\'accès, matrice des droits'],
    ['A.5.16', 'Gérer les identités sur tout leur cycle de vie', 'Chaque personne a-t-elle un compte nominatif, créé et supprimé selon une procédure ?', 'E', 'CT', 't', 'A06 A08', 'Procédure de gestion des comptes'],
    ['A.5.17', 'Protéger les informations d\'authentification', 'Les mots de passe sont-ils robustes, personnels et conservés dans un coffre-fort numérique ?', 'E', 'C', 's', 'A10 A11 A12', 'Règle de mots de passe, coffre-fort'],
    ['A.5.18', 'Attribuer, réviser et retirer les droits d\'accès', 'Les droits d\'accès sont-ils revus régulièrement et retirés dès qu\'ils ne servent plus ?', 'E', 'ICT', 't', 'A06 A09', 'Comptes rendus de revue des droits'],
    ['A.5.19', 'Maîtriser les risques liés aux fournisseurs', 'Les risques de sécurité sont-ils évalués avant de travailler avec un fournisseur ?', 'E', 'DIC', 't', 'A03', 'Liste des fournisseurs sensibles, évaluations'],
    ['A.5.20', 'Inscrire la sécurité dans les contrats fournisseurs', 'Les contrats avec les prestataires contiennent-ils des clauses de sécurité ?', 'E', 'DICT', 't', 'A03', 'Contrats, plans d\'assurance sécurité'],
    ['A.5.21', 'Maîtriser la chaîne d\'approvisionnement numérique', 'Savez-vous de quels sous-traitants et composants dépendent vos produits et services informatiques ?', 'M', 'DIC', 't', 'A03 A42 C01', 'Cartographie des sous-traitants'],
    ['A.5.22', 'Suivre et réviser les services des fournisseurs', 'Le respect des engagements de sécurité des prestataires est-il vérifié ?', 'M', 'DIC', 't', 'A03', 'Comptes rendus de suivi, rapports d\'audit fournisseur'],
    ['A.5.23', 'Encadrer l\'usage des services en nuage', 'Le choix, l\'usage et la sortie des services cloud suivent-ils des règles de sécurité ?', 'E', 'DIC', 't', '', 'Liste des services cloud, clauses de réversibilité'],
    ['A.5.24', 'Préparer la gestion des incidents', 'Une procédure décrit-elle qui fait quoi en cas d\'incident de sécurité ?', 'C', 'DICT', 't', 'A40', 'Procédure de gestion des incidents, fiches réflexes'],
    ['A.5.25', 'Évaluer et qualifier les événements de sécurité', 'Des critères permettent-ils de décider si une alerte est un incident ?', 'M', 'DIC', 't', 'A40', 'Grille de qualification'],
    ['A.5.26', 'Répondre aux incidents selon une procédure', 'Les incidents passés ont-ils été traités en suivant la procédure prévue ?', 'E', 'DICT', 't', 'A40', 'Registre des incidents'],
    ['A.5.27', 'Tirer les enseignements des incidents', 'Après un incident, un bilan est-il fait pour éviter qu\'il se reproduise ?', 'M', 'DIC', 't', '', 'Retours d\'expérience'],
    ['A.5.28', 'Recueillir et préserver les preuves', 'Sait-on conserver les traces utiles à une enquête sans les altérer ?', 'M', 'IT', 't', '', 'Procédure de collecte de preuves'],
    ['A.5.29', 'Maintenir la sécurité pendant une perturbation', 'Les règles de sécurité restent-elles appliquées en mode dégradé ?', 'E', 'DIC', 't', '', 'Procédures dégradées'],
    ['A.5.30', 'Préparer le système d\'information à la continuité', 'Les délais de reprise informatique sont-ils définis et testés ?', 'C', 'D', 't', 'A37', 'Plan de reprise, comptes rendus de tests'],
    ['A.5.31', 'Identifier les exigences légales et contractuelles', 'Les obligations applicables (RGPD, NIS 2, contrats) sont-elles recensées et suivies ?', 'E', 'CT', 't', '', 'Registre des exigences'],
    ['A.5.32', 'Respecter la propriété intellectuelle', 'Les logiciels et contenus utilisés disposent-ils tous d\'une licence valable ?', 'F', 'T', 't', '', 'Inventaire des licences'],
    ['A.5.33', 'Protéger les enregistrements', 'Les archives obligatoires (comptabilité, paie, contrats) sont-elles protégées pendant toute leur durée de conservation ?', 'E', 'DICT', 't', 'A37', 'Tableau des durées de conservation'],
    ['A.5.34', 'Protéger la vie privée et les données personnelles', 'Les données personnelles sont-elles recensées et traitées conformément au RGPD ?', 'C', 'CT', 't', '', 'Registre des traitements, mentions d\'information'],
    ['A.5.35', 'Faire examiner la sécurité par un regard indépendant', 'Une personne extérieure à l\'équipe informatique examine-t-elle périodiquement la sécurité ?', 'M', 'DICT', 't', 'A38', 'Rapport d\'audit externe ou croisé'],
    ['A.5.36', 'Vérifier le respect des politiques et des règles', 'Le respect des règles de sécurité est-il contrôlé régulièrement ?', 'M', 'DICT', 't', 'A38', 'Résultats des contrôles'],
    ['A.5.37', 'Documenter les procédures d\'exploitation', 'Les opérations informatiques courantes sont-elles décrites dans des procédures à jour ?', 'M', 'DIC', 't', '', 'Procédures d\'exploitation'],
    // 6. Mesures liées aux personnes (8)
    ['A.6.1', 'Vérifier les candidats avant l\'embauche', 'Les références et diplômes des candidats sont-ils vérifiés, dans le respect de la loi ?', 'M', 'C', 't', '', 'Procédure de recrutement'],
    ['A.6.2', 'Inscrire la sécurité dans le contrat de travail', 'Le contrat de travail ou la charte annexée mentionne-t-il vos obligations de sécurité ?', 'M', 'CT', 's', '', 'Contrats, charte annexée au règlement intérieur'],
    ['A.6.3', 'Sensibiliser et former le personnel', 'Recevez-vous une sensibilisation à la sécurité à l\'arrivée puis régulièrement ?', 'E', 'DIC', 's', 'A01 A02', 'Émargements, résultats des exercices'],
    ['A.6.4', 'Prévoir un processus disciplinaire', 'Les conséquences d\'un non-respect volontaire des règles de sécurité sont-elles écrites et connues ?', 'F', 'CT', 't', '', 'Règlement intérieur'],
    ['A.6.5', 'Maintenir les obligations après un départ', 'Les obligations de confidentialité qui subsistent après un départ sont-elles rappelées ?', 'M', 'C', 't', 'A06', 'Courrier de sortie'],
    ['A.6.6', 'Faire signer des engagements de confidentialité', 'Les salariés et prestataires ayant accès à des données sensibles signent-ils un engagement de confidentialité ?', 'E', 'C', 't', '', 'Accords de confidentialité signés'],
    ['A.6.7', 'Sécuriser le travail à distance', 'Le télétravail suit-il des règles de sécurité (VPN, réseau domestique, lieu de travail) ?', 'E', 'DIC', 's', 'A32 C02 C05 C11', 'Règles de télétravail, configuration VPN'],
    ['A.6.8', 'Permettre le signalement des événements de sécurité', 'Savez-vous comment signaler rapidement un courriel suspect ou un problème de sécurité ?', 'E', 'DICT', 's', 'A40', 'Canal de signalement, registre'],
    // 7. Mesures physiques (14)
    ['A.7.1', 'Délimiter les périmètres de sécurité physique', 'Les zones à protéger (bureaux, local technique) sont-elles délimitées ?', 'M', 'DC', 't', 'A26', 'Plan des zones'],
    ['A.7.2', 'Contrôler les entrées physiques', 'L\'entrée des locaux est-elle contrôlée et les visiteurs accompagnés ?', 'E', 'CT', 's', 'A26 C09', 'Registre des visiteurs, gestion des badges et clés'],
    ['A.7.3', 'Sécuriser les bureaux et les locaux', 'Les bureaux qui contiennent des informations sensibles sont-ils fermés en votre absence ?', 'M', 'C', 's', 'A26', 'Observation des locaux'],
    ['A.7.4', 'Surveiller les accès physiques', 'Une alarme ou une surveillance détecte-t-elle une intrusion hors des heures de travail ?', 'M', 'DCT', 't', '', 'Contrat de télésurveillance, déclaration de vidéosurveillance'],
    ['A.7.5', 'Se protéger des menaces environnementales', 'Les équipements sont-ils protégés contre l\'incendie, l\'eau et la chaleur ?', 'E', 'D', 't', '', 'Détecteurs, extincteurs, assurances'],
    ['A.7.6', 'Encadrer le travail dans les zones sécurisées', 'Les interventions dans le local technique suivent-elles des règles ?', 'F', 'CT', 't', 'A26', 'Consignes d\'intervention'],
    ['A.7.7', 'Appliquer le bureau propre et l\'écran verrouillé', 'Rangez-vous les documents sensibles et verrouillez-vous votre écran en quittant votre poste ?', 'M', 'C', 's', 'A14', 'Observation, verrouillage automatique'],
    ['A.7.8', 'Installer le matériel dans un endroit protégé', 'Les équipements importants sont-ils placés à l\'abri des accidents et des regards ?', 'M', 'DC', 't', 'A26 C09', 'Observation des emplacements'],
    ['A.7.9', 'Protéger les actifs hors des locaux', 'Le matériel emporté à l\'extérieur est-il protégé contre le vol et la perte ?', 'E', 'DC', 's', 'A30 A31', 'Chiffrement, câbles antivol, filtres de confidentialité'],
    ['A.7.10', 'Gérer les supports de stockage', 'Les clés USB et disques externes sont-ils contrôlés, chiffrés puis détruits proprement ?', 'E', 'IC', 's', 'A15', 'Règle sur les supports amovibles'],
    ['A.7.11', 'Protéger les services généraux (énergie, télécoms)', 'Une coupure de courant ou d\'Internet est-elle prévue (onduleur, liaison de secours) ?', 'M', 'D', 't', '', 'Onduleurs, liaison 4G de secours'],
    ['A.7.12', 'Protéger le câblage', 'Les câbles réseau et électriques sont-ils protégés contre les dommages et les branchements non autorisés ?', 'F', 'DC', 't', '', 'Observation, prises réseau désactivées'],
    ['A.7.13', 'Entretenir le matériel', 'Le matériel est-il entretenu selon les préconisations et les interventions sont-elles tracées ?', 'M', 'DI', 't', '', 'Contrats et carnets de maintenance'],
    ['A.7.14', 'Effacer ou détruire avant réemploi ou rebut', 'Les disques sont-ils effacés ou détruits avant de donner ou de jeter un appareil ?', 'E', 'C', 't', 'C19', 'Certificats d\'effacement ou de destruction'],
    // 8. Mesures technologiques (34)
    ['A.8.1', 'Protéger les terminaux des utilisateurs', 'Les ordinateurs et téléphones utilisés pour le travail sont-ils configurés et protégés de façon homogène ?', 'E', 'DIC', 's', 'A14 A33', 'Règles de configuration, console de gestion'],
    ['A.8.2', 'Restreindre et contrôler les accès à privilèges', 'Les droits d\'administrateur sont-ils limités à quelques personnes identifiées ?', 'C', 'ICT', 't', 'A05 A08 A29', 'Liste des comptes à privilèges'],
    ['A.8.3', 'Restreindre l\'accès à l\'information', 'Chacun n\'accède-t-il qu\'aux dossiers et applications dont il a besoin ?', 'E', 'C', 's', 'A09', 'Matrice des droits, tests d\'accès'],
    ['A.8.4', 'Protéger l\'accès au code source', 'L\'accès au code, aux scripts et aux macros est-il réservé aux personnes autorisées ?', 'M', 'IC', 't', '', 'Droits sur les dépôts et les macros'],
    ['A.8.5', 'Authentifier de façon sécurisée', 'Une double authentification protège-t-elle les accès sensibles ou distants ?', 'C', 'CT', 's', 'A13 C04', 'Configuration de la double authentification'],
    ['A.8.6', 'Surveiller et prévoir la capacité', 'L\'espace disque et la charge des systèmes sont-ils suivis avant saturation ?', 'F', 'D', 't', '', 'Supervision, alertes de seuil'],
    ['A.8.7', 'Se protéger des programmes malveillants', 'Tous les postes disposent-ils d\'un antivirus actif et à jour ?', 'C', 'DIC', 't', 'A14', 'Console antivirus'],
    ['A.8.8', 'Gérer les vulnérabilités techniques', 'Les failles connues sont-elles recherchées et corrigées rapidement ?', 'C', 'DIC', 't', 'A34 A35 C10', 'Rapports de scan, suivi des correctifs'],
    ['A.8.9', 'Gérer les configurations', 'Les réglages de sécurité de référence sont-ils écrits, appliqués et contrôlés ?', 'E', 'DIC', 't', 'A16 C16 C17', 'Modèles de configuration, contrôles d\'écart'],
    ['A.8.10', 'Supprimer les informations devenues inutiles', 'Les données sont-elles supprimées à la fin de leur durée de conservation ?', 'M', 'C', 't', '', 'Procédure de purge, journaux de suppression'],
    ['A.8.11', 'Masquer les données sensibles', 'Les données personnelles ou sensibles sont-elles masquées quand leur valeur réelle n\'est pas nécessaire ?', 'F', 'C', 't', '', 'Exemples d\'extractions masquées'],
    ['A.8.12', 'Prévenir les fuites de données', 'Des mesures empêchent-elles l\'envoi non autorisé de données sensibles vers l\'extérieur ?', 'E', 'C', 't', '', 'Règles de messagerie, blocage des transferts'],
    ['A.8.13', 'Sauvegarder les informations', 'Les sauvegardes sont-elles régulières, isolées et testées par une restauration ?', 'C', 'DI', 't', 'A37', 'Journaux de sauvegarde, tests de restauration'],
    ['A.8.14', 'Prévoir la redondance des moyens de traitement', 'Un équipement ou un service de secours existe-t-il pour les activités essentielles ?', 'M', 'D', 't', '', 'Schéma de secours, matériel de remplacement'],
    ['A.8.15', 'Journaliser les activités', 'Les connexions et actions importantes sont-elles enregistrées et conservées ?', 'E', 'IT', 't', 'A36', 'Extraits de journaux, durée de conservation'],
    ['A.8.16', 'Surveiller les systèmes et détecter les anomalies', 'Les comportements inhabituels des systèmes sont-ils détectés et analysés ?', 'E', 'DIC', 't', 'A36', 'Alertes, comptes rendus d\'analyse'],
    ['A.8.17', 'Synchroniser les horloges', 'Tous les équipements utilisent-ils la même source de temps ?', 'F', 'T', 't', '', 'Configuration NTP'],
    ['A.8.18', 'Encadrer les utilitaires à privilèges', 'L\'usage des outils capables de contourner les protections est-il limité et tracé ?', 'M', 'IC', 't', 'A27', 'Liste des outils autorisés'],
    ['A.8.19', 'Contrôler l\'installation des logiciels', 'L\'installation d\'un logiciel nécessite-t-elle une autorisation ?', 'E', 'DI', 's', 'A29', 'Droits locaux, liste des logiciels autorisés'],
    ['A.8.20', 'Sécuriser les réseaux', 'Les réseaux et leurs équipements sont-ils protégés et administrés de façon sûre ?', 'E', 'DIC', 't', 'A07 A17 A20 A21 A28 C13', 'Schéma réseau, configuration du pare-feu'],
    ['A.8.21', 'Sécuriser les services réseau', 'Les exigences de sécurité des services réseau (opérateur, VPN, Wi-Fi) sont-elles définies et vérifiées ?', 'M', 'DIC', 't', 'A25 C03', 'Contrats opérateur, configuration des services'],
    ['A.8.22', 'Cloisonner les réseaux', 'Les réseaux internes, invités et serveurs sont-ils séparés ?', 'E', 'IC', 't', 'A19 A23 C18', 'Schéma réseau, VLAN, réseau invités'],
    ['A.8.23', 'Filtrer l\'accès au Web', 'L\'accès aux sites malveillants est-il bloqué ?', 'M', 'IC', 't', 'A22 C15', 'Configuration du filtrage web ou DNS'],
    ['A.8.24', 'Encadrer l\'usage du chiffrement', 'Les données sensibles sont-elles chiffrées, avec des clés gérées selon une règle ?', 'E', 'IC', 't', 'A18 A21 A31', 'Politique de chiffrement, gestion des clés'],
    ['A.8.25', 'Sécuriser le cycle de développement', 'Des règles de sécurité encadrent-elles le développement d\'applications ou de macros ?', 'M', 'DIC', 't', '', 'Règles de développement'],
    ['A.8.26', 'Définir les exigences de sécurité des applications', 'Les besoins de sécurité sont-ils écrits avant d\'acheter ou de développer une application ?', 'M', 'DIC', 't', '', 'Cahier des charges avec volet sécurité'],
    ['A.8.27', 'Appliquer des principes d\'architecture sécurisée', 'Les systèmes sont-ils conçus selon des principes de sécurité (moindre privilège, défense en profondeur) ?', 'M', 'DIC', 't', '', 'Principes d\'architecture, dossiers techniques'],
    ['A.8.28', 'Programmer de façon sécurisée', 'Les développeurs suivent-ils des règles de codage sécurisé ?', 'M', 'DIC', 't', '', 'Guide de codage, revues de code'],
    ['A.8.29', 'Tester la sécurité avant la mise en service', 'La sécurité est-elle testée avant de mettre une application en service ?', 'M', 'DIC', 't', '', 'Rapports de tests, procès-verbaux de recette'],
    ['A.8.30', 'Encadrer le développement externalisé', 'Les développements confiés à un prestataire sont-ils suivis et contrôlés sur le plan de la sécurité ?', 'M', 'DIC', 't', 'A03', 'Contrat de développement, recette'],
    ['A.8.31', 'Séparer développement, test et production', 'Les essais se font-ils dans un environnement distinct de celui utilisé au quotidien ?', 'M', 'DIC', 't', '', 'Description des environnements'],
    ['A.8.32', 'Gérer les changements', 'Les changements informatiques sont-ils demandés, validés, testés et tracés ?', 'E', 'DIC', 't', '', 'Registre des changements'],
    ['A.8.33', 'Protéger les données de test', 'Les tests évitent-ils d\'utiliser de vraies données personnelles ou confidentielles ?', 'F', 'C', 't', '', 'Jeux de données fictives'],
    ['A.8.34', 'Protéger les systèmes pendant les audits', 'Les audits et tests techniques sont-ils planifiés pour ne pas perturber l\'activité ?', 'F', 'DI', 't', '', 'Accord préalable, plan de test']
  ];

  var GRAV = { C: 'Critique', E: 'Élevé', M: 'Moyen', F: 'Faible' };
  var ARTICLES = { 4: '4 - Contexte de l\'organisation', 5: '5 - Leadership', 6: '6 - Planification', 7: '7 - Support', 8: '8 - Fonctionnement', 9: '9 - Évaluation des performances', 10: '10 - Amélioration' };
  var THEMES = { 5: 'A.5 - Mesures organisationnelles', 6: 'A.6 - Mesures liées aux personnes', 7: 'A.7 - Mesures physiques', 8: 'A.8 - Mesures technologiques' };
  var VERIF = {
    C: 'Examen documentaire ; entretien avec la direction', 5: 'Examen documentaire ; entretien', 6: 'Examen documentaire ; entretien ; questionnaire',
    7: 'Observation sur place ; examen documentaire', 8: 'Analyse de la configuration ; test de contrôle'
  };
  function pad(n) { return (+n < 10 ? '0' : '') + n; }
  function links(s) {
    return s ? s.split(' ').map(function (x) { return x[0] === 'A' ? 'ANSSI-' + x.slice(1) : 'CIS-' + x; }) : [];
  }
  function label(id) { return id.indexOf('ANSSI-') === 0 ? 'ANSSI ' + (+id.slice(6)) : 'CIS ' + id.slice(4); }
  var LIENS = {}, QUESTIONS = {}, n = 0;
  function entry(r, clause) {
    var parts = r[0].replace(/^A\./, '').split('.'), top = +parts[0];
    var id = 'ISO-' + (clause ? 'C' : 'A') + parts.map(pad).join('-');
    LIENS[id] = links(r[6]);
    QUESTIONS[id] = { public: r[5] === 's' ? 'tous' : 'tech', texte: r[2] };
    n++;
    return {
      id: id, src: 'ISO', num: n, ref: r[0], obligatoire: clause,
      domaine: clause ? ARTICLES[top] : THEMES[top], titre: r[1], question: r[2], attendus: r[7],
      methodeVerif: VERIF[clause ? 'C' : top], indicateur: '',
      correspondance: LIENS[id].length ? LIENS[id].map(label).join(', ') : 'Pas de mesure ANSSI ou CIS liée',
      gravite: GRAV[r[3]], cible: 3,
      dict: { D: r[4].indexOf('D') >= 0, I: r[4].indexOf('I') >= 0, C: r[4].indexOf('C') >= 0, T: r[4].indexOf('T') >= 0 }
    };
  }
  var ISO = CLAUSES.map(function (r) { return entry(r, true); }).concat(ANNEXE.map(function (r) { return entry(r, false); }));

  if (root.SSI_CATALOG) { root.SSI_CATALOG.ISO = ISO; root.SSI_CATALOG.ISO_LIENS = LIENS; }
  if (root.SSI_QUESTIONS) Object.keys(QUESTIONS).forEach(function (k) { root.SSI_QUESTIONS.items[k] = QUESTIONS[k]; });
})(typeof window !== 'undefined' ? window : globalThis);
