const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const secteurRoutes = require('./routes/secteur.routes');
const siteRoutes = require('./routes/site.routes');
const interventionRoutes = require('./routes/intervention.routes');
const technicienRoutes = require('./routes/technicien.routes');
const statistiqueRoutes = require('./routes/statistique.routes');

const app = express();

// Middlewares globaux
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/secteurs', secteurRoutes);
app.use('/api/sites', siteRoutes);
app.use('/api/interventions', interventionRoutes);
app.use('/api/techniciens', technicienRoutes);
app.use('/api/statistiques/secteurs', statistiqueRoutes);

// Route de test
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'GeoAssist API fonctionne correctement'
    });
});

app.use((error, req, res, next) => {
    res.status(error.statusCode || 500).json({
        success: false,
        message: error.statusCode ? error.message : 'Erreur serveur inattendue'
    });
});

module.exports = app;
