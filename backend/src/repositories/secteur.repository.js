const Secteur = require('../models/Secteur');

const findAll = async (filter = {}) => {
    return Secteur.find(filter).sort({ code: 1 });
};

const findById = async (id) => {
    return Secteur.findById(id);
};

const findActiveById = async (id, session = null) => {
    let query = Secteur.findOne({ _id: id, actif: true });
    if (session) query = query.session(session);
    return query;
};

module.exports = {
    findAll,
    findById,
    findActiveById
};
