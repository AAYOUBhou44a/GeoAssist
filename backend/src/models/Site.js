const mongoose = require('mongoose');

const siteSchema = new mongoose.Schema(
    {
        nom: {
            type: String,
            required: [true, 'Le nom du site est obligatoire'],
            trim: true,
            maxlength: 100
        },

        adresse: {
            type: String,
            required: [true, "L'adresse est obligatoire"],
            trim: true,
            maxlength: 255
        },

        client: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        secteur: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Secteur',
            required: true
        },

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

        // Indique si le site possède déjà une intervention
        positionFigee: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Site', siteSchema);