const Site = require('../models/Site');
const Secteur = require('../models/Secteur');
const Intervention = require('../models/Intervention');

// Récupérer les interventions créées par un client
const getMyInterventions = async (clientId) => {
    return await Intervention.find({ client: clientId })
        .populate('site', 'nom adresse')
        .populate('secteur', 'code libelle')
        .populate('technicien', 'nom email')
        .sort({ createdAt: -1 });
};

// Créer un nouveau signalement
const createIntervention = async (clientId, data) => {
    // Vérifier que le site appartient au client connecté
    const site = await Site.findOne({
        _id: data.site,
        client: clientId
    });

    if (!site) {
        throw Object.assign(
            new Error('Site introuvable ou accès interdit'),
            { statusCode: 404 }
        );
    }

    // Vérifier que le secteur du site est encore actif
    const secteur = await Secteur.findOne({
        _id: site.secteur,
        actif: true
    });

    if (!secteur) {
        throw Object.assign(
            new Error('Ce site appartient à un secteur inactif'),
            { statusCode: 409 }
        );
    }

    // Créer l'intervention avec la position du site
    const intervention = await Intervention.create({
        titre: data.titre,
        description: data.description,
        client: clientId,
        site: site._id,
        secteur: secteur._id,
        location: site.location,
        statut: 'A_PRENDRE_EN_CHARGE',
        historique: [
            {
                type: 'STATUT',
                statut: 'A_PRENDRE_EN_CHARGE',
                acteur: clientId,
                date: new Date()
            }
        ]
    });

    // Le site a maintenant reçu son premier signalement
    site.positionFigee = true;
    await site.save();

    return intervention;
};

// Consulter les détails d'une intervention
const getInterventionById = async (interventionId, user) => {
    let filter = { _id: interventionId };

    if (user.role === 'CLIENT') {
        filter.client = user._id;
    } else if (user.role === 'TECHNICIEN') {
        filter.technicien = user._id;
    }

    const intervention = await Intervention.findOne(filter)
        .populate('site', 'nom adresse')
        .populate('secteur', 'code libelle')
        .populate('client', 'nom email')
        .populate('technicien', 'nom email')
        .populate('historique.acteur', 'nom role');

    return intervention;
};

module.exports = {
    getMyInterventions,
    createIntervention,
    getInterventionById
};