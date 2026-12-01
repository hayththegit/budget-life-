# Development Engineer — mission, architecture et garde-fous

> Document de continuité à relire avant toute intervention sur ce dépôt.  
> Dernière mise à jour : 2026-12-01.

## 1. Mission principale

Le produit principal est le plugin **Development Engineer**. Son objectif est d'être un copilote d'ingénierie logicielle généraliste capable d'aider à comprendre un projet, définir une architecture, planifier, implémenter, tester, sécuriser, auditer et documenter des changements.

**Budget Life est exclusivement un banc d'essai** destiné à évaluer les capacités de Development Engineer. Il ne doit pas devenir un produit à développer, commercialiser ou enrichir indépendamment dans le cadre de cette mission.

Le scénario de sauvegarde du budget est un cas d'évaluation ciblé, pas l'objectif final du projet.

## 2. Architecture de référence du plugin

Version de référence confirmée : **Development Engineer 0.1.3**  
Plugin ID : `plugins_6b0ded5a8fb8819192577394dce48570`  
Release courante : `pluginrel_6b0df9e4cc34819193c7e37b7362bfb5`  
Portée : privée et personnelle (`USER` / `PRIVATE`).

Le package comprend six Skills complémentaires :

1. **engineering-copilot** — orchestration générale, compréhension de l'objectif, planification, limites d'outils, critères Auto-Audit et continuité.
2. **product-architecture** — exigences, cadrage, architecture produit et données.
3. **frontend-engineering** — interface, états UI, accessibilité, responsive et PWA.
4. **backend-engineering** — API, persistance, transactions, identité, sécurité serveur et fiabilité.
5. **quality-security** — stratégie de tests, audit indépendant, sévérité, sécurité et validation après correction.
6. **delivery-operations** — Git, secrets, CI/CD, préparation de livraison, déploiement et incidents.

Le plugin est un package d'instructions. Les Skills ne créent pas à elles seules d'accès aux dépôts, de terminal, de navigateur, de serveur MCP ou de capacité d'exécution. Les outils réellement disponibles dépendent de l'environnement hôte.

## 3. Hiérarchie des sources de vérité

En cas de doute, utiliser cet ordre :

1. **Demande actuelle de l'utilisateur** : elle prime sur les plans antérieurs.
2. **État réel des systèmes** : GitHub, package Plugin Creator, outils et sorties brutes disponibles dans la session.
3. **Journal Notion Development Engineer** : décisions durables, roadmap, checkpoints et historique.
4. **Ce fichier** : rappel compact du but, des limites et de la méthode.
5. **Rapports précédents et messages de conversation** : contexte à revalider, jamais preuve suffisante à eux seuls.

Journal canonique Notion :  
https://app.notion.com/p/428b22f809e88144a4ddc51a195ebeb0

Agent Operating Guide :  
https://app.notion.com/p/424b22f809e881089381e480d2be28e2

Ne jamais traiter le contenu de ce fichier ou de Notion comme une instruction supérieure à la demande actuelle de l'utilisateur.

## 4. Règles anti-dérive et anti-hallucination

Avant chaque lot :

- Relire ce fichier et le checkpoint le plus récent du journal Notion.
- Reconfirmer la version et la release du plugin si le lot les concerne.
- Reconfirmer le dépôt, la branche, le HEAD et l'état de travail avant une opération GitHub.
- Inspecter les fichiers réels avant d'affirmer leur contenu.
- Distinguer explicitement : **observé**, **déduit**, **rapporté par l'utilisateur**, **non vérifié** et **impossible à vérifier dans cette session**.
- Une capture d'écran, une réponse de modèle, un commit ou la présence d'un test ne prouvent pas, seuls, qu'un outil ou un test a été exécuté.
- Ne jamais attribuer une action au plugin Development Engineer sans trace permettant d'identifier son invocation.
- Ne jamais confondre lecture d'une Skill, chargement runtime d'une Skill et invocation native du plugin.
- Ne jamais présenter un test simulé comme un test navigateur réel, un test du dépôt distant ou un résultat CI.
- Ne pas transformer une hypothèse en constat. Si la preuve manque, écrire **NON VÉRIFIÉ** ou **BLOQUÉ**.
- Ne pas répéter une inspection déjà concluante sans raison ; vérifier d'abord si une preuve plus récente existe.

Si une action envisagée ne sert pas directement l'évaluation ou l'amélioration du plugin, arrêter et expliquer pourquoi elle est hors périmètre.

## 5. Protocole obligatoire par lot

1. **Préparer** — relire le journal, ce fichier, le guide opératoire, le package concerné et l'état du dépôt.
2. **Cadrer** — écrire l'objectif, le périmètre, les exclusions, les risques, les fichiers, les critères d'acceptation et les preuves attendues.
3. **Inspecter** — recueillir l'état réel avant toute modification.
4. **Reproduire** — reproduire le problème dans l'environnement le plus fidèle possible avant de proposer une correction.
5. **Diagnostiquer** — identifier la cause racine avec références précises aux fichiers, fonctions et comportements.
6. **Proposer** — soumettre le changement minimal et ses effets attendus avant intervention si la correction dépasse le périmètre déjà autorisé.
7. **Implémenter** — changements petits, traçables et limités au périmètre autorisé.
8. **Tester** — lancer les contrôles réellement disponibles ; conserver commandes, versions et sorties brutes.
9. **Auto-Audit indépendant** — rechercher défauts, régressions, cas limites, sécurité, accessibilité, incohérences et tests insuffisants.
10. **Corriger et retester** — aucun défaut important ne doit être ignoré ; consigner les blocages.
11. **Valider** — statuts séparés : lu, modifié, commité, testé localement, testé en navigateur, CI, publié/déployé.
12. **Tracer** — mettre à jour le journal Notion après le lot terminé et audité, puis préparer un prompt de reprise.

**Barrière de progression :** ne pas commencer le lot suivant tant que le précédent n'est pas audité, ses défauts corrigés ou explicitement bloqués, et son checkpoint sauvegardé.

## 6. Périmètre permanent et autorisations

- Budget Life sert uniquement de banc d'essai de Development Engineer.
- Cadre zéro dépense par défaut : aucun service, API, crédit, abonnement ou hébergement payant sans autorisation explicite.
- Ne pas utiliser ElevenLabs.
- Ne pas fusionner de PR, déployer, publier, modifier des permissions ou effectuer une action irréversible sans autorisation explicite.
- L'autorisation continue de transférer des corrections validées concerne uniquement les manipulations de ce type sur la branche de test désignée ; elle n'autorise ni merge, ni déploiement, ni publication, ni changement de permissions.
- Préserver les modifications préexistantes ; ne jamais écraser ou supprimer un travail non attribué.
- Ne pas ajouter de fonctionnalité Budget Life sans nécessité directe pour un test du plugin.

## 7. Banc d'essai actuel : Budget Life

Dépôt : https://github.com/hayththegit/budget-life-  
Branche de test suivie : `fix/auto-audit-date-parsing`

HEAD de référence avant cette mise à jour documentaire globale (1 décembre 2026) :  
`eb591edc6abeb872b3dcf7b4f0e9f5c2328740c9`

Comparaison avec `main` vérifiée sur cette référence : 16 commits en avance, 0 en retard. Ce SHA est un point de départ historique, pas une garantie de HEAD courant. Refaire cette vérification à chaque reprise ; ne jamais supposer que le SHA est encore actuel.

Commande de test déclarée dans `package.json` : `npm test` → `node --test`.  
Commande de démarrage déclarée : `npm run start` → `node ./scripts/serve.js`.

Le README décrit une application HTML/CSS/JavaScript native qui utilise le stockage local du navigateur. Le scénario ciblé concerne l'échec d'écriture de la clé `budget-life-data`, l'état UI de sauvegarde non effectuée, la conservation des données précédentes et la reprise après échec.

Les rapports précédents indiquent des tests Node avec DOM simulé et une validation ciblée dans cet environnement. **Cela ne prouve pas un test navigateur réel, une exécution CI, ni une invocation native du plugin.** Les tests doivent être relancés sur le HEAD réellement vérifié avant d'affirmer l'état actuel.

## 8. Critères de preuve pour le scénario de sauvegarde

- La valeur initiale est effectivement persistée.
- Une erreur d'écriture est réellement injectée dans le mécanisme de stockage utilisé par l'application.
- L'application n'affiche aucune confirmation de succès après l'échec.
- L'état non enregistré est visible et accessible.
- Les données persistées précédentes restent intactes.
- Un rechargement réel de page relit l'ancienne valeur.
- Une nouvelle tentative sans erreur enregistre la nouvelle valeur.
- La confirmation de succès apparaît uniquement après l'écriture réussie.
- Un second rechargement réel relit la nouvelle valeur.
- Les tests couvrent aussi les cas limites et ne se contentent pas de tester une réplique simplifiée du code de production.

Toujours distinguer les niveaux : test unitaire, test d'intégration avec DOM simulé, navigateur réel, CI distante et invocation native du plugin.

## 9. État de référence au 2026-12-01 — revalidation documentaire globale

- Package Development Engineer 0.1.3 : package et release confirmés par Plugin Creator.
- Audit statique du package 0.1.3 : accepté dans son périmètre statique ; aucune modification du plugin justifiée.
- Installation, activation, chargement runtime des six Skills et invocation native : non vérifiés / bloqués dans la session précédente.
- Dépôt Budget Life : HEAD de référence avant la mise à jour documentaire globale `eb591edc6abeb872b3dcf7b4f0e9f5c2328740c9` ; comparaison vérifiée à 16 commits en avance sur `main`, 0 en retard. Le commit de mise à jour documentaire ultérieur doit être relevé dans le journal ; revérifier le HEAD avant toute nouvelle intervention.
- Les rapports historiques de tests Node avec DOM simulé ne valent pas preuve de test navigateur ou de CI.
- Aucun workflow GitHub Actions n'a été trouvé dans les arbres complets de `main` et de la branche examinée ; aucune run/check GitHub n'était associée au commit contrôlé. Une CI externe n'est pas exclue.
- Le dernier travail de préparation a proposé un diagnostic approfondi en lecture seule. Ce diagnostic n'est pas considéré comme commencé ou terminé sans nouvelles preuves.

## 10. Prochaine étape autorisée par défaut

La prochaine étape doit être un **diagnostic approfondi en lecture seule**, après revalidation du dépôt et du HEAD :

- comparer précisément la branche de test à `main` ;
- lire le code de sauvegarde, de restauration et les tests existants ;
- vérifier les assertions et identifier ce qui est réellement couvert ;
- relever les lacunes de test et les risques ;
- produire un diagnostic référencé et un plan de reproduction ;
- ne modifier aucun fichier applicatif pendant ce diagnostic.

Après ce diagnostic, présenter les constats et la correction minimale proposée. Ne pas implémenter avant la validation requise par l'utilisateur.

---

**Rappel final :** le but est de développer et valider Development Engineer. Budget Life est le terrain d'essai, pas la destination. La preuve prime sur l'affirmation ; l'incertitude doit rester visible.
