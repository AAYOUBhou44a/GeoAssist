const userRepository = require('../repositories/user.repository');

const updatePosition = async (id, coordinates) => {
    if (!Array.isArray(coordinates) || coordinates.length !== 2 ||
        !coordinates.every(Number.isFinite) || coordinates[0] < -180 ||
        coordinates[0] > 180 || coordinates[1] < -90 || coordinates[1] > 90) {
        throw Object.assign(new Error('Coordonnées GeoJSON invalides'), { statusCode: 400 });
    }
    const technicien = await userRepository.updatePosition(id, { type: 'Point', coordinates });
    if (!technicien) throw Object.assign(new Error('Technicien introuvable'), { statusCode: 404 });
    return technicien;
};

const updateDisponibilite = async (id, disponibilite) => {
    if (typeof disponibilite !== 'boolean') {
        throw Object.assign(new Error('La disponibilité doit être un booléen'), { statusCode: 400 });
    }
    const technicien = await userRepository.updateDisponibilite(id, disponibilite);
    if (!technicien) throw Object.assign(new Error('Technicien introuvable'), { statusCode: 404 });
    return technicien;
};

module.exports = { updatePosition, updateDisponibilite };
