const Intervention = require('../models/Intervention');

const findByClient = async (clientId) => {
    return Intervention.find({ client: clientId })
        .populate('site', 'nom adresse')
        .populate('secteur', 'code libelle')
        .populate('technicien', 'nom email')
        .sort({ createdAt: -1 });
};

const findById = async (id, session = null) => {
    let query = Intervention.findById(id);

    if (session) query = query.session(session);

    return query;
};

const findAccessible = async (id, user) => {
    const filter = { _id: id };

    if (user.role === 'CLIENT') {
        filter.client = user._id;
    } else if (user.role === 'TECHNICIEN') {
        filter.technicien = user._id;
    }

    return Intervention.findOne(filter)
        .populate('site', 'nom adresse')
        .populate('secteur', 'code libelle')
        .populate('client', 'nom email')
        .populate('technicien', 'nom email')
        .populate('historique.acteur', 'nom role');
};

const create = async (data, session = null) => {
    const interventions = await Intervention.create(
        [data],
        { session }
    );

    return interventions[0];
};

// Recherche géographique
const findNearby = async (position, rayonMetres) => {
    return Intervention.aggregate([
        {
            $geoNear: {
                near: position,
                distanceField: 'distanceMetres',
                maxDistance: rayonMetres,
                spherical: true,
                query: {
                    statut: 'A_PRENDRE_EN_CHARGE',
                    technicien: null
                }
            }
        },
        {
            $limit: 5
        },
        {
            $addFields: {
                distanceKm: {
                    $round: [
                        { $divide: ['$distanceMetres', 1000] },
                        2
                    ]
                }
            }
        },
        {
            $project: {
                titre: 1,
                description: 1,
                statut: 1,
                site: 1,
                secteur: 1,
                distanceKm: 1,
                createdAt: 1
            }
        }
    ]);
};

const findByTechnicien = async (technicienId) => {
    return Intervention.find({ technicien: technicienId })
        .populate('site', 'nom adresse')
        .populate('secteur', 'code libelle')
        .sort({ createdAt: -1 });
};

const getStatisticsBySecteur = async (match = {}) => {
    return Intervention.aggregate([
        { $match: match },
        {
            $group: {
                _id: '$secteur',
                total: { $sum: 1 },
                terminees: {
                    $sum: { $cond: [{ $eq: ['$statut', 'TERMINEE'] }, 1, 0] }
                },
                dureeMoyenneMs: {
                    $avg: {
                        $cond: [
                            { $and: ['$dateCloture', '$createdAt'] },
                            { $subtract: ['$dateCloture', '$createdAt'] },
                            null
                        ]
                    }
                }
            }
        },
        {
            $project: {
                _id: 0,
                secteur: '$_id',
                total: 1,
                terminees: 1,
                dureeMoyenneMinutes: {
                    $divide: [{ $ifNull: ['$dureeMoyenneMs', 0] }, 60000]
                }
            }
        }
    ]);
};

// Prendre une intervention disponible
const assign = async (id, technicienId, session) => {
    return Intervention.findOneAndUpdate(
        {
            _id: id,
            statut: 'A_PRENDRE_EN_CHARGE',
            technicien: null
        },
        {
            $set: {
                technicien: technicienId,
                statut: 'AFFECTEE'
            },
            $push: {
                historique: {
                    type: 'STATUT',
                    statut: 'AFFECTEE',
                    acteur: technicienId,
                    date: new Date()
                }
            }
        },
        {
            new: true,
            runValidators: true,
            session
        }
    );
};

// Modifier le statut uniquement si l'ancien statut est correct
const updateStatus = async (
    id,
    technicienId,
    ancienStatut,
    nouveauStatut,
    session
) => {
    const update = {
        $set: { statut: nouveauStatut },
        $push: {
            historique: {
                type: 'STATUT',
                statut: nouveauStatut,
                acteur: technicienId,
                date: new Date()
            }
        }
    };

    if (nouveauStatut === 'TERMINEE') {
        update.$set.dateCloture = new Date();
    }

    return Intervention.findOneAndUpdate(
        {
            _id: id,
            technicien: technicienId,
            statut: ancienStatut
        },
        update,
        {
            new: true,
            runValidators: true,
            session
        }
    );
};

// Ajouter une note
const addNote = async (id, actorId, texte) => {
    return Intervention.findByIdAndUpdate(
        id,
        {
            $push: {
                historique: {
                    type: 'NOTE',
                    texte,
                    acteur: actorId,
                    date: new Date()
                }
            }
        },
        {
            new: true,
            runValidators: true
        }
    );
};

module.exports = {
    findByClient,
    findByTechnicien,
    findById,
    findAccessible,
    create,
    findNearby,
    assign,
    updateStatus,
    addNote,
    getStatisticsBySecteur
};
