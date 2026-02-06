// Database types matching Supabase schema

export interface Apartment {
  id: string;
  name: string;
  created_at: string;
}

export type ProfileStatus = 'PENDING' | 'APPROVED' | 'BLOCKED';

export interface Profile {
  user_id: string;
  apartment_id: string;
  phone: string | null;
  dong: string;
  ho: string;
  status: ProfileStatus;
  created_at: string;
  updated_at: string;
}

export type PostType = 'HELP' | 'SHARE';
export type PostStatus = 'OPEN' | 'IN_PROGRESS' | 'CONFIRMED' | 'CLOSED_BY_ADMIN' | 'CLOSED';

export interface Post {
  id: string;
  apartment_id: string;
  author_id: string;
  type: PostType;
  title: string;
  content: string;
  place?: string | null;
  items?: string | null;
  fee?: number | null;
  quantity?: number | null;
  is_food: boolean;
  status: PostStatus;
  cover_image_path?: string | null;
  created_at: string;
  updated_at: string;
  post_images?: PostImage[];
}

export interface PostImage {
  id: string;
  post_id: string;
  path: string;
  sort_index: number;
  created_at: string;
}

export type ApplicationStatus = 'APPLIED' | 'CANCELED' | 'CONFIRMED' | 'NOT_SELECTED';

export interface Application {
  id: string;
  post_id: string;
  applicant_id: string;
  status: ApplicationStatus;
  created_at: string;
}

export type ParticipationStatus = 'JOINED' | 'CANCELED' | 'CONFIRMED' | 'NOT_SELECTED';

export interface Participation {
  id: string;
  post_id: string;
  participant_id: string;
  status: ParticipationStatus;
  created_at: string;
}

export interface Notification {
  id: string;
  apartment_id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  post_id?: string | null;
  is_important: boolean;
  is_read: boolean;
  created_at: string;
}

export interface NotificationSettings {
  user_id: string;
  in_app_enabled: boolean;
  push_enabled: boolean;
  toggle_apply: boolean;
  toggle_cancel: boolean;
  toggle_result: boolean;
  toggle_admin: boolean;
  toggle_activity: boolean;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  post_id: string;
  apartment_id: string;
  actor_id?: string | null;
  event_type: string;
  message: string;
  created_at: string;
}

// Legacy types for backward compatibility
export type LegacyPostStatus = 'recruiting' | 'in-progress' | 'confirmed' | 'closed';
export type LegacyApplicationStatus = 'pending' | 'selected' | 'not-selected' | 'cancelled';

// Helper functions to convert between legacy and new types
export const convertToNewPostStatus = (legacy: LegacyPostStatus): PostStatus => {
  const map: Record<LegacyPostStatus, PostStatus> = {
    'recruiting': 'OPEN',
    'in-progress': 'IN_PROGRESS',
    'confirmed': 'CONFIRMED',
    'closed': 'CLOSED',
  };
  return map[legacy];
};

export const convertToLegacyPostStatus = (status: PostStatus): LegacyPostStatus => {
  const map: Record<PostStatus, LegacyPostStatus> = {
    'OPEN': 'recruiting',
    'IN_PROGRESS': 'in-progress',
    'CONFIRMED': 'confirmed',
    'CLOSED_BY_ADMIN': 'closed',
    'CLOSED': 'closed',
  };
  return map[status];
};

export const convertToNewApplicationStatus = (legacy: LegacyApplicationStatus): ApplicationStatus => {
  const map: Record<LegacyApplicationStatus, ApplicationStatus> = {
    'pending': 'APPLIED',
    'selected': 'CONFIRMED',
    'not-selected': 'NOT_SELECTED',
    'cancelled': 'CANCELED',
  };
  return map[legacy];
};

export const convertToLegacyApplicationStatus = (status: ApplicationStatus): LegacyApplicationStatus => {
  const map: Record<ApplicationStatus, LegacyApplicationStatus> = {
    'APPLIED': 'pending',
    'CONFIRMED': 'selected',
    'NOT_SELECTED': 'not-selected',
    'CANCELED': 'cancelled',
  };
  return map[status];
};
