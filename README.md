# SSI Audit : maturité ANSSI, CIS, ISO 27001, NIS 2, risques ISO 27005 ou EBIOS RM

**Outil web d'audit de maturité de la sécurité des systèmes d'information, pour les TPE et les PME.**

On évalue chaque mesure de sécurité sur l'échelle COBIT 2019. L'outil calcule ensuite les écarts, les priorités et les risques. Il construit le plan d'action et produit un classeur Excel complet. Il fonctionne directement dans le navigateur, sans installation ni compte.

**[Ouvrir l'application](https://ameliegarnier.github.io/Audit-Maturite-SSI/)** · [Répondre au questionnaire standard](https://ameliegarnier.github.io/Audit-Maturite-SSI/questionnaire.html#standard)

![Tableau de bord de l'audit Global Green](docs/captures/tableau-de-bord.png)

## L'outil en 33 secondes

<p align="center">
  <a href="https://ameliegarnier.github.io/Audit-Maturite-SSI/docs/video/ssi-audit-demo.mp4"><img src="docs/video/ssi-audit-demo.gif" width="400" alt="Démonstration : questionnaire, maturité par domaine, simulateur qui fait passer les risques critiques de 43 à 0, carte des risques, planning, export Excel, référentiels ANSSI, CIS, ISO 27001 et NIS 2, analyse de risques ISO 27005 ou EBIOS RM"></a>
</p>

<p align="center"><a href="https://ameliegarnier.github.io/Audit-Maturite-SSI/docs/video/ssi-audit-demo.mp4">Voir la vidéo avec le son</a> (données de démonstration, affichage simplifié ; le passage de 43 à 0 est une projection)</p>

## Origine du projet

**SSI Audit a été conçu et développé par Amélie Garnier.**

L'outil s'appuie sur un travail de groupe réalisé dans le cadre du **Mastère ERIS (ORT Toulouse)** : la *matrice d'audit de maturité SSI* du cas d'étude **Global Green**. Ce classeur Excel a été construit par le **Groupe ERIS 2 : Julien Escarre, Tommy Soler et Amélie Garnier.**

Il contient le catalogue des mesures, les questions d'audit, les règles de calcul, le registre des preuves, la synthèse et le plan de déploiement. À partir de cette matrice, Amélie Garnier a créé une application réutilisable pour n'importe quelle organisation, avec plusieurs ajouts :

- un questionnaire en ligne en langage courant, qui génère l'audit automatiquement ;
- un tableau de bord interactif ;
- le suivi du plan d'action et des indicateurs ;
- le référentiel ISO 27001 et l'analyse de risques, au choix ISO 27005 ou EBIOS RM ;
- la préparation à NIS 2 ;
- l'export Excel au format de la matrice d'origine.

L'audit Global Green est fourni comme **jeu de démonstration**. Il reprend la matrice v1.3 : 88 points de contrôle, 29 preuves, 11 chantiers et 5 jalons. Les noms de personnes et d'entreprises réelles y sont remplacés par leur rôle. Les calculs de l'outil sont vérifiés contre ceux du classeur Excel, point par point (voir [Tests](#tests)).

## Référentiels

| Référentiel | Contenu |
|---|---|
| **Guide d'hygiène informatique de l'ANSSI** | 42 mesures, numérotation officielle, regroupées en 10 domaines |
| **CIS Telework and Small Office Network Security Guide** (v8.1) | 20 points de contrôle rédigés à partir du guide, pour la box, le routeur et le Wi-Fi, au bureau comme à domicile. Numérotation C01 à C20 propre à l'outil ; C20 (filtrage MAC) est un ajout que le guide déconseille |
| **ISO/IEC 27001:2022** (optionnel) | 25 exigences des articles 4 à 10 et 93 mesures de l'annexe A, avec déclaration d'applicabilité |
| **NIS 2** (optionnel) | 5 obligations de la directive (UE) 2022/2555 et 20 objectifs du référentiel ReCyF de l'ANSSI (version de travail 2.5) |
| **ISO/IEC 27005:2022** | Démarche d'analyse de risques : scénarios, traitement, risque résiduel, acceptation |
| **EBIOS Risk Manager** (au choix) | Méthode de l'ANSSI, guide v1.5 : cinq ateliers, du cadrage au traitement |
| **Échelle de capacité COBIT 2019** | Niveaux 0 (Incomplet) à 5 (Optimisé) : niveau actuel constaté et cible à 12 mois |
| **Contrôles spécifiques** | Mesures ajoutées par l'auditeur, par exemple pour les logiciels métier (EBP, CRM, Excel, messagerie… dans la démo) |

## Fonctionnalités

| Module | Contenu |
|---|---|
| **Guide** | Cinq étapes affichées en haut de page (organisation, évaluation, risques, plan d'action, restitution), avec un bouton vers la prochaine chose à faire. Il peut être masqué |
| **Saisie assistée** | Listes de propositions à la place des champs vides, adaptées à l'audit ouvert (échéances calculées, responsables déjà cités, preuves attendues). Le choix « Autre » permet toujours d'écrire son propre texte |
| **Thème** | Clair ou sombre, au choix, avec un bouton en haut de page. L'impression se fait toujours en clair |
| **Audits** | Plusieurs organisations, création depuis le catalogue, duplication, import et export JSON |
| **Organisation** | Référence, version, destinataires, classification, contexte, implantation, périmètre, acteurs, enjeux, documents de référence, points forts, historique des versions |
| **Questionnaire** | Questionnaire standard par lien fixe ou questionnaire personnalisé. Chaque personne (direction, informatique, salariés) répond en langage courant ; les réponses sont agrégées et **génèrent l'audit** |
| **Matrice d'audit** | Fiche par point de contrôle, avec l'essentiel d'abord (niveau, constat, action, responsable, échéance), le reste dans des rubriques à ouvrir, et un bouton « Mesure suivante ». Elle couvre : question, attendus, retenue (Oui / Allégée / Non) et justification, constat, causes, conséquences, points forts, couverture documentaire, preuves, fiabilité, règle écrite, niveau et cible COBIT, gravité, DICT, 8 méthodes de vérification, action corrective et suivi |
| **Calculs automatiques** | Écart, criticité, priorité P1 à P3, risque initial, résiduel actuel et résiduel prévisionnel (gravité × vraisemblance) |
| **Tableau de bord** | Synthèse rédigée de l'audit, maturité par domaine sur l'échelle COBIT, priorités des écarts, évolution du risque, cartographie gravité × vraisemblance, critères DICT, méthodes de vérification, dix écarts les plus critiques. Chaque élément ouvre la matrice filtrée |
| **Graphiques interactifs** | Simulateur du plan d'action (curseur : effet des actions les plus critiques sur le risque et la maturité), maturité en liste, radar ou barres, chantiers à déplacer directement dans le diagramme de Gantt, évolution des KPI par période |
| **Analyse de risques** | Registre de scénarios ISO 27005 reliés aux mesures, 15 scénarios types, cartographies du risque actuel et résiduel modifiables en déplaçant les numéros, acceptation par le propriétaire du risque |
| **ISO 27001** | Exigences du système de management, déclaration d'applicabilité, reprise des niveaux ANSSI et CIS |
| **NIS 2** | Première orientation (secteur, taille), profil essentiel ou important, objectifs de sécurité, rappel des délais de notification |
| **Plan d'action** | Chantiers reliés aux mesures (actions clés, responsable, échéance, coût, indicateur de réussite), activités récurrentes, jalons et critères de passage, diagramme de Gantt. Statut et avancement restent liés : un chantier « Fait » passe à 100 % |
| **Preuves** | Registre PR-xx : type, source, date, statut de collecte, ce que la preuve établit, points de contrôle qui la citent |
| **KPI** | Indicateurs manuels avec historique des mesures, et indicateurs calculés à partir de la matrice |
| **Exports** | Classeur Excel au format de la matrice d'origine, JSON, impression et PDF |

| Matrice d'audit | Fiche d'un point de contrôle |
|---|---|
| ![Matrice d'audit](docs/captures/matrice.png) | ![Fiche d'un point de contrôle](docs/captures/fiche.png) |

| Plan d'action et Gantt | Registre des preuves |
|---|---|
| ![Plan d'action et diagramme de Gantt](docs/captures/plan-action.png) | ![Registre des preuves](docs/captures/preuves.png) |

![Priorités, évolution du risque et cartographie](docs/captures/tableau-de-bord-risques.png)

![Simulateur du plan d'action : effet des actions sur le risque et la maturité](docs/captures/simulateur.png)

![Tableau de bord en thème sombre](docs/captures/theme-sombre.png)

## ISO 27001 et ISO 27005

### ISO 27001 : exigences et déclaration d'applicabilité

Le référentiel s'active à la création de l'audit, dans *Organisation* ou dans l'onglet *ISO 27001*.

- **Reprise des évaluations.** Quand une mesure ISO est liée à des mesures ANSSI ou CIS déjà évaluées, l'outil reprend le niveau **le plus faible** et marque le point « niveau repris » (fiabilité *Présomption*). Dès que l'auditeur choisit un niveau, le point devient une évaluation propre.
- **Pas de double compte.** Dans la vue « Tous » du tableau de bord, un niveau repris n'est pas compté une seconde fois. On peut aussi afficher « Hors ISO » ou « ISO 27001 » seul.
- **Déclaration d'applicabilité.** Chacune des 93 mesures est applicable ou exclue, avec une justification. Si un risque du registre s'appuie sur la mesure, la justification est proposée automatiquement. Les exigences des articles 4 à 10 ne peuvent pas être exclues.
- **Questionnaire dédié** à lien fixe : [`questionnaire.html#iso27001`](https://ameliegarnier.github.io/Audit-Maturite-SSI/questionnaire.html#iso27001).

| Avancement par thème | Déclaration d'applicabilité |
|---|---|
| ![Avancement ISO 27001 par thème](docs/captures/iso27001.png) | ![Déclaration d'applicabilité ISO 27001](docs/captures/declaration-applicabilite.png) |

### ISO 27005 : analyse de risques

| Étape | Dans l'outil |
|---|---|
| Critères | Seuil d'acceptation au choix : score de 3, 7 (par défaut) ou 11 sur 16 |
| Identification | Scénario, biens concernés, source, vulnérabilités, conséquences, propriétaire, critères DICT |
| Analyse | Gravité × vraisemblance. La vraisemblance est déduite de la maturité moyenne des mesures liées ; l'auditeur peut la fixer lui-même |
| Évaluation | Comparaison au seuil : acceptable ou à traiter |
| Traitement | Réduire, partager, éviter ou conserver |
| Risque résiduel | Pour « Réduire », calculé avec les cibles des mesures liées ; modifiable |
| Acceptation | Demandée quand le risque résiduel dépasse le seuil : nom, date, prochaine revue |

![Analyse de risques ISO 27005](docs/captures/analyse-risques.png)

> Les 15 scénarios de la démonstration sont des scénarios types ajoutés par l'outil : ils ne font pas partie de la matrice Global Green d'origine.

### EBIOS RM : l'autre méthode au choix

L'ISO 27005 est un cadre international qui laisse le choix de la méthode. EBIOS Risk Manager est la méthode de l'ANSSI, conforme à ce cadre. Un bouton permet de passer de l'une à l'autre **sans rien perdre** : le registre des risques est commun.

![Ateliers EBIOS RM](docs/captures/ebios-rm.png)

| Atelier | Dans l'outil |
|---|---|
| 1. Cadrage et socle | Cadre de l'étude, valeurs métier, biens supports, événements redoutés. Le socle vient de l'audit |
| 2. Sources de risque | Couples source et objectif visé, pertinence calculée, couples retenus |
| 3. Scénarios stratégiques | Niveau de menace de l'écosystème, chemins d'attaque, gravité issue des événements redoutés |
| 4. Scénarios opérationnels | Mode opératoire (connaître, rentrer, trouver, exploiter) et vraisemblance |
| 5. Traitement | Registre commun : option, risque résiduel, acceptation |

Un contenu type pour TPE et PME remplit les ateliers en un clic. L'addition qui donne la pertinence d'un couple est une règle propre à l'outil ; la vraisemblance peut être déduite de la maturité des mesures ou fixée par l'auditeur.

> EBIOS est une marque déposée du Secrétariat général de la défense et de la sécurité nationale. **Cet outil n'a pas le label EBIOS Risk Manager de l'ANSSI.**

### NIS 2

![Préparation à NIS 2](docs/captures/nis2.png)

- **Orientation.** D'après le secteur et la taille, l'outil indique si l'organisation est a priori hors champ, entité importante ou entité essentielle. Le [simulateur de l'ANSSI](https://messervices.cyber.gouv.fr/nis2) fait référence.
- **Contenu.** 5 obligations de la directive (enregistrement, direction, notification à 24 h, 72 h et 1 mois) et 20 objectifs de sécurité. Les objectifs 16 à 20 ne visent que les entités essentielles.
- **Reprise.** Les niveaux ANSSI, CIS et ISO déjà évalués servent de point de départ, sans double compte.
- **Questionnaire dédié** : [`questionnaire.html#nis2`](https://ameliegarnier.github.io/Audit-Maturite-SSI/questionnaire.html#nis2).

> État du droit au 24 décembre 2026 : la loi française de transposition est adoptée depuis le 15 décembre 2026, mais sa promulgation, ses décrets et le référentiel définitif restent à venir. Le contenu devra être mis à jour.

## Questionnaire et audit automatique

1. **Diffuser le questionnaire.**
   - Le **questionnaire standard** est un lien fixe, à utiliser sans préparation : [`questionnaire.html#standard`](https://ameliegarnier.github.io/Audit-Maturite-SSI/questionnaire.html#standard). Il pose une question par mesure ANSSI et CIS.
   - Le **questionnaire personnalisé** se crée depuis l'onglet *Questionnaire*. Il reprend les mesures retenues de l'audit et les contrôles spécifiques.
2. **Répondre.** Chaque répondant indique sa fonction. Les salariés ne voient que les questions d'usage ; la direction et la personne qui gère l'informatique voient aussi les questions techniques. Les réponses sont enregistrées en brouillon au fil de l'eau.
3. **Générer l'audit.** Les réponses sont converties en niveaux COBIT. L'écart, la criticité, la priorité, les risques, le plan d'action et le tableau de bord sont alors recalculés.

| Réponse | Niveau COBIT |
|---|---|
| Non, ce n'est pas fait | 0 · Incomplet |
| Parfois, au cas par cas | 1 · Initial |
| Oui, régulièrement, mais sans règle écrite | 2 · Géré |
| Oui, et une règle ou procédure écrite existe | 3 · Défini |
| Oui, avec une règle écrite et des contrôles réguliers | 4 · Mesuré |
| Oui, contrôlé et amélioré en continu | 5 · Optimisé |
| Je ne sais pas / Non concerné | Exclu du calcul, signalé |

Les réponses sont agrégées par **médiane** (par défaut), par **minimum** (choix prudent) ou par **moyenne**, arrondie à l'inférieur. Pour chaque mesure, l'outil :

- inscrit le détail des réponses et les commentaires dans le constat ;
- coche la méthode *Questionnaire* et marque la fiabilité *Présomption* ;
- signale les réponses **divergentes** (écart d'au moins 2 niveaux) et les questions **méconnues** (majorité de « Je ne sais pas »), à vérifier en entretien ;
- propose « non retenue » quand la majorité répond « Non concerné » ;
- ajoute la preuve au registre et propose une action corrective.

> Un audit issu d'un questionnaire est **déclaratif** : il donne une photographie rapide, à confirmer par l'examen des preuves.

| Page du répondant | Résultats et génération de l'audit |
|---|---|
| ![Page du répondant](docs/captures/questionnaire-repondant.png) | ![Résultats du questionnaire](docs/captures/questionnaire-resultats.png) |

Deux modes de collecte existent, selon l'hébergement :

| Mode | Diffusion | Collecte des réponses |
|---|---|---|
| Local (GitHub Pages) | Lien fixe (standard) ou lien contenant la liste des questions | Sur le même navigateur, intégration directe (bouton *Actualiser*) ; ailleurs, le répondant télécharge un fichier `.json` que l'auditeur importe |
| Serveur (PHP) | Lien à jeton secret (256 bits, stocké haché) | Réponses déposées sur le serveur, bouton *Actualiser* |

## Méthode de calcul

Les règles sont celles de l'onglet « Méthode » de la matrice d'origine.

| Élément | Règle |
|---|---|
| Écart | Cible − niveau actuel (0 si la cible est atteinte) |
| Criticité | Écart × poids du risque (Critique 4, Élevé 3, Moyen 2, Faible 1) |
| Priorité | P1 si criticité ≥ 12 (3 mois) · P2 de 8 à 11 (6 mois) · P3 de 1 à 7 (12 mois) · OK si la cible est atteinte |
| Vraisemblance | Niveau COBIT 0 → 4 · 1 → 3 · 2 → 2 · 3 et plus → 1 |
| Score de risque | Gravité × vraisemblance (1 à 16) : ≥ 12 Critique · 8 à 11 Élevé · 4 à 7 Moyen · 1 à 3 Faible |
| Risque résiduel actuel | Recalculé avec le niveau atteint, uniquement quand « Action réalisée » est cochée ; sinon égal au risque initial |
| Risque résiduel prévisionnel | Calculé avec la cible ; il ne descend jamais à zéro |
| Mesure non retenue | Ni écart ni priorité, exclue des moyennes ; son risque reste coté et sa justification est conservée (« Éléments non retenus ») |
| Mesure allégée | Reste évaluée ; seule la partie écartée est justifiée |

## Export Excel

**Exporter Excel** produit un classeur au format de la matrice d'origine. Il contient 11 onglets, auxquels s'ajoutent *Audit ISO 27001*, *Déclaration d'applicabilité*, *Audit NIS 2*, *Ateliers EBIOS RM* et *Analyse de risques* quand ils sont utilisés. Il s'ouvre sur la **Synthèse**, avec ses graphiques, puis : Présentation, Méthode, Audit ANSSI, Audit CIS Télétravail, Audit logiciels, Registre des preuves, Éléments non retenus, Plan d'action, Plan de déploiement (Gantt) et Indicateurs.

- **Calculs :** dans les onglets d'audit, l'écart, la criticité, la priorité et les risques sont de **vraies formules Excel**. Le classeur se recalcule si on le modifie.
- **Saisie :** les cellules à remplir sont en jaune pâle, avec des listes déroulantes (retenue, fiabilité, règle écrite, niveaux, gravité, statut).
- **Couleurs :** les priorités et les niveaux de risque sont colorés par une mise en forme conditionnelle.
- **Graphiques :** l'onglet Synthèse contient les graphiques de la matrice d'origine (radar des domaines ANSSI, thèmes CIS, évolution du risque, logiciels), reliés aux cellules de leurs tableaux.
- **Sécurité :** le fichier est généré dans le navigateur, sans dépendance, et l'injection de formules est neutralisée.

![Onglet Synthèse de l'export Excel](docs/captures/export-excel-synthese.png)

## Démarrage

### 1. En ligne ou en local (sans serveur)

L'application est publiée sur **GitHub Pages** : <https://ameliegarnier.github.io/Audit-Maturite-SSI/>. Pour la faire tourner sur son poste, il suffit de servir le dossier :

```bash
python3 -m http.server 8000
```

puis d'ouvrir <http://localhost:8000/>.

Sans PHP, l'application passe automatiquement en **mode local** : les audits sont enregistrés dans le navigateur (`localStorage`). Pensez à les sauvegarder en JSON, car vider le cache du navigateur les efface. Pour découvrir l'outil, cliquez sur **Charger la démo**.

### 2. Serveur PHP (multi-postes, base SQLite)

Il faut PHP 8.1 ou plus récent avec `pdo_sqlite`, et Apache avec `AllowOverride All` pour que le `.htaccess` soit pris en compte.

```bash
php -S 127.0.0.1:8080
```

Lorsque `api.php` répond, l'application passe en **mode serveur** et enregistre les audits dans `data/ssi-audit.sqlite`.

Sans mot de passe, le serveur ne répond qu'au réseau local. Pour **protéger l'accès par mot de passe** et l'ouvrir à Internet, générez un hachage :

```bash
php -r "echo password_hash('VotreMotDePasse', PASSWORD_DEFAULT), PHP_EOL;"
```

Collez-le ensuite dans `config.php` (`password_hash`).

### 3. Docker

```bash
docker compose up -d --build
```

L'application est alors disponible sur <http://localhost:8080>.

## Sécurité

- **Navigateur :**
  - Content-Security-Policy stricte : aucun script externe ni en ligne, Chart.js et polices hébergés localement.
  - Échappement systématique des données affichées.
  - Neutralisation de l'injection de formules dans l'export Excel.
  - Protection contre le détournement de clic (clickjacking) : la page reste masquée si elle est affichée dans le cadre d'un autre site, y compris sur GitHub Pages où l'en-tête `frame-ancestors` n'est pas disponible.
- **API :**
  - Requêtes préparées (PDO), validation du schéma et de l'échelle COBIT.
  - Corps de requête limité à 8 Mo, identifiants filtrés par liste blanche.
  - En-tête `X-Requested-With` obligatoire et jeton CSRF sur les écritures.
- **Session :**
  - Cookie `HttpOnly` et `SameSite=Strict` (`Secure` en HTTPS), `session_regenerate_id` à la connexion.
  - Mot de passe vérifié par `password_verify`, délai aléatoire après chaque échec.
  - Verrouillage enregistré en base : 15 minutes après 5 échecs depuis une même adresse IP, et pour tous après 50 échecs (attaque distribuée). Pendant le blocage, le mot de passe n'est pas vérifié. Changer de navigateur ou de cookie ne contourne pas le verrou.
- **Serveur :**
  - `data/`, `lib/` et `config.php` sont inaccessibles depuis le Web.
  - En-têtes `nosniff`, `X-Frame-Options`, `Referrer-Policy` et `Permissions-Policy`.
- **Questionnaire :**
  - Jeton aléatoire de 256 bits, stocké uniquement haché (SHA-256).
  - Réponses validées : questions connues, valeurs bornées, commentaires limités à 1 000 caractères.
  - Plafond de 500 réponses par campagne et délai minimal entre deux envois.
- **Données personnelles :**
  - Information des répondants, nom facultatif, effacement des réponses sur l'appareil.
  - Supprimer un audit efface ses questionnaires et leurs réponses.
  - Empreintes de connexion salées par une valeur aléatoire propre à l'installation.
- **Traçabilité :** journal des enregistrements et suppressions, conservé 12 mois, avec le client pseudonymisé.

> En production, placez `data/` hors de la racine web (`data_dir` dans `config.php`) et servez l'application en HTTPS. Derrière un reverse proxy, faites transmettre l'adresse IP réelle du client (sinon toutes les tentatives de connexion semblent venir du proxy).

### Tests de sécurité réalisés

| Test | Résultat |
|---|---|
| Injection de code (XSS) : audit importé avec du HTML et des scripts dans 2 119 champs, affiché dans toutes les vues ; test refait sur 4 860 champs avec l'ISO, NIS 2 et les risques | Aucune exécution, contenu affiché comme du texte |
| Réponse piégée au questionnaire, déposée directement par l'API (nom et commentaires) | Aucune exécution |
| Appel de l'API sans en-tête `X-Requested-With`, écriture sans jeton CSRF | Refusés (403) |
| Lien de questionnaire inventé, identifiant `../../etc/passwd`, corps de 9 Mo | Refusés |
| Envois rapprochés au questionnaire | Bloqués (10 s minimum par client) |
| 6 tentatives de connexion erronées, avec un navigateur et un cookie différents à chaque fois | 6e tentative refusée (429), même avec le bon mot de passe |
| Page chargée dans le cadre d'un site tiers | Contenu masqué |
| Accès depuis Internet à un serveur sans mot de passe | Refusé (403) |
| Suppression d'un audit : réponses au questionnaire associées | Effacées |
| Recherche de secrets dans le code et l'historique Git | Aucun |

Ces tests sont une revue de code et des essais ciblés, pas un test d'intrusion complet.

### Limites connues

- **GitHub Pages / mode local :** les audits sont stockés non chiffrés dans le navigateur ; éviter les postes partagés et exporter en JSON. Les en-têtes de sécurité HTTP ne peuvent pas être définis (seule la politique de sécurité de la page s'applique).
- **Questionnaire :** toute personne disposant du lien peut répondre ; les réponses sont déclaratives et l'audit généré reste une présomption à confirmer par des preuves.
- **Styles en ligne autorisés** (`style-src 'unsafe-inline'`) pour l'affichage des graphiques et jauges ; les scripts, eux, restent strictement bloqués.

## Architecture

```
├── index.html                 Application (page unique)
├── questionnaire.html         Page du répondant
├── mentions-legales.html      Mentions légales, confidentialité, sources et licences
├── NOTICE.md                  Contenus tiers et périmètre de la licence MIT
├── api.php                    API JSON : audits et questionnaires (mode serveur)
├── login.php, config.php      Connexion et configuration (mode serveur)
├── lib/
│   ├── bootstrap.php          Session, CSRF, base SQLite, journal
│   └── questionnaire.php      Campagnes, jetons, dépôt et lecture des réponses
├── assets/
│   ├── js/calc.js             Moteur de calcul (testable sous Node)
│   ├── js/iso.js              ISO 27001, ISO 27005 et NIS 2 : reprise, orientation, déclaration d'applicabilité, risques (testable sous Node)
│   ├── js/ebios.js            Ateliers EBIOS RM : pertinence, menace, avancement, contenu type
│   ├── js/app.js              Interface, vues, graphiques
│   ├── js/export-xlsx.js      Export Excel au format de la matrice d'audit
│   ├── js/xlsx-lite.js        Générateur .xlsx autonome (styles, formules, listes)
│   ├── js/store.js            Persistance : serveur ou navigateur
│   ├── js/qshared.js          Questions, liens, agrégation des réponses
│   ├── js/questionnaire.js    Page du répondant
│   ├── js/frame-guard.js      Protection contre l'affichage dans un cadre (clickjacking)
│   ├── data/catalog-data.js   Mesures ANSSI et CIS (question, attendus, méthode, indicateur, gravité, cible, DICT)
│   ├── data/catalog-iso.js    ISO 27001 : exigences, annexe A, questions et liens ANSSI / CIS
│   ├── data/catalog-nis2.js   NIS 2 : obligations, objectifs de sécurité et liens
│   ├── data/scenarios.js      15 scénarios de risque types
│   ├── data/catalog.js        Listes de valeurs, KPI par défaut
│   ├── data/questions.js      Questions en langage courant et échelle de réponse
│   ├── data/suggestions.js    Propositions des listes de saisie
│   ├── data/demo-globalgreen.js  Démonstration : audit Global Green (matrice v1.3)
│   ├── css/style.css          Styles (thèmes clair et sombre, ordinateur et téléphone)
│   ├── fonts/                 Polices Fraunces, Hanken Grotesk et JetBrains Mono auto-hébergées (licence SIL OFL)
│   └── vendor/chart.umd.min.js   Chart.js 4 (licence MIT)
├── tests/
│   ├── calc.test.js           Tests du moteur
│   └── fixtures/              Valeurs calculées par la matrice Excel Global Green
├── docs/captures/             Captures d'écran
├── docs/video/                Vidéo de démonstration
└── Dockerfile, docker-compose.yml
```

## Tests

```bash
node tests/calc.test.js
```

Les 33 tests vérifient les règles de calcul, les ateliers EBIOS RM, les catalogues ISO 27001 et NIS 2, l'orientation NIS 2, la reprise des niveaux et la cotation des risques. Ils comparent aussi l'outil à la **matrice Excel d'origine** :

- les **88 points de contrôle** sont identiques (écart, criticité, priorité, risque initial, actuel et prévisionnel) ;
- les **indicateurs de la synthèse** sont identiques : niveaux par domaine, par thème et par logiciel, priorités, évolution du risque, DICT et méthodes de vérification.

## Limites

- **ISO 27001 :** l'outil prépare une démarche, il ne vaut ni audit de certification ni conformité. Les intitulés et les questions sont des reformulations ; le texte de la norme, payant, fait foi. Les liens entre l'ISO et les mesures ANSSI ou CIS sont proposés par l'outil, ils ne sont pas officiels.
- **NIS 2 :** préparation fondée sur une version de travail du référentiel ; ce n'est ni un avis juridique ni une preuve de conformité.
- Les intitulés ANSSI et CIS sont résumés ou reformulés en français : se reporter au [guide d'hygiène de l'ANSSI](https://cyber.gouv.fr/publications/guide-dhygiene-informatique) et au guide CIS pour le texte de référence.
- Seule l'échelle de capacité de COBIT 2019 est utilisée, pas le référentiel complet.
- En mode local, les données restent dans un seul navigateur : exportez-les régulièrement.

## Autrice et crédits

- **Conception et développement de l'outil :** Amélie Garnier.
- **Matrice d'audit de maturité SSI Global Green** (classeur Excel d'origine, catalogue, méthode et jeu de démonstration) : Groupe ERIS 2, composé de Julien Escarre, Tommy Soler et Amélie Garnier. Mastère ERIS, ORT Toulouse.
- **Chart.js** © Chart.js Contributors, licence MIT.
- **Fraunces** © The Fraunces Project Authors, **Hanken Grotesk** © The Hanken Grotesk Project Authors et **JetBrains Mono** © The JetBrains Mono Project Authors, licence SIL Open Font License 1.1.

## Licence

**Code** sous licence MIT : voir [`LICENSE`](LICENSE).

**Contenus tiers** (ANSSI, CIS, ISO, NIS 2, cas Global Green) : non couverts par la licence MIT, voir [`NOTICE.md`](NOTICE.md). Les points de contrôle CIS sont réservés à un usage non commercial.
