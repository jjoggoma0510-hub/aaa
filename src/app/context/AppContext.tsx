import React, { createContext, useContext, useState, useEffect } from 'react';
import * as api from '../utils/api';

// Types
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
  priority?: 'high' | 'normal'; // New: notification priority
}

export interface HistoryItem {
  type: 'created' | 'applied' | 'cancelled' | 'selected' | 'admin-closed';
  userId?: string;
  timestamp: string;
}

// New: Block interface
export interface Block {
  id: string;
  blockerId: string;
  blockedUserId: string;
  createdAt: string;
}

// New: Report interface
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

// New: Notification settings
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
  login: (phone: string) => void;
  setUserInfo: (apartment: string, building: string, unit: string) => void;
  approveUser: () => void;
  logout: () => void;
  createPost: (post: Omit<Post, 'id' | 'authorId' | 'status' | 'createdAt' | 'history'>) => string;
  updatePost: (id: string, updates: Partial<Post>) => void;
  deletePost: (id: string) => void;
  applyToPost: (postId: string) => void;
  cancelApplication: (postId: string) => void;
  selectApplicant: (postId: string, userId: string) => void;
  closePost: (postId: string) => void;
  markNotificationAsRead: (notificationId: string) => void;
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
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'neighborapp-data';

interface StorageData {
  user: User | null;
  posts: Post[];
  applications: Application[];
  notifications: Notification[];
  users: User[];
  blocks: Block[];
  reports: Report[];
  notificationSettings: NotificationSettings;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    inApp: true,
    push: true,
    applicationReceived: true,
    applicationCancelled: true,
    statusChanged: true,
  });

  // Load data from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const data: StorageData = JSON.parse(stored);
        setUser(data.user);
        setPosts(data.posts || []);
        setApplications(data.applications || []);
        setNotifications(data.notifications || []);
        setUsers(data.users || []);
        setBlocks(data.blocks || []);
        setReports(data.reports || []);
        setNotificationSettings(data.notificationSettings || {
          inApp: true,
          push: true,
          applicationReceived: true,
          applicationCancelled: true,
          statusChanged: true,
        });
      } catch (error) {
        console.error('Failed to load data:', error);
      }
    }
    
    // Initialize with sample data if empty
    const storedData = localStorage.getItem(STORAGE_KEY);
    if (!storedData) {
      initializeSampleData();
    }
  }, []);

  // Save data to localStorage
  useEffect(() => {
    const data: StorageData = {
      user,
      posts,
      applications,
      notifications,
      users,
      blocks,
      reports,
      notificationSettings,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [user, posts, applications, notifications, users, blocks, reports, notificationSettings]);

  const initializeSampleData = () => {
    // Create sample users
    const sampleUsers: User[] = [
      {
        id: 'user-1',
        phone: '010-1234-5678',
        apartment: '그린빌아파트',
        building: '101',
        unit: '501',
        isAdmin: false,
        isApproved: true,
      },
      {
        id: 'user-2',
        phone: '010-2345-6789',
        apartment: '그린빌아파트',
        building: '102',
        unit: '302',
        isAdmin: false,
        isApproved: true,
      },
      {
        id: 'user-3',
        phone: '010-3456-7890',
        apartment: '그린빌아파트',
        building: '103',
        unit: '801',
        isAdmin: false,
        isApproved: true,
      },
    ];

    // Create sample posts
    const samplePosts: Post[] = [
      {
        id: 'post-1',
        type: 'share',
        authorId: 'user-2',
        title: '아이 장난감 나눔합니다',
        description: '아이가 커서 안 쓰는 장난감들 나눔해요. 필요하신 분 가져가세요!',
        images: [],
        quantity: 5,
        status: 'recruiting',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        history: [
          {
            type: 'created',
            userId: 'user-2',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          },
        ],
      },
      {
        id: 'post-2',
        type: 'help',
        authorId: 'user-3',
        title: '퇴근길에 우유 좀 사다주세요',
        description: '아이 우유가 떨어졌는데 퇴근이 늦어서요. 편의점에서 서울우유 1L 2개만 부탁드립니다.',
        images: [],
        location: '단지 앞 편의점',
        items: '서울우유 1L 2개',
        fee: 5000,
        status: 'recruiting',
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        history: [
          {
            type: 'created',
            userId: 'user-3',
            timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          },
        ],
      },
    ];

    setUsers(sampleUsers);
    setPosts(samplePosts);
  };

  const login = (phone: string) => {
    const newUser: User = {
      id: `user-${Date.now()}`,
      phone,
      apartment: '그린빌아파트',
      building: '',
      unit: '',
      isAdmin: false,
      isApproved: false,
    };
    setUser(newUser);
  };

  const setUserInfo = (apartment: string, building: string, unit: string) => {
    if (user) {
      const updatedUser = { ...user, apartment, building, unit };
      setUser(updatedUser);
      setUsers(prev => [...prev, updatedUser]);
    }
  };

  const approveUser = () => {
    if (user) {
      setUser({ ...user, isApproved: true });
    }
  };

  const logout = () => {
    setUser(null);
  };

  const createPost = (post: Omit<Post, 'id' | 'authorId' | 'status' | 'createdAt' | 'history'>): string => {
    if (!user) return '';
    
    const newPost: Post = {
      ...post,
      id: `post-${Date.now()}`,
      authorId: user.id,
      status: 'recruiting',
      createdAt: new Date().toISOString(),
      history: [
        {
          type: 'created',
          userId: user.id,
          timestamp: new Date().toISOString(),
        },
      ],
    };
    
    setPosts(prev => [newPost, ...prev]);
    return newPost.id;
  };

  const updatePost = (id: string, updates: Partial<Post>) => {
    setPosts(prev => prev.map(post => 
      post.id === id ? { ...post, ...updates } : post
    ));
  };

  const deletePost = (id: string) => {
    setPosts(prev => prev.filter(post => post.id !== id));
    setApplications(prev => prev.filter(app => app.postId !== id));
  };

  const applyToPost = (postId: string) => {
    if (!user) return;

    const post = posts.find(p => p.id === postId);
    if (!post) return;

    // Check if already applied
    const existingApp = applications.find(
      app => app.postId === postId && app.userId === user.id
    );
    if (existingApp) return;

    const newApplication: Application = {
      id: `app-${Date.now()}`,
      postId,
      userId: user.id,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setApplications(prev => [...prev, newApplication]);

    // Update post history
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          status: 'in-progress' as PostStatus,
          history: [
            ...p.history,
            {
              type: 'applied' as const,
              userId: user.id,
              timestamp: new Date().toISOString(),
            },
          ],
        };
      }
      return p;
    }));

    // Notify author
    const notification: Notification = {
      id: `notif-${Date.now()}`,
      userId: post.authorId,
      postId,
      type: 'application-received',
      message: `${user.building}동 ${user.unit}호 이웃님이 신청하셨습니다.`,
      createdAt: new Date().toISOString(),
      read: false,
      priority: 'normal',
    };
    setNotifications(prev => [notification, ...prev]);
  };

  const cancelApplication = (postId: string) => {
    if (!user) return;

    const application = applications.find(
      app => app.postId === postId && app.userId === user.id
    );
    if (!application) return;

    setApplications(prev =>
      prev.map(app =>
        app.id === application.id
          ? { ...app, status: 'cancelled' as ApplicationStatus }
          : app
      )
    );

    // Update post history
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          history: [
            ...p.history,
            {
              type: 'cancelled' as const,
              userId: user.id,
              timestamp: new Date().toISOString(),
            },
          ],
        };
      }
      return p;
    }));

    // Notify author
    const post = posts.find(p => p.id === postId);
    if (post) {
      const notification: Notification = {
        id: `notif-${Date.now()}`,
        userId: post.authorId,
        postId,
        type: 'application-cancelled',
        message: `${user.building}동 ${user.unit}호 이웃님이 신청을 취소하셨습니다.`,
        createdAt: new Date().toISOString(),
        read: false,
        priority: 'normal',
      };
      setNotifications(prev => [notification, ...prev]);
    }
  };

  const selectApplicant = (postId: string, userId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post || !user) return;

    // Update all applications for this post
    setApplications(prev =>
      prev.map(app => {
        if (app.postId === postId && app.status === 'pending') {
          return {
            ...app,
            status: app.userId === userId ? 'selected' : 'not-selected',
          };
        }
        return app;
      })
    );

    // Update post status
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          status: 'confirmed' as PostStatus,
          history: [
            ...p.history,
            {
              type: 'selected' as const,
              userId,
              timestamp: new Date().toISOString(),
            },
          ],
        };
      }
      return p;
    }));

    // Notify all applicants
    const postApplications = applications.filter(app => app.postId === postId);
    postApplications.forEach(app => {
      const applicantUser = users.find(u => u.id === app.userId);
      if (applicantUser) {
        const notification: Notification = {
          id: `notif-${Date.now()}-${app.userId}`,
          userId: app.userId,
          postId,
          type: app.userId === userId ? 'selected' : 'not-selected',
          message:
            app.userId === userId
              ? '신청하신 요청에 선택되셨습니다!'
              : '신청하신 요청에 다른 이웃님이 선택되었습니다.',
          createdAt: new Date().toISOString(),
          read: false,
          priority: 'high', // Important notification
        };
        setNotifications(prev => [notification, ...prev]);
      }
    });
  };

  const closePost = (postId: string) => {
    if (!user || !user.isAdmin) return;

    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          status: 'closed' as PostStatus,
          history: [
            ...p.history,
            {
              type: 'admin-closed' as const,
              userId: user.id,
              timestamp: new Date().toISOString(),
            },
          ],
        };
      }
      return p;
    }));

    // Notify author
    const post = posts.find(p => p.id === postId);
    if (post) {
      const notification: Notification = {
        id: `notif-${Date.now()}`,
        userId: post.authorId,
        postId,
        type: 'admin-closed',
        message: '관리자에 의해 게시글이 마감되었습니다.',
        createdAt: new Date().toISOString(),
        read: false,
      };
      setNotifications(prev => [notification, ...prev]);
    }
  };

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  };

  const getPostById = (id: string) => posts.find(post => post.id === id);

  const getApplicationsByPostId = (postId: string) =>
    applications.filter(app => app.postId === postId);

  const getUserApplications = () =>
    user ? applications.filter(app => app.userId === user.id && app.status !== 'cancelled') : [];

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

  const updateNotificationSettings = (settings: Partial<NotificationSettings>) => {
    setNotificationSettings(prev => ({ ...prev, ...settings }));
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