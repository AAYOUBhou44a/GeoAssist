const statistiqueService = require('../services/statistique.service');

const getBySecteur = async (req, res, next) => {
    try {
        for (const name of ['dateDebut', 'dateFin']) {
            if (req.query[name] && Number.isNaN(Date.parse(req.query[name]))) {
                return res.status(400).json({ success: false, message: `Date ${name} invalide` });
            }
        }
        const data = await statistiqueService.getBySecteur(req.query.dateDebut, req.query.dateFin);
        res.status(200).json({ success: true, data });
    } catch (error) { next(error); }
};

module.exports = { getBySecteur };
