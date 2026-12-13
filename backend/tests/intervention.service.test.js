jest.mock('mongoose', () => {
    const mongoose = jest.requireActual('mongoose');
    mongoose.startSession = jest.fn(async () => ({
        withTransaction: async callback => callback(),
        endSession: jest.fn(async () => {})
    }));
    return mongoose;
});

jest.mock('../src/repositories/intervention.repository');
jest.mock('../src/repositories/site.repository');
jest.mock('../src/repositories/secteur.repository');
jest.mock('../src/repositories/user.repository');

const interventionRepository = require('../src/repositories/intervention.repository');
const siteRepository = require('../src/repositories/site.repository');
const secteurRepository = require('../src/repositories/secteur.repository');
const userRepository = require('../src/repositories/user.repository');
const service = require('../src/services/intervention.service');

describe('service des interventions', () => {
    beforeEach(() => jest.clearAllMocks());

    test('une prise en charge valide affecte la mission', async () => {
        userRepository.findById.mockResolvedValue({ role: 'TECHNICIEN', disponibilite: true, position: { coordinates: [0, 0] } });
        userRepository.reserveMission.mockResolvedValue({});
        interventionRepository.assign.mockResolvedValue({ location: { coordinates: [0, 0] }, statut: 'AFFECTEE' });

        const result = await service.takeIntervention('intervention', 'technicien', 5);

        expect(result.statut).toBe('AFFECTEE');
        expect(interventionRepository.assign).toHaveBeenCalled();
    });

    test('un technicien indisponible ne peut pas prendre une mission', async () => {
        userRepository.findById.mockResolvedValue({ role: 'TECHNICIEN', disponibilite: false });

        await expect(service.takeIntervention('intervention', 'technicien', 5))
            .rejects.toMatchObject({ statusCode: 403 });
        expect(userRepository.reserveMission).not.toHaveBeenCalled();
    });

    test('une intervention affectee ne peut pas être clôturée', async () => {
        interventionRepository.updateStatus.mockResolvedValue(null);

        await expect(service.completeIntervention('intervention', 'technicien'))
            .rejects.toMatchObject({ statusCode: 409 });
        expect(userRepository.releaseMission).not.toHaveBeenCalled();
    });
});
