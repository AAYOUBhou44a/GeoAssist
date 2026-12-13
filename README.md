
# GeoAssist — Interventions techniques de proximité

## Présentation

GeoAssist est une application web de gestion et de géolocalisation des interventions techniques.

Elle permet à une entreprise de centraliser les demandes de maintenance, de faciliter leur attribution aux techniciens disponibles et de suivre leur progression jusqu'à leur clôture.

Grâce à la géolocalisation, les techniciens peuvent rechercher les interventions les plus proches de leur position et choisir les missions qu'ils souhaitent prendre en charge.

L'application propose deux espaces distincts : Client et Technicien.

## Objectifs du projet

- Centraliser les signalements de pannes.
- Gérer les sites des clients et leur localisation.
- Faciliter la recherche des interventions par proximité géographique.
- Permettre aux techniciens de gérer leur disponibilité et leur position.
- Suivre les interventions depuis leur création jusqu'à leur clôture.
- Conserver un historique des changements de statut et des observations.
- Fournir des statistiques sur les interventions par secteur.

## Technologies utilisées

### Frontend
- React
- Vite
- React Router
- React Leaflet
- Leaflet
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Express Validator

### Tests
- Jest
- Supertest

## Fonctionnalités principales

### 1. Authentification
- Connexion des utilisateurs.
- Authentification avec JWT.
- Gestion des sessions.
- Accès aux fonctionnalités selon le rôle.
- Déconnexion.

### 2. Espace Client
- Consulter les secteurs actifs.
- Créer et gérer ses propres sites.
- Localiser un site sur une carte interactive.
- Signaler une nouvelle panne.
- Consulter ses interventions.
- Filtrer les interventions par statut et secteur.
- Ajouter des observations.
- Consulter l'historique des interventions.
- Consulter les statistiques par secteur et par période.

### 3. Espace Technicien
- Déclarer sa disponibilité.
- Enregistrer sa dernière position géographique.
- Utiliser la géolocalisation du navigateur.
- Sélectionner manuellement sa position sur la carte.
- Rechercher les interventions disponibles à proximité.
- Choisir un rayon de recherche entre 0,1 et 50 km.
- Consulter les cinq interventions les plus proches.
- Prendre en charge une intervention.
- Démarrer une intervention.
- Terminer une intervention.
- Ajouter des observations.
- Consulter l'historique de ses missions.

### 4. Cartographie et géolocalisation
- Affichage des sites sur une carte.
- Affichage des interventions.
- Affichage de la position du technicien.
- Sélection manuelle des coordonnées.
- Calcul des distances géographiques.
- Recherche des interventions par proximité.

## Règles métier principales

- Un utilisateur possède un rôle : CLIENT ou TECHNICIEN.
- Chaque client gère uniquement ses propres sites et interventions.
- Un secteur inactif ne peut pas être utilisé pour un nouveau site ou signalement.
- La position et le secteur d'un site deviennent définitifs dès son premier signalement.
- Un technicien doit être disponible et posséder une position pour rechercher ou prendre une intervention.
- Un technicien ne peut avoir qu'une seule intervention active à la fois.
- Une intervention suit le cycle :

  À prendre en charge → Affectée → En cours → Terminée

- Seul le technicien affecté peut démarrer et terminer son intervention.
- Une intervention terminée ne peut plus recevoir de nouvelles observations.
- Toutes les transitions de statut sont enregistrées dans l'historique.

## Géolocalisation et MongoDB

Les positions géographiques sont enregistrées au format GeoJSON de type Point.

Exemple :

```json
{
  "type": "Point",
  "coordinates": [-7.5898, 33.5731]
}
```

L'ordre des coordonnées est obligatoire :

- Longitude
- Latitude

Un index géospatial `2dsphere` est utilisé sur la localisation des interventions.

La recherche des interventions proches utilise l'opérateur `$geoNear` dans un pipeline d'agrégation MongoDB.

## Modélisation des données

L'application repose sur quatre collections principales :

| Collection | Description |
|---|---|
| Users | Comptes clients et techniciens |
| Secteurs | Secteurs géographiques |
| Sites | Sites appartenant aux clients |
| Interventions | Demandes de maintenance |

## Architecture du projet

```text
GeoAssist/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middlewares/
│   │   ├── validators/
│   │   └── app.js
│   │
│   ├── server.js
│   ├── .env
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── contexts/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── App.jsx
│   │
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation et configuration

### Prérequis

- Node.js
- npm
- MongoDB
- Git

### 1. Cloner le projet

```bash
git clone <URL_DU_DEPOT_GITHUB>
cd GeoAssist
```

### 2. Installation du Backend

```bash
cd backend
npm install
```

Créer un fichier `.env` à partir de `.env.example` et configurer les variables :

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/geoassist
JWT_SECRET=your_secret_key
```

Démarrer le serveur :

```bash
npm run dev
```

### 3. Installation du Frontend

Dans un autre terminal :

```bash
cd frontend
npm install
npm run dev
```

Le Frontend sera accessible à l'adresse indiquée par Vite dans le terminal.

## API REST

Les principales routes prévues sont :

| Méthode | Endpoint | Description |
|---|---|---|
| POST | /api/auth/login | Connexion |
| GET | /api/auth/me | Utilisateur connecté |
| GET | /api/secteurs | Consulter les secteurs |
| GET | /api/sites | Consulter ses sites |
| POST | /api/sites | Créer un site |
| PATCH | /api/sites/:id | Modifier un site |
| GET | /api/interventions | Consulter les interventions |
| POST | /api/interventions | Signaler une panne |
| GET | /api/interventions/proches | Rechercher les interventions proches |
| GET | /api/interventions/:id | Consulter une intervention |
| PATCH | /api/interventions/:id/prise-en-charge | Prendre en charge |
| PATCH | /api/interventions/:id/statut | Modifier le statut |
| POST | /api/interventions/:id/notes | Ajouter une observation |
| PATCH | /api/techniciens/me/position | Mettre à jour sa position |
| PATCH | /api/techniciens/me/disponibilite | Modifier sa disponibilité |
| GET | /api/statistiques/secteurs | Consulter les statistiques |

## Tests

Les tests unitaires et d'intégration sont réalisés avec Jest et Supertest.

Les tests minimums couvrent :

- La prise en charge valide d'une intervention.
- Le refus de prise en charge par un technicien indisponible ou déjà occupé.
- Le refus de clôture d'une intervention qui n'a pas encore été démarrée.

Lancer les tests depuis `backend` avec `npm test`. Initialiser les données de démonstration avec `npm run seed` ; les comptes utilisent le mot de passe `Password123!`.

Les créations, prises en charge et clôtures utilisent des transactions MongoDB. En local, MongoDB doit fonctionner en replica set (ou utiliser MongoDB Atlas) ; l'URI peut inclure `?replicaSet=rs0` après configuration effective du replica set.

## Jeu de données initial

Le projet doit fournir un script d'initialisation contenant au minimum :

- 2 comptes clients.
- 2 comptes techniciens.
- 3 secteurs.
- 6 sites géolocalisés.
- 10 interventions avec différents statuts.

## Livrables

- Code source Frontend et Backend.
- Script d'initialisation MongoDB.
- Tests unitaires.
- Documentation technique.
- Maquette Figma.
- Diagrammes UML.
- Tableau de gestion Jira.
- README et instructions d'installation.

## Auteur

Projet réalisé dans le cadre d'un projet de formation en développement web Full Stack JavaScript.

---

**GeoAssist — Localiser, intervenir et suivre efficacement.**
