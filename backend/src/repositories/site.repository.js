const Site = require('../models/Site');
const Intervention = require('../models/Intervention');

const findByClient = async (clientId) => {
    return Site.find({ client: clientId })
        .populate('secteur', 'code libelle')
        .sort({ createdAt: -1 });
};

const findById = async (id, session = null) => {
    let query = Site.findById(id);

    if (session) query = query.session(session);

    return query;
};

const findByIdAndClient = async (id, clientId, session = null) => {
    let query = Site.findOne({
        _id: id,
        client: clientId
    });
    if (session) query = query.session(session);
    return query;
};

const create = async (data, session = null) => {
    const sites = await Site.create([data], { session });
    return sites[0];
};

const update = async (id, updates, session = null) => {
    return Site.findByIdAndUpdate(
        id,
        { $set: updates },
        {
            new: true,
            runValidators: true,
            session
        }
    );
};

const hasInterventions = async (siteId, session = null) => {
    let query = Intervention.exists({ site: siteId });

    if (session) query = query.session(session);

    return query;
};

const lockPosition = async (siteId, session) => {
    return Site.updateOne(
        { _id: siteId },
        { $set: { positionFigee: true } },
        { session }
    );
};

module.exports = {
    findByClient,
    findById,
    findByIdAndClient,
    create,
    update,
    hasInterventions,
    lockPosition
};
