# Suivi Académique — Génie Logiciel ETS

Application web pour suivre sa progression dans le baccalauréat en génie logiciel à l'[École de Technologie Supérieure (ETS)](https://www.etsmtl.ca/).

## Aperçu

L'application permet de visualiser l'ensemble des cours du programme et de suivre leur statut en temps réel : complété, en cours, ou restant. La progression est sauvegardée localement dans le navigateur.

## Fonctionnalités

- **Suivi par statut** — cliquer sur un cours pour le faire passer de *Restant* → *En cours* → *Complété*
- **4 catégories** — Obligatoires généraux, Obligatoires programme, Complémentaires, Optionnels
- **Verrouillage automatique** — une fois le quota atteint (1 complémentaire, 7 optionnels), les cours restants de la catégorie sont désactivés
- **Validation des prérequis** — un cours dont les prérequis ne sont pas complétés est bloqué
- **Progression en crédits** — barre de progression vers les ~116 crédits requis pour la graduation
- **Filtres** — affichage par catégorie ou par statut
- **Persistance locale** — le statut de chaque cours est sauvegardé via `localStorage`

## Structure du projet

```
├── Presentation.html   # Interface principale
├── Cours.js            # Logique de l'application
└── cours.json          # Données du programme (cours, crédits, prérequis)
```

## Lancer l'application

L'application utilise `fetch()` pour charger `cours.json`, elle nécessite donc un serveur local (ne fonctionne pas en ouvrant directement le fichier HTML).

**Avec Node.js :**
```bash
npx serve .
```
Puis ouvrir [http://localhost:3000](http://localhost:3000)

**Avec Python :**
```bash
python -m http.server 8080
```
Puis ouvrir [http://localhost:8080/Presentation.html](http://localhost:8080/Presentation.html)

**Avec VS Code :** installer l'extension [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer), puis clic droit sur `Presentation.html` → *Open with Live Server*.

## Programme couvert

| Catégorie | Cours | Crédits |
|---|---|---|
| Obligatoires généraux | 16 | 47 |
| Obligatoires programme | 12 | 45 |
| Complémentaires | 9 (1 à choisir) | 3 |
| Optionnels | 31 (7 à choisir) | ≥ 21 |
| **Total minimum** | | **~116** |

## Ajouter ou modifier des cours

Tous les cours sont définis dans [`cours.json`](cours.json). Chaque entrée suit ce format :

```json
{
    "id": "LOG430",
    "name": "Architecture logicielle",
    "credits": 4,
    "prerequisites": ["LOG210"],
    "category": "obligatoire_programme",
    "notes": "Note optionnelle affichée sur la carte"
}
```

**Valeurs de `category` acceptées :**
- `obligatoire_general`
- `obligatoire_programme`
- `complementaire`
- `optionnel`

## Technologies

- HTML / CSS / JavaScript vanilla — aucune dépendance externe
- `localStorage` pour la persistance des données
