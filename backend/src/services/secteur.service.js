const secteurRepository = require('../repositories/secteur.repository');

const getAllSecteurs = async (actif) => {
    const filter = {};

    if (actif !== undefined) {
        filter.actif = actif;
    }

    return secteurRepository.findAll(filter);
};

const getSecteurById = async (id) => {
    const secteur = await secteurRepository.findById(id);

    if (!secteur) {
        throw Object.assign(
            new Error('Secteur introuvable'),
            { statusCode: 404 }
        );
    }

    return secteur;
};

module.exports = {
    getAllSecteurs,
    getSecteurById
};