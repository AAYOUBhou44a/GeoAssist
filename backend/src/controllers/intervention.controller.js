const mongoose = require('mongoose');
const interventionService = require('../services/intervention.service');

// GET /api/interventions
const getMyInterventions = async (req, res) => {
    try {
        let interventions;

        if (req.user.role === 'TECHNICIEN') {
            interventions = await interventionService.getTechnicienInterventions(
                req.user.id
            );
        } else {
            interventions = await interventionService.getMyInterventions(
                req.user.id
            );
        }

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
                req.user.id,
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
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode ? error.message : 'Erreur lors de la récupération de l’intervention'
        });
    }
};

module.exports = {
    getMyInterventions,
    createIntervention,
    getInterventionById,
    getNearbyInterventions: async (req, res, next) => {
        try {
            const rayon = Number(req.query.rayon || req.query.rayonKm);
            const data = await interventionService.getNearbyInterventions(req.user.id, rayon);
            res.status(200).json({ success: true, count: data.length, data });
        } catch (error) { next(error); }
    },
    takeIntervention: async (req, res, next) => {
        try {
            const rayon = Number(req.body.rayon || req.query.rayon || req.body.rayonKm || req.query.rayonKm);
            const data = await interventionService.takeIntervention(req.params.id, req.user.id, rayon);
            res.status(200).json({ success: true, data });
        } catch (error) { next(error); }
    },
    updateStatus: async (req, res, next) => {
        try {
            const service = req.body.statut === 'EN_COURS'
                ? interventionService.startIntervention
                : interventionService.completeIntervention;
            const data = await service(req.params.id, req.user.id);
            res.status(200).json({ success: true, data });
        } catch (error) { next(error); }
    },
    addNote: async (req, res, next) => {
        try {
            const data = await interventionService.addNote(
                req.params.id,
                req.user,
                req.body.texte
            );
            res.status(200).json({ success: true, data });
        } catch (error) { next(error); }
    }
};
