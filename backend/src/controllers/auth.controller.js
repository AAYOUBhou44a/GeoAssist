const authService = require('../services/auth.service');

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email et mot de passe obligatoires'
            });
        }

        const session = await authService.login(
            email,
            password
        );

        return res.status(200).json({
            success: true,
            message: 'Connexion réussie',
            data: session
        });

    } catch (error) {
        if (error.message === 'Email ou mot de passe incorrect') {
            return res.status(401).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};

const getMe = async (req, res, next) => {
    try {
        const user = await authService.getProfile(req.user.id);

        return res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        if (error.message === 'Utilisateur introuvable') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};

module.exports = {
    login,
    getMe
};