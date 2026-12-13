const express = require('express');
const controller = require('../controllers/statistique.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRoles = require('../middlewares/role.middleware');

const router = express.Router();
router.get('/', authenticate, authorizeRoles('CLIENT'), controller.getBySecteur);
module.exports = router;
