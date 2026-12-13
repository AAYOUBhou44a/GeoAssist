const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        nom: {
            type: String,
            required: [true, 'Le nom est obligatoire'],
            trim: true,
            minlength: 2,
            maxlength: 100
        },

        email: {
            type: String,
            required: [true, "L'email est obligatoire"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email invalide']
        },

        password: {
            type: String,
            required: [true, 'Le mot de passe est obligatoire'],
            minlength: 8,
            select: false
        },

        role: {
            type: String,
            enum: ['CLIENT', 'TECHNICIEN'],
            required: true
        },

        // Informations réservées aux techniciens
        disponibilite: {
            type: Boolean,
            default: false
        },

        missionActive: {
            type: Boolean,
            default: false
        },

        position: {
            type: {
                type: String,
                enum: ['Point']
            },
            coordinates: {
                type: [Number],
                default: undefined,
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

        positionUpdatedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

userSchema.index({ position: '2dsphere' });

module.exports = mongoose.model('User', userSchema);
