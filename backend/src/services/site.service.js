const siteRepository = require('../repositories/site.repository');
const secteurRepository = require('../repositories/secteur.repository');

const getMySites = async (clientId) => {
    return siteRepository.findByClient(clientId);
};

const createSite = async (clientId, data) => {
    // Vérifier que le secteur existe et est actif
    const secteur = await secteurRepository.findActiveById(
        data.secteur
    );

    if (!secteur) {
        throw Object.assign(
            new Error('Secteur introuvable ou inactif'),
            { statusCode: 400 }
        );
    }

    // Créer le site pour le client connecté
    return siteRepository.create({
        nom: data.nom,
        adresse: data.adresse,
        client: clientId,
        secteur: secteur._id,
        location: data.location
    });
};

const updateSite = async (siteId, clientId, updates) => {
    // Vérifier que le site appartient au client
    const site = await siteRepository.findByIdAndClient(
        siteId,
        clientId
    );

    if (!site) {
        throw Object.assign(
            new Error('Site introuvable ou accès interdit'),
            { statusCode: 404 }
        );
    }

    // Vérifier si le site possède déjà des interventions
    const hasInterventions =
        await siteRepository.hasInterventions(site._id);

    // Après le premier signalement, position et secteur sont verrouillés
    if (
        hasInterventions &&
        (updates.location !== undefined ||
         updates.secteur !== undefined)
    ) {
        throw Object.assign(
            new Error(
                'La position et le secteur ne peuvent plus être modifiés'
            ),
            { statusCode: 409 }
        );
    }

    // Vérifier le nouveau secteur si nécessaire
    if (updates.secteur !== undefined) {
        const secteur = await secteurRepository.findActiveById(
            updates.secteur
        );

        if (!secteur) {
            throw Object.assign(
                new Error('Le nouveau secteur est introuvable ou inactif'),
                { statusCode: 400 }
            );
        }
    }

    // Autoriser uniquement les champs prévus
    const allowedUpdates = {};

    if (updates.nom !== undefined) {
        allowedUpdates.nom = updates.nom;
    }

    if (updates.adresse !== undefined) {
        allowedUpdates.adresse = updates.adresse;
    }

    if (updates.location !== undefined) {
        allowedUpdates.location = updates.location;
    }

    if (updates.secteur !== undefined) {
        allowedUpdates.secteur = updates.secteur;
    }

    return siteRepository.update(site._id, allowedUpdates);
};

module.exports = {
    getMySites,
    createSite,
    updateSite
};