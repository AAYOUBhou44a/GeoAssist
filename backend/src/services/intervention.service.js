const mongoose = require('mongoose');

const interventionRepository =
    require('../repositories/intervention.repository');

const siteRepository =
    require('../repositories/site.repository');

const secteurRepository =
    require('../repositories/secteur.repository');

const userRepository =
    require('../repositories/user.repository');

const runWithOptionalTransaction = async (callback) => {
    let topologyType;

    try {
        const client = mongoose.connection.getClient();
        topologyType = client?.topology?.description?.type;
    } catch (error) {
        topologyType = undefined;
    }

    if (topologyType === 'Single') {
        return callback(null);
    }

    const session = await mongoose.startSession();

    try {
        return await session.withTransaction(() => callback(session));
    } finally {
        await session.endSession();
    }
};

// Récupérer les interventions du client
const getMyInterventions = async (clientId) => {
    return interventionRepository.findByClient(clientId);
};

const getTechnicienInterventions = async (technicienId) => {
    return interventionRepository.findByTechnicien(technicienId);
};

// Créer un signalement
const createIntervention = async (clientId, data) => {
    let intervention;

    await runWithOptionalTransaction(async (session) => {
            // Vérifier le site et son propriétaire
            const site = await siteRepository.findByIdAndClient(
                data.site,
                clientId,
                session
            );

            if (!site) {
                throw Object.assign(
                    new Error('Site introuvable ou accès interdit'),
                    { statusCode: 404 }
                );
            }

            // Vérifier le secteur actif
            const secteur = await secteurRepository.findActiveById(
                site.secteur,
                session
            );

            if (!secteur) {
                throw Object.assign(
                    new Error('Le secteur du site est inactif'),
                    { statusCode: 409 }
                );
            }

            // Créer le signalement
            intervention = await interventionRepository.create(
                {
                    titre: data.titre,
                    description: data.description,
                    client: clientId,
                    site: site._id,
                    secteur: secteur._id,
                    location: site.location,
                    statut: 'A_PRENDRE_EN_CHARGE',
                    historique: [{
                        type: 'STATUT',
                        statut: 'A_PRENDRE_EN_CHARGE',
                        acteur: clientId
                    }]
                },
                session
            );

            // Verrouiller la position du site
            await siteRepository.lockPosition(site._id, session);
    });

    return intervention;
};

// Consulter les détails d'une intervention
const getInterventionById = async (id, user) => {
    const intervention =
        await interventionRepository.findAccessible(id, user);

    if (!intervention) {
        throw Object.assign(
            new Error('Intervention introuvable ou accès interdit'),
            { statusCode: 404 }
        );
    }

    return intervention;
};

// Rechercher les interventions proches
const getNearbyInterventions = async (technicienId, rayonKm) => {
    if (
        !Number.isFinite(rayonKm) ||
        rayonKm < 0.1 ||
        rayonKm > 50
    ) {
        throw Object.assign(
            new Error('Le rayon doit être compris entre 0.1 et 50 km'),
            { statusCode: 400 }
        );
    }

    const technicien = await userRepository.findById(technicienId);

    if (!technicien || technicien.role !== 'TECHNICIEN') {
        throw Object.assign(
            new Error('Technicien introuvable'),
            { statusCode: 404 }
        );
    }

    if (!technicien.disponibilite) {
        throw Object.assign(
            new Error('Vous devez être disponible'),
            { statusCode: 403 }
        );
    }

    if (!technicien.position?.coordinates?.length) {
        throw Object.assign(
            new Error('Vous devez enregistrer votre position'),
            { statusCode: 400 }
        );
    }

    const missionActive =
        await userRepository.hasActiveMission(technicienId);

    if (missionActive) {
        throw Object.assign(
            new Error('Vous avez déjà une mission active'),
            { statusCode: 403 }
        );
    }

    return interventionRepository.findNearby(
        technicien.position,
        rayonKm * 1000
    );
};

// Prendre en charge une intervention
const takeIntervention = async (
    interventionId,
    technicienId,
    rayonKm
) => {
    if (
        !Number.isFinite(rayonKm) ||
        rayonKm < 0.1 ||
        rayonKm > 50
    ) {
        throw Object.assign(
            new Error('Le rayon doit être compris entre 0.1 et 50 km'),
            { statusCode: 400 }
        );
    }

    let intervention;

    await runWithOptionalTransaction(async (session) => {
            const technicien = await userRepository.findById(
                technicienId,
                session
            );

            if (!technicien || technicien.role !== 'TECHNICIEN') {
                throw Object.assign(
                    new Error('Technicien introuvable'),
                    { statusCode: 404 }
                );
            }

            if (!technicien.disponibilite) {
                throw Object.assign(
                    new Error('Vous devez être disponible'),
                    { statusCode: 403 }
                );
            }

            if (!technicien.position?.coordinates?.length) {
                throw Object.assign(
                    new Error('Vous devez enregistrer votre position'),
                    { statusCode: 400 }
                );
            }

            // Réserver une seule mission pour ce technicien
            const reserved = await userRepository.reserveMission(
                technicienId,
                session
            );

            if (!reserved) {
                throw Object.assign(
                    new Error('Vous possédez déjà une mission active'),
                    { statusCode: 409 }
                );
            }

            // Affecter l'intervention si elle est encore disponible
            intervention = await interventionRepository.assign(
                interventionId,
                technicienId,
                session
            );

            if (!intervention) {
                throw Object.assign(
                    new Error('Cette intervention n’est plus disponible'),
                    { statusCode: 409 }
                );
            }

            // Vérifier la distance réelle
            const [lon1, lat1] = technicien.position.coordinates;
            const [lon2, lat2] = intervention.location.coordinates;

            const toRadians = degrees => degrees * Math.PI / 180;
            const earthRadius = 6371;

            const dLat = toRadians(lat2 - lat1);
            const dLon = toRadians(lon2 - lon1);

            const a =
                Math.sin(dLat / 2) ** 2 +
                Math.cos(toRadians(lat1)) *
                Math.cos(toRadians(lat2)) *
                Math.sin(dLon / 2) ** 2;

            const distance = 2 * earthRadius *
                Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

            if (distance > rayonKm) {
                throw Object.assign(
                    new Error('Intervention en dehors du rayon autorisé'),
                    { statusCode: 403 }
                );
            }
    });

    return intervention;
};

// Démarrer une intervention
const startIntervention = async (id, technicienId) => {
    const intervention = await interventionRepository.updateStatus(
        id,
        technicienId,
        'AFFECTEE',
        'EN_COURS',
        null
    );

    if (!intervention) {
        throw Object.assign(
            new Error('Impossible de démarrer cette intervention'),
            { statusCode: 409 }
        );
    }

    return intervention;
};

// Clôturer une intervention
const completeIntervention = async (id, technicienId) => {
    let intervention;

    await runWithOptionalTransaction(async (session) => {
            intervention = await interventionRepository.updateStatus(
                id,
                technicienId,
                'EN_COURS',
                'TERMINEE',
                session
            );

            if (!intervention) {
                throw Object.assign(
                    new Error('Impossible de clôturer cette intervention'),
                    { statusCode: 409 }
                );
            }

            await userRepository.releaseMission(
                technicienId,
                session
            );
    });

    return intervention;
};

// Ajouter une note
const addNote = async (id, user, texte) => {
    if (
        typeof texte !== 'string' ||
        texte.trim().length < 1 ||
        texte.trim().length > 1000
    ) {
        throw Object.assign(
            new Error('La note doit contenir entre 1 et 1000 caractères'),
            { statusCode: 400 }
        );
    }

    // Vérifier que l'utilisateur est autorisé
    const intervention =
        await interventionRepository.findAccessible(id, user);

    if (!intervention) {
        throw Object.assign(
            new Error('Intervention introuvable ou accès interdit'),
            { statusCode: 404 }
        );
    }

    if (intervention.statut === 'TERMINEE') {
        throw Object.assign(
            new Error('Une intervention terminée ne peut plus recevoir de note'),
            { statusCode: 409 }
        );
    }

    return interventionRepository.addNote(
        id,
        user.id,
        texte.trim()
    );
};

module.exports = {
    getMyInterventions,
    getTechnicienInterventions,
    createIntervention,
    getInterventionById,
    getNearbyInterventions,
    takeIntervention,
    startIntervention,
    completeIntervention,
    addNote
};
