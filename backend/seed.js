
require('dotenv').config();

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const User = require('./src/models/User');
const Secteur = require('./src/models/Secteur');
const Site = require('./src/models/Site');
const Intervention = require('./src/models/Intervention');

const run = async () => {
    try {
        // 1. Connexion à MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connexion MongoDB réussie');

        // 2. Création des utilisateurs
        const password = await bcrypt.hash('Password123!', 10);

        const usersData = [
            {
                email: 'client1@geoassist.test',
                nom: 'Client 1',
                role: 'CLIENT'
            },
            {
                email: 'client2@geoassist.test',
                nom: 'Client 2',
                role: 'CLIENT'
            },
            {
                email: 'tech1@geoassist.test',
                nom: 'Technicien 1',
                role: 'TECHNICIEN'
            },
            {
                email: 'tech2@geoassist.test',
                nom: 'Technicien 2',
                role: 'TECHNICIEN'
            }
        ];

        for (const userData of usersData) {
            await User.findOneAndUpdate(
                { email: userData.email },
                {
                    $set: {
                        ...userData,
                        password
                    }
                },
                {
                    upsert: true,
                    new: true,
                    runValidators: true,
                    setDefaultsOnInsert: true
                }
            );
        }

        const client1 = await User.findOne({
            email: 'client1@geoassist.test'
        });

        const client2 = await User.findOne({
            email: 'client2@geoassist.test'
        });

        const tech1 = await User.findOne({
            email: 'tech1@geoassist.test'
        });

        const tech2 = await User.findOne({
            email: 'tech2@geoassist.test'
        });

        // 3. Création des secteurs
        const secteurs = [];

        for (let i = 1; i <= 3; i++) {
            const secteur = await Secteur.findOneAndUpdate(
                { code: `SEC${i}` },
                {
                    $set: {
                        code: `SEC${i}`,
                        libelle: `Secteur ${i}`,
                        actif: true
                    }
                },
                {
                    upsert: true,
                    new: true,
                    runValidators: true,
                    setDefaultsOnInsert: true
                }
            );

            secteurs.push(secteur);
        }

        // 4. Création des sites
        const sites = [];

        const coordinates = [
            [-7.5898, 33.5731],
            [-7.6000, 33.5800],
            [-7.6100, 33.5700],
            [-7.6200, 33.5900],
            [-7.5800, 33.5600],
            [-7.6300, 33.5750]
        ];

        for (let i = 0; i < 6; i++) {
            const client = i % 2 === 0 ? client1 : client2;

            const site = await Site.findOneAndUpdate(
                { nom: `Site de démonstration ${i + 1}` },
                {
                    $set: {
                        nom: `Site de démonstration ${i + 1}`,
                        adresse: `${i + 1} rue GeoAssist, Casablanca`,
                        client: client._id,
                        secteur: secteurs[i % 3]._id,
                        location: {
                            type: 'Point',
                            coordinates: coordinates[i]
                        }
                    }
                },
                {
                    upsert: true,
                    new: true,
                    runValidators: true,
                    setDefaultsOnInsert: true
                }
            );

            sites.push(site);
        }

        // 5. Préparation des interventions
        // Répartition :
        // 4 interventions à prendre en charge
        // 1 intervention affectée
        // 1 intervention en cours
        // 4 interventions terminées

        const interventionsData = [
            {
                titre: 'Intervention de démonstration 1',
                statut: 'A_PRENDRE_EN_CHARGE'
            },
            {
                titre: 'Intervention de démonstration 2',
                statut: 'A_PRENDRE_EN_CHARGE'
            },
            {
                titre: 'Intervention de démonstration 3',
                statut: 'A_PRENDRE_EN_CHARGE'
            },
            {
                titre: 'Intervention de démonstration 4',
                statut: 'A_PRENDRE_EN_CHARGE'
            },
            {
                titre: 'Intervention de démonstration 5',
                statut: 'AFFECTEE',
                technicien: tech1
            },
            {
                titre: 'Intervention de démonstration 6',
                statut: 'EN_COURS',
                technicien: tech2
            },
            {
                titre: 'Intervention de démonstration 7',
                statut: 'TERMINEE',
                technicien: tech1
            },
            {
                titre: 'Intervention de démonstration 8',
                statut: 'TERMINEE',
                technicien: tech2
            },
            {
                titre: 'Intervention de démonstration 9',
                statut: 'TERMINEE',
                technicien: tech1
            },
            {
                titre: 'Intervention de démonstration 10',
                statut: 'TERMINEE',
                technicien: tech2
            }
        ];

        // 6. Création des interventions et de leur historique
        for (let i = 0; i < interventionsData.length; i++) {
            const data = interventionsData[i];

            const site = sites[i % sites.length];
            const client = i % 2 === 0 ? client1 : client2;

            const historique = [
                {
                    type: 'STATUT',
                    statut: 'A_PRENDRE_EN_CHARGE',
                    acteur: client._id
                }
            ];

            if (data.statut === 'AFFECTEE' ||
                data.statut === 'EN_COURS' ||
                data.statut === 'TERMINEE') {

                historique.push({
                    type: 'STATUT',
                    statut: 'AFFECTEE',
                    acteur: data.technicien._id
                });
            }

            if (data.statut === 'EN_COURS' ||
                data.statut === 'TERMINEE') {

                historique.push({
                    type: 'STATUT',
                    statut: 'EN_COURS',
                    acteur: data.technicien._id
                });
            }

            if (data.statut === 'TERMINEE') {
                historique.push({
                    type: 'STATUT',
                    statut: 'TERMINEE',
                    acteur: data.technicien._id
                });
            }

            const interventionData = {
                titre: data.titre,
                description: 'Intervention créée pour les tests de démonstration GeoAssist.',
                client: client._id,
                site: site._id,
                secteur: site.secteur,
                location: site.location,
                statut: data.statut,
                historique
            };

            // Affectation du technicien si nécessaire
            if (data.technicien) {
                interventionData.technicien = data.technicien._id;
            }

            // Date de clôture pour les interventions terminées
            if (data.statut === 'TERMINEE') {
                interventionData.dateCloture = new Date();
            }

            await Intervention.findOneAndUpdate(
                { titre: data.titre },
                { $set: interventionData },
                {
                    upsert: true,
                    new: true,
                    runValidators: true,
                    setDefaultsOnInsert: true
                }
            );
        }

        console.log('\n=================================');
        console.log('SEED GEOASSIST TERMINÉ');
        console.log('=================================');
        console.log('2 clients créés');
        console.log('2 techniciens créés');
        console.log('3 secteurs créés');
        console.log('6 sites créés');
        console.log('10 interventions créées');
        console.log('=================================');
        console.log('Mot de passe des comptes : Password123!');
        console.log('=================================\n');

    } catch (error) {
        console.error('Erreur pendant le seed :', error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

run();
