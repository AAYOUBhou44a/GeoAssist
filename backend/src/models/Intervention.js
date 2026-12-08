const mongoose = require('mongoose');

// Sous-document pour enregistrer les événements du journal
const historiqueSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ['STATUT', 'NOTE'],
            required: true
        },

        statut: {
            type: String,
            enum: [
                'A_PRENDRE_EN_CHARGE',
                'AFFECTEE',
                'EN_COURS',
                'TERMINEE'
            ]
        },

        texte: {
            type: String,
            trim: true,
            minlength: 1,
            maxlength: 1000
        },

        acteur: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        date: {
            type: Date,
            default: Date.now
        }
    },
    {
        _id: true
    }
);

const interventionSchema = new mongoose.Schema(
    {
        titre: {
            type: String,
            required: [true, 'Le titre est obligatoire'],
            trim: true,
            maxlength: 150
        },

        description: {
            type: String,
            required: [true, 'La description est obligatoire'],
            trim: true,
            maxlength: 2000
        },

        client: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        site: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Site',
            required: true
        },

        secteur: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Secteur',
            required: true
        },

        technicien: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        },

        // Copie de la position du site au moment du signalement
        location: {
            type: {
                type: String,
                enum: ['Point'],
                required: true,
                default: 'Point'
            },

            coordinates: {
                type: [Number],
                required: true,
                validate: {
                    validator: function (coordinates) {
                        return (
                            coordinates.length === 2 &&
                            coordinates[0] >= -180 &&
                            coordinates[0] <= 180 &&
                            coordinates[1] >= -90 &&
                            coordinates[1] <= 90
                        );
                    },
                    message: 'Coordonnées GeoJSON invalides'
                }
            }
        },

        statut: {
            type: String,
            enum: [
                'A_PRENDRE_EN_CHARGE',
                'AFFECTEE',
                'EN_COURS',
                'TERMINEE'
            ],
            default: 'A_PRENDRE_EN_CHARGE',
            required: true
        },

        dateCloture: {
            type: Date,
            default: null
        },

        historique: {
            type: [historiqueSchema],
            default: []
        }
    },
    {
        timestamps: true
    }
);

// Index géospatial obligatoire pour les recherches de proximité
interventionSchema.index({
    location: '2dsphere'
});

module.exports = mongoose.model(
    'Intervention',
    interventionSchema
);