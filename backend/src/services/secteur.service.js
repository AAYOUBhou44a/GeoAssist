const Secteur = require('../models/Secteur');

const getAllSecteurs = async (actif) => {
    const filter = {};

    // Ajouter un filtre si le paramètre actif est fourni
    if (actif !== undefined) {
        filter.actif = actif;
    }

    const secteurs = await Secteur.find(filter).sort({ code: 1 });

    return secteurs;
};

module.exports = {
    getAllSecteurs
};