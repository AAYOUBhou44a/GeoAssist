const express = require('express');

const secteurController = require('../controllers/secteur.controller');

const authenticate = require('../middlewares/auth.middleware');
const authorizeRoles = require('../middlewares/role.middleware');

const router = express.Router();

// GET /api/secteurs
router.get(
    '/',
    authenticate,
    authorizeRoles('CLIENT'),
    secteurController.getAllSecteurs
);

module.exports = router;