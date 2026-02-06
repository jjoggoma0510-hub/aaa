import { projectId, publicAnonKey } from '/utils/supabase/info';
import type {
  Apartment,
  Profile,
  Post,
  Application,
  Participation,
  Notification,
  NotificationSettings,
  ActivityLog,
} from '../types';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-96846ed7`;

const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${publicAnonKey}`,
};

// Apartments API
export const apartmentsApi = {
  async getOrCreate(name: string): Promise<Apartment> {
    const response = await fetch(`${API_BASE_URL}/apartments`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ name }),
    });
    const data = await response.json();
    return data.apartment;
  },
};

// Profiles API
export const profilesApi = {
  async getById(userId: string): Promise<Profile | null> {
    const response = await fetch(`${API_BASE_URL}/profiles/${userId}`, { headers });
    const data = await response.json();
    return data.profile || null;
  },

  async create(profile: Partial<Profile>): Promise<Profile> {
    const response = await fetch(`${API_BASE_URL}/profiles`, {
      method: 'POST',
      headers,
      body: JSON.stringify(profile),
    });
    const data = await response.json();
    return data.profile;
  },

  async updateStatus(userId: string, status: 'PENDING' | 'APPROVED' | 'BLOCKED'): Promise<Profile> {
    const response = await fetch(`${API_BASE_URL}/profiles/${userId}/status`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ status }),
    });
    const data = await response.json();
    return data.profile;
  },

  async getByApartment(apartmentId: string): Promise<Profile[]> {
    const response = await fetch(`${API_BASE_URL}/apartments/${apartmentId}/profiles`, { headers });
    const data = await response.json();
    return data.profiles || [];
  },
};

// Posts API
export const postsApi = {
  async getByApartment(apartmentId: string): Promise<Post[]> {
    const response = await fetch(`${API_BASE_URL}/apartments/${apartmentId}/posts`, { headers });
    const data = await response.json();
    return data.posts || [];
  },

  async getById(id: string): Promise<Post | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/posts/${id}`, { headers });
      const data = await response.json();
      return data.post || null;
    } catch (error) {
      console.error('Error fetching post:', error);
      return null;
    }
  },

  async create(post: Partial<Post>, images: string[]): Promise<Post> {
    const response = await fetch(`${API_BASE_URL}/posts`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ post, images }),
    });
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error || 'Failed to create post');
    }
    return data.post;
  },

  async update(id: string, updates: Partial<Post>): Promise<Post> {
    const response = await fetch(`${API_BASE_URL}/posts/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updates),
    });
    const data = await response.json();
    return data.post;
  },

  async delete(id: string): Promise<void> {
    await fetch(`${API_BASE_URL}/posts/${id}`, {
      method: 'DELETE',
      headers,
    });
  },
};

// Applications API (for HELP type posts)
export const applicationsApi = {
  async getByPost(postId: string): Promise<Application[]> {
    const response = await fetch(`${API_BASE_URL}/posts/${postId}/applications`, { headers });
    const data = await response.json();
    return data.applications || [];
  },

  async create(application: Partial<Application>): Promise<Application> {
    const response = await fetch(`${API_BASE_URL}/applications`, {
      method: 'POST',
      headers,
      body: JSON.stringify(application),
    });
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error || 'Failed to create application');
    }
    return data.application;
  },

  async updateStatus(id: string, status: Application['status']): Promise<Application> {
    const response = await fetch(`${API_BASE_URL}/applications/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ status }),
    });
    const data = await response.json();
    return data.application;
  },

  async confirm(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/applications/${id}/confirm`, {
      method: 'POST',
      headers,
    });
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error || 'Failed to confirm application');
    }
  },
};

// Participations API (for SHARE type posts)
export const participationsApi = {
  async getByPost(postId: string): Promise<Participation[]> {
    const response = await fetch(`${API_BASE_URL}/posts/${postId}/participations`, { headers });
    const data = await response.json();
    return data.participations || [];
  },

  async create(participation: Partial<Participation>): Promise<Participation> {
    const response = await fetch(`${API_BASE_URL}/participations`, {
      method: 'POST',
      headers,
      body: JSON.stringify(participation),
    });
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error || 'Failed to create participation');
    }
    return data.participation;
  },

  async updateStatus(id: string, status: Participation['status']): Promise<Participation> {
    const response = await fetch(`${API_BASE_URL}/participations/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ status }),
    });
    const data = await response.json();
    return data.participation;
  },
};

// Notifications API
export const notificationsApi = {
  async getByUser(userId: string): Promise<Notification[]> {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/notifications`, { headers });
    const data = await response.json();
    return data.notifications || [];
  },

  async create(notification: Partial<Notification>): Promise<Notification> {
    const response = await fetch(`${API_BASE_URL}/notifications`, {
      method: 'POST',
      headers,
      body: JSON.stringify(notification),
    });
    const data = await response.json();
    return data.notification;
  },

  async markAsRead(id: string): Promise<Notification> {
    const response = await fetch(`${API_BASE_URL}/notifications/${id}/read`, {
      method: 'PUT',
      headers,
    });
    const data = await response.json();
    return data.notification;
  },
};

// Notification Settings API
export const notificationSettingsApi = {
  async get(userId: string): Promise<NotificationSettings> {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/notification-settings`, { headers });
    const data = await response.json();
    return data.settings;
  },

  async update(userId: string, settings: Partial<NotificationSettings>): Promise<NotificationSettings> {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/notification-settings`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(settings),
    });
    const data = await response.json();
    return data.settings;
  },
};

// Activity Logs API
export const activityLogsApi = {
  async getByPost(postId: string): Promise<ActivityLog[]> {
    const response = await fetch(`${API_BASE_URL}/posts/${postId}/activity-logs`, { headers });
    const data = await response.json();
    return data.logs || [];
  },
};
