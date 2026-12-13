const statistiqueRepository = require('../repositories/statistique.repository');

const getBySecteur = async (dateDebut, dateFin) => {
    const match = {};
    if (dateDebut || dateFin) {
        match.createdAt = {};
        if (dateDebut) match.createdAt.$gte = new Date(dateDebut);
        if (dateFin) match.createdAt.$lte = new Date(dateFin);
    }
    return statistiqueRepository.getBySecteur(match);
};

module.exports = { getBySecteur };
