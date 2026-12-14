
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3003/api';

// Fonction principale pour communiquer avec le backend
export const apiRequest = async (path, options = {}) => {
    const token = localStorage.getItem('geoassist_token');

    const headers = {
        'Content-Type': 'application/json'
    };

    // Ajouter le token si l'utilisateur est connecté
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    // Ajouter les autres headers si nécessaire
    if (options.headers) {
        Object.assign(headers, options.headers);
    }

    const response = await fetch(API_URL + path, {
        ...options,
        headers: headers
    });

    let body = {};

    try {
        body = await response.json();
    } catch (error) {
        body = {};
    }

    // Vérifier si la requête a échoué
    if (!response.ok) {
        const message = body.message || 'Une erreur est survenue';
        const error = new Error(message);

        error.status = response.status;

        if (response.status === 401) {
            localStorage.removeItem('geoassist_token');
        }

        throw error;
    }

    return body;
};


// ==============================
// AUTHENTIFICATION
// ==============================

export const authService = {

    login: async (email, password) => {
        const data = {
            email: email,
            password: password
        };

        return apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    me: async () => {
        return apiRequest('/auth/me');
    }

};


// ==============================
// GESTION DES SITES
// ==============================

export const siteService = {

    list: async () => {
        return apiRequest('/sites');
    },

    create: async (data) => {
        return apiRequest('/sites', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    update: async (id, data) => {
        return apiRequest('/sites/' + id, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }

};


// ==============================
// GESTION DES SECTEURS
// ==============================

export const secteurService = {

    list: async () => {
        return apiRequest('/secteurs?actif=true');
    }

};


// ==============================
// GESTION DES INTERVENTIONS
// ==============================

export const interventionService = {

    list: async () => {
        return apiRequest('/interventions');
    },

    detail: async (id) => {
        return apiRequest('/interventions/' + id);
    },

    create: async (data) => {
        return apiRequest('/interventions', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    nearby: async (rayon) => {
        return apiRequest('/interventions/proches?rayon=' + rayon);
    },

    take: async (id, rayon) => {
        const data = {
            rayon: rayon
        };

        return apiRequest('/interventions/' + id + '/prise-en-charge', {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    },

    status: async (id, statut) => {
        const data = {
            statut: statut
        };

        return apiRequest('/interventions/' + id + '/statut', {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    },

    note: async (id, texte) => {
        const data = {
            texte: texte
        };

        return apiRequest('/interventions/' + id + '/notes', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

};


// ==============================
// GESTION DES TECHNICIENS
// ==============================

export const technicienService = {

    position: async (coordinates) => {
        const data = {
            coordinates: coordinates
        };

        return apiRequest('/techniciens/me/position', {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    },

    availability: async (disponibilite) => {
        const data = {
            disponibilite: disponibilite
        };

        return apiRequest('/techniciens/me/disponibilite', {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }

};


// ==============================
// STATISTIQUES
// ==============================

export const statistiqueService = {

    list: async (dateDebut, dateFin) => {
        const params = new URLSearchParams();

        if (dateDebut) {
            params.set('dateDebut', dateDebut);
        }

        if (dateFin) {
            params.set('dateFin', dateFin);
        }

        return apiRequest('/statistiques/secteurs?' + params.toString());
    }

};
