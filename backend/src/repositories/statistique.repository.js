const interventionRepository = require('./intervention.repository');

const getBySecteur = async (match) => interventionRepository.getStatisticsBySecteur(match);

module.exports = { getBySecteur };
