const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
    try {
        // Récupérer le token depuis le Header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Authentification requise'
            });
        }

        // Extraire le token
        const token = authHeader.split(' ')[1];

        // Vérifier le token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Enregistrer l'identité dans req
        req.user = {
            id: decoded.id,
            role: decoded.role
        };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Token invalide ou expiré'
        });
    }
};

module.exports = authenticate;