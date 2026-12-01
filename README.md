# Budget Life

Prototype mobile-first de suivi budgétaire personnel. Dans le cadre du projet **Development Engineer**, ce dépôt est exclusivement un banc d'essai technique pour évaluer le plugin ; il ne constitue pas le produit principal ni une autorisation d'ajouter des fonctionnalités hors scénario de test.

## Rôle dans le projet Development Engineer

Ce dépôt est utilisé comme banc d'essai contrôlé pour évaluer les capacités du plugin Development Engineer : inspection d'un dépôt existant, diagnostic, stratégie de tests, gestion des erreurs de persistance, Auto-Audit et traçabilité.

Le scénario de sauvegarde en cas d'échec est un cas de test ciblé. Les résultats doivent distinguer les tests unitaires Node, les tests avec DOM simulé, les tests dans un navigateur réel et les contrôles CI. La présence d'un test dans le dépôt ne prouve pas qu'il a été exécuté ; un résultat simulé ne vaut pas preuve navigateur ou CI.

Les règles de périmètre, le protocole de reprise et les critères de preuve sont consignés dans [DEVELOPMENT_ENGINEER_MISSION.md](./DEVELOPMENT_ENGINEER_MISSION.md).

## Objectif du MVP

Afficher l'argent réellement disponible après les dépenses déjà payées et les obligations encore à régler, puis calculer un plafond quotidien jusqu'à la prochaine rentrée d'argent.

## Fonctionnalités

- Cycle budgétaire : solde de départ, date de début, prochaine rentrée, objectif quotidien.
- Dépenses et revenus effectivement reçus.
- Réservations d'obligations avec échéance et action « Marquer payé ».
- Tableau de bord : disponible réel, revenus reçus, dépenses payées, réservations et plafond quotidien.
- Export et import d'une sauvegarde JSON avec validation.
- Stockage local dans le navigateur, sans compte, serveur, API payante ou connexion bancaire.

## Règle de calcul

`disponible = solde de départ + revenus reçus du cycle - dépenses payées du cycle - réservations impayées dues au plus tard à la prochaine rentrée`

Les revenus et dépenses sont pris en compte uniquement si leur date est comprise entre la date de début du cycle et la date de rentrée, bornes incluses. Les opérations sans date valide sont ignorées dans les totaux du cycle. Une réservation impayée en retard reste comptée ; une réservation dont l'échéance est après la prochaine rentrée est affectée au cycle suivant. Une réservation marquée comme payée est transformée en dépense et retirée des réservations impayées dans la même opération : elle n'est donc pas déduite deux fois. Les revenus attendus ne sont pas comptabilisés avant leur réception.

Le plafond quotidien divise le disponible par le nombre de jours calendaires restants, en incluant aujourd'hui et la date de rentrée. Un disponible négatif est affiché comme déficit ; il n'est pas masqué.

## Lancer localement

Prérequis : Node.js 18 ou plus récent.

```bash
npm test
npm run start
```

Puis ouvrir l'adresse locale affichée par le serveur.

## Données et confidentialité

Les données restent dans le stockage local du navigateur. Elles ne sont envoyées à aucun serveur par cette version. Effacer les données du navigateur peut les supprimer : exporter régulièrement une sauvegarde JSON. L'import remplace les données existantes uniquement après confirmation.

## Limites connues du prototype

- Pas de synchronisation entre appareils ni de compte utilisateur.
- Pas de connexion bancaire ni de catégorisation automatique.
- Les dates du cycle sont saisies manuellement.
- Les calculs dépendent de l'exactitude des opérations saisies.
- Aucun service tiers n'est nécessaire au fonctionnement de l'application.

## Stack

HTML, CSS et JavaScript natifs (ES modules). Les tests utilisent le module intégré `node:test`. Aucun framework ou service payant requis.
