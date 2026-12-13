const express = require('express');
const controller = require('../controllers/technicien.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRoles = require('../middlewares/role.middleware');

const router = express.Router();
router.use(authenticate, authorizeRoles('TECHNICIEN'));
router.patch('/me/position', controller.updatePosition);
router.patch('/me/disponibilite', controller.updateDisponibilite);

module.exports = router;
