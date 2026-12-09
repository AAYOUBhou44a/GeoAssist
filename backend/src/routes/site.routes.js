const express = require('express');

const siteController = require('../controllers/site.controller');

const authenticate = require('../middlewares/auth.middleware');
const authorizeRoles = require('../middlewares/role.middleware');

const router = express.Router();

// Toutes les routes nécessitent un client connecté
router.use(authenticate, authorizeRoles('CLIENT'));

// GET /api/sites
router.get('/', siteController.getMySites);

// POST /api/sites
router.post('/', siteController.createSite);

// PATCH /api/sites/:id
router.patch('/:id', siteController.updateSite);

module.exports = router;