const Secteur = require('../models/Secteur');

const findAll = async (filter = {}) => {
    return Secteur.find(filter).sort({ code: 1 });
};

const findById = async (id) => {
    return Secteur.findById(id);
};

const findActiveById = async (id) => {
    return Secteur.findOne({
        _id: id,
        actif: true
    });
};

module.exports = {
    findAll,
    findById,
    findActiveById
};