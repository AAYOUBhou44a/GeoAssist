const User = require('../models/User');

const findByEmail = async (email) => {
    return User.findOne({ email });
};

const findByEmailWithPassword = async (email) => {
    return User.findOne({ email }).select('+password');
};

const findById = async (id, session = null) => {
    let query = User.findById(id);

    if (session) query = query.session(session);

    return query;
};

const updatePosition = async (id, position) => {
    return User.findOneAndUpdate(
        { _id: id, role: 'TECHNICIEN' },
        {
            $set: {
                position,
                positionUpdatedAt: new Date()
            }
        },
        { new: true, runValidators: true }
    ).select('-password');
};

const updateDisponibilite = async (id, disponibilite) => {
    return User.findOneAndUpdate(
        { _id: id, role: 'TECHNICIEN' },
        { $set: { disponibilite } },
        { new: true, runValidators: true }
    ).select('-password');
};

const hasActiveMission = async (technicienId, session = null) => {
    let query = require('../models/Intervention').exists({
        technicien: technicienId,
        statut: { $in: ['AFFECTEE', 'EN_COURS'] }
    });

    if (session) query = query.session(session);

    return query;
};

const reserveMission = async (technicienId, session) => {
    return User.findOneAndUpdate(
        {
            _id: technicienId,
            role: 'TECHNICIEN',
            disponibilite: true,
            missionActive: false
        },
        { $set: { missionActive: true } },
        {
            new: true,
            session
        }
    );
};

const releaseMission = async (technicienId, session) => {
    return User.findOneAndUpdate(
        { _id: technicienId, role: 'TECHNICIEN' },
        { $set: { missionActive: false } },
        { new: true, session }
    );
};

module.exports = {
    findByEmail,
    findByEmailWithPassword,
    findById,
    updatePosition,
    updateDisponibilite,
    hasActiveMission,
    reserveMission,
    releaseMission
};