const mongoose = require('mongoose');

const secteurSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: [true, 'Le code du secteur est obligatoire'],
            unique: true,
            trim: true,
            uppercase: true
        },

        libelle: {
            type: String,
            required: [true, 'Le libellé est obligatoire'],
            trim: true,
            maxlength: 100
        },

        actif: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Secteur', secteurSchema);