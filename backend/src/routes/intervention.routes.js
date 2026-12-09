const express = require('express');

const interventionController = require('../controllers/intervention.controller');

const authenticate = require('../middlewares/auth.middleware');
const authorizeRoles = require('../middlewares/role.middleware');

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// Consulter les interventions du client
router.get(
    '/',
    authorizeRoles('CLIENT'),
    interventionController.getMyInterventions
);

// Créer un signalement
router.post(
    '/',
    authorizeRoles('CLIENT'),
    interventionController.createIntervention
);

// Consulter les détails : client auteur ou technicien affecté
router.get(
    '/:id',
    authorizeRoles('CLIENT', 'TECHNICIEN'),
    interventionController.getInterventionById
);

module.exports = router;