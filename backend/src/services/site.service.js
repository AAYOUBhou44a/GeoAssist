const Site = require('../models/Site');
const Secteur = require('../models/Secteur');
const Intervention = require('../models/Intervention');

// Récupérer les sites appartenant au client connecté
const getMySites = async (clientId) => {
    return await Site.find({ client: clientId })
        .populate('secteur', 'code libelle actif')
        .sort({ createdAt: -1 });
};

// Créer un nouveau site
const createSite = async (clientId, siteData) => {
    // Vérifier que le secteur existe et qu'il est actif
    const secteur = await Secteur.findOne({
        _id: siteData.secteur,
        actif: true
    });

    if (!secteur) {
        throw new Error('Secteur introuvable ou inactif');
    }

    const site = await Site.create({
        nom: siteData.nom,
        adresse: siteData.adresse,
        secteur: secteur._id,
        location: siteData.location,
        client: clientId
    });

    return site;
};

// Modifier un site appartenant au client connecté
const updateSite = async (siteId, clientId, updates) => {
    const site = await Site.findOne({
        _id: siteId,
        client: clientId
    });

    if (!site) {
        return null;
    }

    // Vérifier si le site possède déjà une intervention
    const hasIntervention = await Intervention.exists({
        site: site._id
    });

    // Après le premier signalement, secteur et position sont verrouillés
    if (
        hasIntervention &&
        (updates.secteur !== undefined || updates.location !== undefined)
    ) {
        throw new Error(
            'Le secteur et la position ne peuvent plus être modifiés après le premier signalement'
        );
    }

    // Modifier le secteur uniquement s'il est actif
    if (updates.secteur !== undefined) {
        const secteur = await Secteur.findOne({
            _id: updates.secteur,
            actif: true
        });

        if (!secteur) {
            throw new Error('Secteur introuvable ou inactif');
        }

        site.secteur = secteur._id;
    }

    // Modifier uniquement les champs autorisés
    if (updates.nom !== undefined) {
        site.nom = updates.nom;
    }

    if (updates.adresse !== undefined) {
        site.adresse = updates.adresse;
    }

    if (updates.location !== undefined) {
        site.location = updates.location;
    }

    await site.save();

    return site;
};

module.exports = {
    getMySites,
    createSite,
    updateSite
};