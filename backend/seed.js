require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Secteur = require('./src/models/Secteur');
const Site = require('./src/models/Site');
const Intervention = require('./src/models/Intervention');

const run = async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    const password = await bcrypt.hash('Password123!', 10);
    await User.bulkWrite([
        ...[
            ['client1@geoassist.test', 'Client 1', 'CLIENT'],
            ['client2@geoassist.test', 'Client 2', 'CLIENT'],
            ['tech1@geoassist.test', 'Technicien 1', 'TECHNICIEN'],
            ['tech2@geoassist.test', 'Technicien 2', 'TECHNICIEN']
        ].map(([email, nom, role]) => ({
            updateOne: { filter: { email }, update: { $setOnInsert: { email, nom, role, password } }, upsert: true }
        }))
    ]);
    const clients = await User.find({ role: 'CLIENT' }).sort({ email: 1 });
    const secteurs = [];
    for (let index = 1; index <= 3; index += 1) {
        secteurs.push(await Secteur.findOneAndUpdate(
            { code: `SEC${index}` },
            { $setOnInsert: { code: `SEC${index}`, libelle: `Secteur ${index}`, actif: true } },
            { upsert: true, new: true }
        ));
    }
    const sites = [];
    for (let index = 0; index < 6; index += 1) {
        sites.push(await Site.findOneAndUpdate(
            { nom: `Site de démonstration ${index + 1}` },
            { $setOnInsert: { nom: `Site de démonstration ${index + 1}`, adresse: `${index + 1} rue GeoAssist`, client: clients[index % 2]._id, secteur: secteurs[index % 3]._id, location: { type: 'Point', coordinates: [-7.6 + index * 0.01, 33.57 + index * 0.01] } } },
            { upsert: true, new: true }
        ));
    }
    for (let index = 0; index < 10; index += 1) {
        const titre = `Intervention de démonstration ${index + 1}`;
        if (!await Intervention.exists({ titre })) {
            const site = sites[index % sites.length];
            await Intervention.create({ titre, description: 'Intervention créée par le seed de démonstration', client: site.client, site: site._id, secteur: site.secteur, location: site.location, statut: 'A_PRENDRE_EN_CHARGE', historique: [{ type: 'STATUT', statut: 'A_PRENDRE_EN_CHARGE', acteur: site.client }] });
        }
    }
    console.log('Seed terminé. Mot de passe : Password123!');
    await mongoose.disconnect();
};

run().catch(async error => { console.error(error.message); await mongoose.disconnect(); process.exitCode = 1; });
