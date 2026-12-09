const mongoose = require('mongoose');
const interventionService = require('../services/intervention.service');

// GET /api/interventions
const getMyInterventions = async (req, res) => {
    try {
        const interventions =
            await interventionService.getMyInterventions(req.user._id);

        return res.status(200).json({
            success: true,
            count: interventions.length,
            data: interventions
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des interventions'
        });
    }
};

// POST /api/interventions
const createIntervention = async (req, res) => {
    try {
        const { titre, description, site } = req.body;

        if (
            typeof titre !== 'string' ||
            titre.trim().length < 2 ||
            typeof description !== 'string' ||
            !description.trim() ||
            !mongoose.Types.ObjectId.isValid(site)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Titre, description ou identifiant du site invalide'
            });
        }

        const intervention =
            await interventionService.createIntervention(
                req.user._id,
                {
                    titre: titre.trim(),
                    description: description.trim(),
                    site
                }
            );

        return res.status(201).json({
            success: true,
            message: 'Signalement créé avec succès',
            data: intervention
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : 'Erreur lors de la création du signalement'
        });
    }
};

// GET /api/interventions/:id
const getInterventionById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Identifiant de l’intervention invalide'
            });
        }

        const intervention =
            await interventionService.getInterventionById(
                id,
                req.user
            );

        if (!intervention) {
            return res.status(404).json({
                success: false,
                message: 'Intervention introuvable ou accès interdit'
            });
        }

        return res.status(200).json({
            success: true,
            data: intervention
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération de l’intervention'
        });
    }
};

module.exports = {
    getMyInterventions,
    createIntervention,
    getInterventionById
};