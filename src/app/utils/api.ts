import { projectId, publicAnonKey } from '/utils/supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-96846ed7`;

const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${publicAnonKey}`,
};

// Users API
export const usersApi = {
  async getByPhone(phone: string) {
    const response = await fetch(`${API_BASE_URL}/users/${phone}`, { headers });
    const data = await response.json();
    return data.user;
  },

  async create(user: any) {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers,
      body: JSON.stringify(user),
    });
    const data = await response.json();
    return data.user;
  },

  async getAll() {
    const response = await fetch(`${API_BASE_URL}/users`, { headers });
    const data = await response.json();
    return data.users || [];
  },
};

// Posts API
export const postsApi = {
  async getAll() {
    const response = await fetch(`${API_BASE_URL}/posts`, { headers });
    const data = await response.json();
    return data.posts || [];
  },

  async getById(id: string) {
    const response = await fetch(`${API_BASE_URL}/posts/${id}`, { headers });
    const data = await response.json();
    return data.post;
  },

  async create(post: any) {
    const response = await fetch(`${API_BASE_URL}/posts`, {
      method: 'POST',
      headers,
      body: JSON.stringify(post),
    });
    const data = await response.json();
    return data.post;
  },

  async update(id: string, updates: any) {
    const response = await fetch(`${API_BASE_URL}/posts/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updates),
    });
    const data = await response.json();
    return data.post;
  },

  async delete(id: string) {
    await fetch(`${API_BASE_URL}/posts/${id}`, {
      method: 'DELETE',
      headers,
    });
  },
};

// Applications API
export const applicationsApi = {
  async getAll() {
    const response = await fetch(`${API_BASE_URL}/applications`, { headers });
    const data = await response.json();
    return data.applications || [];
  },

  async create(application: any) {
    const response = await fetch(`${API_BASE_URL}/applications`, {
      method: 'POST',
      headers,
      body: JSON.stringify(application),
    });
    const data = await response.json();
    return data.application;
  },

  async update(id: string, updates: any) {
    const response = await fetch(`${API_BASE_URL}/applications/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updates),
    });
    const data = await response.json();
    return data.application;
  },
};

// Notifications API
export const notificationsApi = {
  async getAll() {
    const response = await fetch(`${API_BASE_URL}/notifications`, { headers });
    const data = await response.json();
    return data.notifications || [];
  },

  async create(notification: any) {
    const response = await fetch(`${API_BASE_URL}/notifications`, {
      method: 'POST',
      headers,
      body: JSON.stringify(notification),
    });
    const data = await response.json();
    return data.notification;
  },

  async update(id: string, updates: any) {
    const response = await fetch(`${API_BASE_URL}/notifications/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updates),
    });
    const data = await response.json();
    return data.notification;
  },
};

// Blocks API
export const blocksApi = {
  async getAll() {
    const response = await fetch(`${API_BASE_URL}/blocks`, { headers });
    const data = await response.json();
    return data.blocks || [];
  },

  async create(block: any) {
    const response = await fetch(`${API_BASE_URL}/blocks`, {
      method: 'POST',
      headers,
      body: JSON.stringify(block),
    });
    const data = await response.json();
    return data.block;
  },

  async delete(id: string) {
    await fetch(`${API_BASE_URL}/blocks/${id}`, {
      method: 'DELETE',
      headers,
    });
  },
};

// Reports API
export const reportsApi = {
  async getAll() {
    const response = await fetch(`${API_BASE_URL}/reports`, { headers });
    const data = await response.json();
    return data.reports || [];
  },

  async create(report: any) {
    const response = await fetch(`${API_BASE_URL}/reports`, {
      method: 'POST',
      headers,
      body: JSON.stringify(report),
    });
    const data = await response.json();
    return data.report;
  },

  async update(id: string, updates: any) {
    const response = await fetch(`${API_BASE_URL}/reports/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updates),
    });
    const data = await response.json();
    return data.report;
  },
};

// Settings API
export const settingsApi = {
  async get(userId: string) {
    const response = await fetch(`${API_BASE_URL}/settings/${userId}`, { headers });
    const data = await response.json();
    return data.settings;
  },

  async update(userId: string, settings: any) {
    const response = await fetch(`${API_BASE_URL}/settings/${userId}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(settings),
    });
    const data = await response.json();
    return data.settings;
  },
};
