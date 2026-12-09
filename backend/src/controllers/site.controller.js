const mongoose = require('mongoose');
const siteService = require('../services/site.service');

// Vérifier le format GeoJSON
const isValidLocation = (location) => {
    return (
        location &&
        location.type === 'Point' &&
        Array.isArray(location.coordinates) &&
        location.coordinates.length === 2 &&
        Number.isFinite(location.coordinates[0]) &&
        Number.isFinite(location.coordinates[1]) &&
        location.coordinates[0] >= -180 &&
        location.coordinates[0] <= 180 &&
        location.coordinates[1] >= -90 &&
        location.coordinates[1] <= 90
    );
};

// GET /api/sites
const getMySites = async (req, res) => {
    try {
        const sites = await siteService.getMySites(req.user._id);

        return res.status(200).json({
            success: true,
            count: sites.length,
            data: sites
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des sites'
        });
    }
};

// POST /api/sites
const createSite = async (req, res) => {
    try {
        const { nom, adresse, secteur, location } = req.body;

        if (!nom || !adresse || !secteur || !location) {
            return res.status(400).json({
                success: false,
                message: 'Nom, adresse, secteur et position sont obligatoires'
            });
        }

        if (
            typeof nom !== 'string' ||
            nom.trim().length < 2 ||
            typeof adresse !== 'string' ||
            !mongoose.Types.ObjectId.isValid(secteur) ||
            !isValidLocation(location)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Données du site invalides'
            });
        }

        const site = await siteService.createSite(req.user._id, {
            nom,
            adresse,
            secteur,
            location
        });

        return res.status(201).json({
            success: true,
            message: 'Site créé avec succès',
            data: site
        });

    } catch (error) {
        const status = error.message === 'Secteur introuvable ou inactif'
            ? 400
            : 500;

        return res.status(status).json({
            success: false,
            message: status === 400
                ? error.message
                : 'Erreur lors de la création du site'
        });
    }
};

// PATCH /api/sites/:id
const updateSite = async (req, res) => {
    try {
        const { id } = req.params;
        const { nom, adresse, secteur, location } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Identifiant du site invalide'
            });
        }

        // Construire une liste des champs autorisés
        const updates = {};

        if (nom !== undefined) {
            if (typeof nom !== 'string' || nom.trim().length < 2) {
                return res.status(400).json({
                    success: false,
                    message: 'Nom du site invalide'
                });
            }

            updates.nom = nom.trim();
        }

        if (adresse !== undefined) {
            if (typeof adresse !== 'string' || !adresse.trim()) {
                return res.status(400).json({
                    success: false,
                    message: 'Adresse invalide'
                });
            }

            updates.adresse = adresse.trim();
        }

        if (secteur !== undefined) {
            if (!mongoose.Types.ObjectId.isValid(secteur)) {
                return res.status(400).json({
                    success: false,
                    message: 'Identifiant du secteur invalide'
                });
            }

            updates.secteur = secteur;
        }

        if (location !== undefined) {
            if (!isValidLocation(location)) {
                return res.status(400).json({
                    success: false,
                    message: 'Position GeoJSON invalide'
                });
            }

            updates.location = location;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Aucune donnée à modifier'
            });
        }

        const site = await siteService.updateSite(
            id,
            req.user._id,
            updates
        );

        if (!site) {
            return res.status(404).json({
                success: false,
                message: 'Site introuvable ou accès interdit'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Site modifié avec succès',
            data: site
        });

    } catch (error) {
        const isBusinessError = [
            'Secteur introuvable ou inactif',
            'Le secteur et la position ne peuvent plus être modifiés après le premier signalement'
        ].includes(error.message);

        return res.status(isBusinessError ? 409 : 500).json({
            success: false,
            message: isBusinessError
                ? error.message
                : 'Erreur lors de la modification du site'
        });
    }
};

module.exports = {
    getMySites,
    createSite,
    updateSite
};