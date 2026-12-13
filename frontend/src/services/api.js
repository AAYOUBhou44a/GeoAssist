const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3003/api';

export const apiRequest = async (path, options = {}) => {
  const token = localStorage.getItem('geoassist_token');
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  let body;
  try {
    body = await response.json();
  } catch {
    body = {};
  }
  if (!response.ok) {
    const error = new Error(body.message || 'Une erreur est survenue');
    error.status = response.status;
    if (response.status === 401) localStorage.removeItem('geoassist_token');
    throw error;
  }
  return body;
};

export const authService = {
  login: (email, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => apiRequest('/auth/me'),
};

export const siteService = {
  list: () => apiRequest('/sites'),
  create: (data) =>
    apiRequest('/sites', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) =>
    apiRequest(`/sites/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
};

export const secteurService = {
  list: () => apiRequest('/secteurs?actif=true'),
};

export const interventionService = {
  list: () => apiRequest('/interventions'),
  detail: (id) => apiRequest(`/interventions/${id}`),
  create: (data) =>
    apiRequest('/interventions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  nearby: (rayon) => apiRequest(`/interventions/proches?rayon=${rayon}`),
  take: (id, rayon) =>
    apiRequest(`/interventions/${id}/prise-en-charge`, {
      method: 'PATCH',
      body: JSON.stringify({ rayon }),
    }),
  status: (id, statut) =>
    apiRequest(`/interventions/${id}/statut`, {
      method: 'PATCH',
      body: JSON.stringify({ statut }),
    }),
  note: (id, texte) =>
    apiRequest(`/interventions/${id}/notes`, {
      method: 'POST',
      body: JSON.stringify({ texte }),
    }),
};

export const technicienService = {
  position: (coordinates) =>
    apiRequest('/techniciens/me/position', {
      method: 'PATCH',
      body: JSON.stringify({ coordinates }),
    }),
  availability: (disponibilite) =>
    apiRequest('/techniciens/me/disponibilite', {
      method: 'PATCH',
      body: JSON.stringify({ disponibilite }),
    }),
};

export const statistiqueService = {
  list: (dateDebut, dateFin) => {
    const params = new URLSearchParams();
    if (dateDebut) params.set('dateDebut', dateDebut);
    if (dateFin) params.set('dateFin', dateFin);
    return apiRequest(`/statistiques/secteurs?${params.toString()}`);
  },
};
