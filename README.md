# Budget Life

Prototype mobile-first de suivi budgétaire personnel. Ce dépôt sert également de projet pilote pour tester et améliorer le plugin **Development Engineer**.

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

`disponible = solde de départ + revenus reçus - dépenses payées - réservations impayées`

Une réservation marquée comme payée est transformée en dépense et retirée des réservations impayées dans la même opération : elle n'est donc pas déduite deux fois. Les revenus attendus ne sont pas comptabilisés avant leur réception.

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
- Les polices distantes sont facultatives ; une police système de remplacement est utilisée si elles ne chargent pas.

## Stack

HTML, CSS et JavaScript natifs (ES modules). Les tests utilisent le module intégré `node:test`. Aucun framework ou service payant requis.
