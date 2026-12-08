const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const login = async (email, password) => {

    // Rechercher l'utilisateur
    const user = await User.findOne({
        email: email.trim().toLowerCase()
    }).select('+password');

    if (!user) {
        throw new Error('Email ou mot de passe incorrect');
    }

    // Comparer le mot de passe
    const passwordIsValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!passwordIsValid) {
        throw new Error('Email ou mot de passe incorrect');
    }

    // Générer le JWT
    const token = jwt.sign(
        {
            id: user._id.toString(),
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '1d'
        }
    );

    // Retourner les informations de session
    return {
        token,
        user: {
            id: user._id,
            nom: user.nom,
            email: user.email,
            role: user.role
        }
    };
};

const getProfile = async (userId) => {

    const user = await User.findById(userId);

    if (!user) {
        throw new Error('Utilisateur introuvable');
    }

    return {
        id: user._id,
        nom: user.nom,
        email: user.email,
        role: user.role
    };
};

module.exports = {
    login,
    getProfile
};