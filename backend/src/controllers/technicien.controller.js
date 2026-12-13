
const technicienService = require('../services/technicien.service');

// Mettre à jour la position du technicien
const updatePosition = async (req, res, next) => {
    try {
        const { coordinates } = req.body;

        const technicien = await technicienService.updatePosition(
            req.user.id,
            coordinates
        );

        res.status(200).json({
            success: true,
            message: 'Position mise à jour avec succès',
            data: technicien
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({ success: false, message: error.message });
    }
};

// Modifier la disponibilité du technicien
const updateDisponibilite = async (req, res, next) => {
    try {
        const { disponibilite } = req.body;

        const technicien = await technicienService.updateDisponibilite(
            req.user.id,
            disponibilite
        );

        res.status(200).json({
            success: true,
            message: 'Disponibilité mise à jour avec succès',
            data: technicien
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({ success: false, message: error.message });
    }
};

module.exports = {
    updatePosition,
    updateDisponibilite
};
