const secteurService = require('../services/secteur.service');

const getAllSecteurs = async (req, res) => {
    try {
        let actif;

        // Vérifier si le paramètre actif est présent
        if (req.query.actif !== undefined) {
            if (!['true', 'false'].includes(req.query.actif)) {
                return res.status(400).json({
                    success: false,
                    message: 'Le paramètre actif doit être true ou false'
                });
            }

            actif = req.query.actif === 'true';
        }

        const secteurs = await secteurService.getAllSecteurs(actif);

        return res.status(200).json({
            success: true,
            count: secteurs.length,
            data: secteurs
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des secteurs'
        });
    }
};

module.exports = {
    getAllSecteurs
};