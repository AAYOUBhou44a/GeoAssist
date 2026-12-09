const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userRepository = require('../repositories/user.repository');

const login = async (email, password) => {
    const user = await userRepository.findByEmailWithPassword(email);

    if (!user) {
        throw Object.assign(
            new Error('Email ou mot de passe incorrect'),
            { statusCode: 401 }
        );
    }

    const passwordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!passwordValid) {
        throw Object.assign(
            new Error('Email ou mot de passe incorrect'),
            { statusCode: 401 }
        );
    }

    const token = jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
    );

    const userData = user.toObject();
    delete userData.password;

    return {
        user: userData,
        token
    };
};

const getProfile = async (userId) => {
    const user = await userRepository.findById(userId);

    if (!user) {
        throw Object.assign(
            new Error('Utilisateur introuvable'),
            { statusCode: 404 }
        );
    }

    return user;
};

module.exports = {
    login,
    getProfile
};