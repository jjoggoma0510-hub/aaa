import React, { createContext, useContext, useState, useEffect } from 'react';
import * as api from '../utils/api';
import type {
  Post as DBPost,
  Profile,
  Application as DBApplication,
  Participation,
  Notification as DBNotification,
  NotificationSettings as DBNotificationSettings,
  PostStatus as DBPostStatus,
  ApplicationStatus as DBApplicationStatus,
} from '../types';

// Legacy types for backward compatibility with existing UI
export type PostStatus = 'recruiting' | 'in-progress' | 'confirmed' | 'closed';
export type ApplicationStatus = 'pending' | 'selected' | 'not-selected' | 'cancelled';

export interface User {
  id: string;
  phone: string;
  apartment: string;
  building: string;
  unit: string;
  isAdmin: boolean;
  isApproved: boolean;
}

export interface Post {
  id: string;
  type: 'help' | 'share';
  authorId: string;
  title: string;
  description: string;
  images: string[];
  location?: string;
  items?: string;
  fee?: number;
  quantity?: number;
  status: PostStatus;
  createdAt: string;
  history: HistoryItem[];
}

export interface Application {
  id: string;
  postId: string;
  userId: string;
  status: ApplicationStatus;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  postId: string;
  type: 'application-received' | 'application-cancelled' | 'selected' | 'not-selected' | 'admin-closed';
  message: string;
  createdAt: string;
  read: boolean;
  priority?: 'high' | 'normal';
}

export interface HistoryItem {
  type: 'created' | 'applied' | 'cancelled' | 'selected' | 'admin-closed';
  userId?: string;
  timestamp: string;
}

export interface Block {
  id: string;
  blockerId: string;
  blockedUserId: string;
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  reportedUserId?: string;
  postId?: string;
  reason: 'inappropriate' | 'advertisement' | 'bad-manner' | 'other';
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
  createdAt: string;
}

export interface NotificationSettings {
  inApp: boolean;
  push: boolean;
  applicationReceived: boolean;
  applicationCancelled: boolean;
  statusChanged: boolean;
}

interface AppContextType {
  user: User | null;
  posts: Post[];
  applications: Application[];
  notifications: Notification[];
  blocks: Block[];
  reports: Report[];
  notificationSettings: NotificationSettings;
  loading: boolean;
  login: (phone: string) => Promise<void>;
  setUserInfo: (apartment: string, building: string, unit: string) => Promise<void>;
  approveUser: () => void;
  logout: () => void;
  createPost: (post: Omit<Post, 'id' | 'authorId' | 'status' | 'createdAt' | 'history'>) => Promise<string>;
  updatePost: (postId: string, updates: Partial<Post>) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  applyToPost: (postId: string) => Promise<void>;
  cancelApplication: (postId: string) => Promise<void>;
  selectApplicant: (postId: string, userId: string) => Promise<void>;
  closePost: (postId: string) => void;
  markNotificationAsRead: (notificationId: string) => Promise<void>;
  getPostById: (id: string) => Post | undefined;
  getApplicationsByPostId: (postId: string) => Application[];
  getUserApplications: () => Application[];
  getUserPosts: () => Post[];
  getUserById: (id: string) => User | undefined;
  blockUser: (userId: string) => void;
  unblockUser: (userId: string) => void;
  getBlockedUsers: () => User[];
  isUserBlocked: (userId: string) => boolean;
  reportUser: (userId: string, postId: string | undefined, reason: Report['reason'], description: string) => void;
  getUserReports: () => Report[];
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => Promise<void>;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Conversion helpers
const convertDBPostToLegacy = (dbPost: DBPost): Post => {
  const statusMap: Record<DBPostStatus, PostStatus> = {
    'OPEN': 'recruiting',
    'IN_PROGRESS': 'in-progress',
    'CONFIRMED': 'confirmed',
    'CLOSED_BY_ADMIN': 'closed',
    'CLOSED': 'closed',
  };

  const images = dbPost.post_images?.map(img => img.path) || [];
  
  return {
    id: dbPost.id,
    type: dbPost.type === 'HELP' ? 'help' : 'share',
    authorId: dbPost.author_id,
    title: dbPost.title,
    description: dbPost.content,
    images,
    location: dbPost.place || undefined,
    items: dbPost.items || undefined,
    fee: dbPost.fee || undefined,
    quantity: dbPost.quantity || undefined,
    status: statusMap[dbPost.status],
    createdAt: dbPost.created_at,
    history: [], // Will be populated from activity logs if needed
  };
};

const convertDBApplicationToLegacy = (dbApp: DBApplication): Application => {
  const statusMap: Record<DBApplicationStatus, ApplicationStatus> = {
    'APPLIED': 'pending',
    'CONFIRMED': 'selected',
    'NOT_SELECTED': 'not-selected',
    'CANCELED': 'cancelled',
  };

  return {
    id: dbApp.id,
    postId: dbApp.post_id,
    userId: dbApp.applicant_id,
    status: statusMap[dbApp.status],
    createdAt: dbApp.created_at,
  };
};

const convertDBNotificationToLegacy = (dbNotif: DBNotification): Notification => {
  return {
    id: dbNotif.id,
    userId: dbNotif.user_id,
    postId: dbNotif.post_id || '',
    type: dbNotif.type as any,
    message: dbNotif.body,
    createdAt: dbNotif.created_at,
    read: dbNotif.is_read,
    priority: dbNotif.is_important ? 'high' : 'normal',
  };
};

const convertProfileToUser = (profile: Profile): User => {
  return {
    id: profile.user_id,
    phone: profile.phone || '',
    apartment: '', // Will be filled from apartment lookup
    building: profile.dong,
    unit: profile.ho,
    isAdmin: false, // TODO: Add admin field to profiles table
    isApproved: profile.status === 'APPROVED',
  };
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [apartmentId, setApartmentId] = useState<string>('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [participations, setParticipations] = useState<Participation[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    inApp: true,
    push: true,
    applicationReceived: true,
    applicationCancelled: true,
    statusChanged: true,
  });
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Initialize apartment and load data
  useEffect(() => {
    const initApp = async () => {
      try {
        // Get or create default apartment
        const apartment = await api.apartmentsApi.getOrCreate('Green Hills Apartment');
        setApartmentId(apartment.id);

        // Try to restore user session from localStorage
        const savedUserId = localStorage.getItem('userId');
        if (savedUserId) {
          const profile = await api.profilesApi.getById(savedUserId);
          if (profile && profile.status === 'APPROVED') {
            const user = convertProfileToUser(profile);
            user.apartment = apartment.name;
            setUser(user);
            await loadUserData(savedUserId, apartment.id);
          }
        }
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setLoading(false);
      }
    };

    initApp();
  }, []);

  // Load user-specific data
  const loadUserData = async (userId: string, aptId: string) => {
    try {
      // Load posts
      const dbPosts = await api.postsApi.getByApartment(aptId);
      setPosts(dbPosts.map(convertDBPostToLegacy));

      // Load notifications
      const dbNotifications = await api.notificationsApi.getByUser(userId);
      setNotifications(dbNotifications.map(convertDBNotificationToLegacy));

      // Load notification settings
      const dbSettings = await api.notificationSettingsApi.get(userId);
      setNotificationSettings({
        inApp: dbSettings.in_app_enabled,
        push: dbSettings.push_enabled,
        applicationReceived: dbSettings.toggle_apply,
        applicationCancelled: dbSettings.toggle_cancel,
        statusChanged: dbSettings.toggle_result,
      });

      // Load all profiles for user lookup
      const profiles = await api.profilesApi.getByApartment(aptId);
      const mappedUsers = profiles.map(p => {
        const u = convertProfileToUser(p);
        u.apartment = 'Green Hills Apartment';
        return u;
      });
      setUsers(mappedUsers);

      // Load all applications and participations
      const allApplications: Application[] = [];
      const allParticipations: Participation[] = [];
      
      for (const post of dbPosts) {
        if (post.type === 'HELP') {
          const apps = await api.applicationsApi.getByPost(post.id);
          allApplications.push(...apps.map(convertDBApplicationToLegacy));
        } else {
          const parts = await api.participationsApi.getByPost(post.id);
          allParticipations.push(...parts);
        }
      }
      
      setApplications(allApplications);
      setParticipations(allParticipations);
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const refreshData = async () => {
    if (user && apartmentId) {
      await loadUserData(user.id, apartmentId);
    }
  };

  const login = async (phone: string) => {
    try {
      const profile = await api.profilesApi.getById(phone);
      
      if (profile) {
        if (profile.status === 'BLOCKED') {
          alert('차단된 계정입니다.');
          return;
        }
        
        const user = convertProfileToUser(profile);
        user.apartment = 'Green Hills Apartment';
        setUser(user);
        localStorage.setItem('userId', profile.user_id);
        
        if (profile.status === 'APPROVED') {
          await loadUserData(profile.user_id, apartmentId);
        }
      } else {
        // Create new profile (pending approval)
        const newProfile = await api.profilesApi.create({
          user_id: phone,
          apartment_id: apartmentId,
          phone,
          dong: '',
          ho: '',
          status: 'PENDING',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
        
        const user = convertProfileToUser(newProfile);
        user.apartment = 'Green Hills Apartment';
        setUser(user);
        localStorage.setItem('userId', newProfile.user_id);
      }
    } catch (error) {
      console.error('Error logging in:', error);
      alert('로그인 중 오류가 발생했습니다.');
    }
  };

  const setUserInfo = async (apartment: string, building: string, unit: string) => {
    if (!user) return;

    try {
      const updatedProfile = await api.profilesApi.create({
        user_id: user.id,
        apartment_id: apartmentId,
        phone: user.phone,
        dong: building,
        ho: unit,
        status: 'PENDING',
        created_at: user.id,
        updated_at: new Date().toISOString(),
      });

      setUser({
        ...user,
        apartment,
        building,
        unit,
        isApproved: false,
      });
    } catch (error) {
      console.error('Error setting user info:', error);
      alert('정보 저장 중 오류가 발생했습니다.');
    }
  };

  const approveUser = () => {
    if (!user) return;
    setUser({ ...user, isApproved: true });
    // In real scenario, admin would call: api.profilesApi.updateStatus(user.id, 'APPROVED');
  };

  const logout = () => {
    setUser(null);
    setPosts([]);
    setApplications([]);
    setNotifications([]);
    localStorage.removeItem('userId');
  };

  const createPost = async (postData: Omit<Post, 'id' | 'authorId' | 'status' | 'createdAt' | 'history'>): Promise<string> => {
    if (!user) throw new Error('User not logged in');

    try {
      const dbPost = await api.postsApi.create({
        apartment_id: apartmentId,
        author_id: user.id,
        type: postData.type === 'help' ? 'HELP' : 'SHARE',
        title: postData.title,
        content: postData.description,
        place: postData.location || null,
        items: postData.items || null,
        fee: postData.fee || null,
        quantity: postData.quantity || null,
        is_food: false,
        status: 'OPEN',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }, postData.images);

      const newPost = convertDBPostToLegacy(dbPost);
      setPosts(prev => [newPost, ...prev]);

      return newPost.id;
    } catch (error) {
      console.error('Error creating post:', error);
      throw error;
    }
  };

  const updatePost = async (postId: string, updates: Partial<Post>) => {
    try {
      const dbUpdates: Partial<DBPost> = {};
      
      if (updates.title) dbUpdates.title = updates.title;
      if (updates.description) dbUpdates.content = updates.description;
      if (updates.location !== undefined) dbUpdates.place = updates.location || null;
      if (updates.items !== undefined) dbUpdates.items = updates.items || null;
      if (updates.fee !== undefined) dbUpdates.fee = updates.fee || null;
      if (updates.quantity !== undefined) dbUpdates.quantity = updates.quantity || null;

      const updatedPost = await api.postsApi.update(postId, dbUpdates);
      const legacyPost = convertDBPostToLegacy(updatedPost);

      setPosts(prev => prev.map(p => p.id === postId ? legacyPost : p));
    } catch (error) {
      console.error('Error updating post:', error);
      throw error;
    }
  };

  const deletePost = async (postId: string) => {
    try {
      await api.postsApi.delete(postId);
      setPosts(prev => prev.filter(p => p.id !== postId));
      setApplications(prev => prev.filter(a => a.postId !== postId));
    } catch (error) {
      console.error('Error deleting post:', error);
      throw error;
    }
  };

  const applyToPost = async (postId: string) => {
    if (!user) return;

    const post = posts.find(p => p.id === postId);
    if (!post) return;

    try {
      if (post.type === 'help') {
        const dbApp = await api.applicationsApi.create({
          post_id: postId,
          applicant_id: user.id,
          status: 'APPLIED',
          created_at: new Date().toISOString(),
        });

        const newApp = convertDBApplicationToLegacy(dbApp);
        setApplications(prev => [...prev, newApp]);

        // Create notification for post author
        await api.notificationsApi.create({
          apartment_id: apartmentId,
          user_id: post.authorId,
          post_id: postId,
          type: 'application-received',
          title: '새 신청',
          body: `${user.building}동 ${user.unit}호님이 신청하셨습니다.`,
          is_important: false,
          is_read: false,
          created_at: new Date().toISOString(),
        });

        // Update local posts
        setPosts(prev => prev.map(p => 
          p.id === postId ? { ...p, status: 'in-progress' as PostStatus } : p
        ));
      } else {
        const dbPart = await api.participationsApi.create({
          post_id: postId,
          participant_id: user.id,
          status: 'JOINED',
          created_at: new Date().toISOString(),
        });

        setParticipations(prev => [...prev, dbPart]);

        // Create notification for post author
        await api.notificationsApi.create({
          apartment_id: apartmentId,
          user_id: post.authorId,
          post_id: postId,
          type: 'application-received',
          title: '새 참여',
          body: `${user.building}동 ${user.unit}호님이 참여하셨습니다.`,
          is_important: false,
          is_read: false,
          created_at: new Date().toISOString(),
        });

        setPosts(prev => prev.map(p => 
          p.id === postId ? { ...p, status: 'in-progress' as PostStatus } : p
        ));
      }

      await refreshData();
    } catch (error) {
      console.error('Error applying to post:', error);
      alert('신청 중 오류가 발생했습니다.');
    }
  };

  const cancelApplication = async (postId: string) => {
    if (!user) return;

    const post = posts.find(p => p.id === postId);
    if (!post) return;

    try {
      if (post.type === 'help') {
        const app = applications.find(a => a.postId === postId && a.userId === user.id);
        if (!app) return;

        await api.applicationsApi.updateStatus(app.id, 'CANCELED');
        setApplications(prev => prev.map(a => 
          a.id === app.id ? { ...a, status: 'cancelled' as ApplicationStatus } : a
        ));

        // Notify post author
        await api.notificationsApi.create({
          apartment_id: apartmentId,
          user_id: post.authorId,
          post_id: postId,
          type: 'application-cancelled',
          title: '신청 취소',
          body: `${user.building}동 ${user.unit}호님이 신청을 취소했습니다.`,
          is_important: false,
          is_read: false,
          created_at: new Date().toISOString(),
        });
      } else {
        const part = participations.find(p => p.post_id === postId && p.participant_id === user.id);
        if (!part) return;

        await api.participationsApi.updateStatus(part.id, 'CANCELED');
        setParticipations(prev => prev.map(p => 
          p.id === part.id ? { ...p, status: 'CANCELED' } : p
        ));

        await api.notificationsApi.create({
          apartment_id: apartmentId,
          user_id: post.authorId,
          post_id: postId,
          type: 'application-cancelled',
          title: '참여 취소',
          body: `${user.building}동 ${user.unit}호님이 참여를 취소했습니다.`,
          is_important: false,
          is_read: false,
          created_at: new Date().toISOString(),
        });
      }

      await refreshData();
    } catch (error) {
      console.error('Error cancelling application:', error);
      alert('취소 중 오류가 발생했습니다.');
    }
  };

  const selectApplicant = async (postId: string, userId: string) => {
    if (!user) return;

    const post = posts.find(p => p.id === postId);
    if (!post) return;

    try {
      if (post.type === 'help') {
        const app = applications.find(a => a.postId === postId && a.userId === userId);
        if (!app) return;

        await api.applicationsApi.confirm(app.id);

        // Update local state
        setApplications(prev => prev.map(a => {
          if (a.postId === postId) {
            if (a.userId === userId) {
              return { ...a, status: 'selected' as ApplicationStatus };
            } else if (a.status === 'pending') {
              return { ...a, status: 'not-selected' as ApplicationStatus };
            }
          }
          return a;
        }));

        setPosts(prev => prev.map(p => 
          p.id === postId ? { ...p, status: 'confirmed' as PostStatus } : p
        ));

        // Send notifications to all applicants
        const postApps = applications.filter(a => a.postId === postId);
        for (const app of postApps) {
          await api.notificationsApi.create({
            apartment_id: apartmentId,
            user_id: app.userId,
            post_id: postId,
            type: app.userId === userId ? 'selected' : 'not-selected',
            title: app.userId === userId ? '선택되었습니다!' : '다른 이웃님이 선택되었습니다',
            body: app.userId === userId 
              ? '신청하신 요청에 선택되셨습니다!' 
              : '신청하신 요청에 다른 이웃님이 선택되었습니다.',
            is_important: app.userId === userId,
            is_read: false,
            created_at: new Date().toISOString(),
          });
        }
      }

      await refreshData();
    } catch (error) {
      console.error('Error selecting applicant:', error);
      alert('선택 중 오류가 발생했습니다.');
    }
  };

  const closePost = (postId: string) => {
    if (!user || !user.isAdmin) return;

    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, status: 'closed' as PostStatus };
      }
      return p;
    }));

    // In real scenario: api.postsApi.update(postId, { status: 'CLOSED_BY_ADMIN' });
  };

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      await api.notificationsApi.markAsRead(notificationId);
      setNotifications(prev => prev.map(n => 
        n.id === notificationId ? { ...n, read: true } : n
      ));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const getPostById = (id: string) => posts.find(post => post.id === id);

  const getApplicationsByPostId = (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (post?.type === 'help') {
      return applications.filter(app => app.postId === postId);
    }
    // For share posts, convert participations to applications
    return participations
      .filter(p => p.post_id === postId)
      .map(p => ({
        id: p.id,
        postId: p.post_id,
        userId: p.participant_id,
        status: p.status === 'JOINED' ? 'pending' as ApplicationStatus : 
                p.status === 'CONFIRMED' ? 'selected' as ApplicationStatus :
                p.status === 'CANCELED' ? 'cancelled' as ApplicationStatus :
                'not-selected' as ApplicationStatus,
        createdAt: p.created_at,
      }));
  };

  const getUserApplications = () => {
    if (!user) return [];
    
    const helpApps = applications.filter(app => 
      app.userId === user.id && app.status !== 'cancelled'
    );
    
    const shareApps = participations
      .filter(p => p.participant_id === user.id && p.status !== 'CANCELED')
      .map(p => ({
        id: p.id,
        postId: p.post_id,
        userId: p.participant_id,
        status: p.status === 'JOINED' ? 'pending' as ApplicationStatus : 
                p.status === 'CONFIRMED' ? 'selected' as ApplicationStatus :
                'not-selected' as ApplicationStatus,
        createdAt: p.created_at,
      }));
    
    return [...helpApps, ...shareApps];
  };

  const getUserPosts = () => (user ? posts.filter(post => post.authorId === user.id) : []);

  const getUserById = (id: string) => users.find(u => u.id === id);

  const blockUser = (userId: string) => {
    if (!user) return;

    const existingBlock = blocks.find(block => block.blockerId === user.id && block.blockedUserId === userId);
    if (existingBlock) return;

    const newBlock: Block = {
      id: `block-${Date.now()}`,
      blockerId: user.id,
      blockedUserId: userId,
      createdAt: new Date().toISOString(),
    };

    setBlocks(prev => [...prev, newBlock]);
  };

  const unblockUser = (userId: string) => {
    setBlocks(prev => prev.filter(block => block.blockerId !== user?.id || block.blockedUserId !== userId));
  };

  const getBlockedUsers = () => {
    if (!user) return [];
    return users.filter(u => blocks.some(block => block.blockerId === user.id && block.blockedUserId === u.id));
  };

  const isUserBlocked = (userId: string) => {
    if (!user) return false;
    return blocks.some(block => block.blockerId === user.id && block.blockedUserId === userId);
  };

  const reportUser = (userId: string, postId: string | undefined, reason: Report['reason'], description: string) => {
    if (!user) return;

    const newReport: Report = {
      id: `report-${Date.now()}`,
      reporterId: user.id,
      reportedUserId: userId,
      postId,
      reason,
      description,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setReports(prev => [...prev, newReport]);
  };

  const getUserReports = () => {
    if (!user) return [];
    return reports.filter(report => report.reporterId === user.id);
  };

  const updateNotificationSettings = async (settings: Partial<NotificationSettings>) => {
    if (!user) return;

    try {
      const updatedSettings = { ...notificationSettings, ...settings };
      
      await api.notificationSettingsApi.update(user.id, {
        user_id: user.id,
        in_app_enabled: updatedSettings.inApp,
        push_enabled: updatedSettings.push,
        toggle_apply: updatedSettings.applicationReceived,
        toggle_cancel: updatedSettings.applicationCancelled,
        toggle_result: updatedSettings.statusChanged,
        toggle_admin: true,
        toggle_activity: true,
        updated_at: new Date().toISOString(),
      });

      setNotificationSettings(updatedSettings);
    } catch (error) {
      console.error('Error updating notification settings:', error);
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        posts,
        applications,
        notifications,
        blocks,
        reports,
        notificationSettings,
        loading,
        login,
        setUserInfo,
        approveUser,
        logout,
        createPost,
        updatePost,
        deletePost,
        applyToPost,
        cancelApplication,
        selectApplicant,
        closePost,
        markNotificationAsRead,
        getPostById,
        getApplicationsByPostId,
        getUserApplications,
        getUserPosts,
        getUserById,
        blockUser,
        unblockUser,
        getBlockedUsers,
        isUserBlocked,
        reportUser,
        getUserReports,
        updateNotificationSettings,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
