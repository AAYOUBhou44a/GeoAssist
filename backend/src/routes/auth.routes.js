const express = require('express');

const router = express.Router();

const authController = require('../controllers/auth.controller');
const authenticate = require('../middlewares/auth.middleware');

// Connexion
router.post('/login', authController.login);

// Profil de l'utilisateur connecté
router.get('/me', authenticate, authController.getMe);

module.exports = router;