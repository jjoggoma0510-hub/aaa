import { createBrowserRouter, Navigate } from 'react-router';
import MainLayout from './layouts/MainLayout';
import LoginPage from './pages/LoginPage';
import UserInfoPage from './pages/UserInfoPage';
import ApprovalPage from './pages/ApprovalPage';
import HomePage from './pages/HomePage';
import HelpListPage from './pages/HelpListPage';
import CreateHelpPage from './pages/CreateHelpPage';
import HelpDetailPage from './pages/HelpDetailPage';
import ShareListPage from './pages/ShareListPage';
import CreateSharePage from './pages/CreateSharePage';
import ShareDetailPage from './pages/ShareDetailPage';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import MyApplicationsPage from './pages/MyApplicationsPage';
import MyPostsPage from './pages/MyPostsPage';
import PostApplicationsPage from './pages/PostApplicationsPage';
import SettingsPage from './pages/SettingsPage';
import PrivacyPage from './pages/PrivacyPage';
import BlocksPage from './pages/BlocksPage';
import ReportsPage from './pages/ReportsPage';
import NotificationSettingsPage from './pages/NotificationSettingsPage';
import { RequireAuth } from './components/RouteGuards';

export const router = createBrowserRouter([
  {
    path: '/login',
    Component: LoginPage,
  },
  {
    path: '/user-info',
    Component: UserInfoPage,
  },
  {
    path: '/approval',
    Component: ApprovalPage,
  },
  {
    path: '/',
    Component: RequireAuth,
    children: [
      {
        Component: MainLayout,
        children: [
          {
            index: true,
            Component: () => <Navigate to="/home" replace />,
          },
          {
            path: 'home',
            Component: HomePage,
          },
          {
            path: 'help',
            Component: HelpListPage,
          },
          {
            path: 'share',
            Component: ShareListPage,
          },
          {
            path: 'profile',
            Component: ProfilePage,
          },
        ],
      },
      {
        path: '/help/create',
        Component: CreateHelpPage,
      },
      {
        path: '/help/:id',
        Component: HelpDetailPage,
      },
      {
        path: '/share/create',
        Component: CreateSharePage,
      },
      {
        path: '/share/:id',
        Component: ShareDetailPage,
      },
      {
        path: '/profile/notifications',
        Component: NotificationsPage,
      },
      {
        path: '/profile/my-applications',
        Component: MyApplicationsPage,
      },
      {
        path: '/profile/my-posts',
        Component: MyPostsPage,
      },
      {
        path: '/profile/post/:id/applications',
        Component: PostApplicationsPage,
      },
      {
        path: '/settings',
        Component: SettingsPage,
      },
      {
        path: '/settings/privacy',
        Component: PrivacyPage,
      },
      {
        path: '/settings/blocks',
        Component: BlocksPage,
      },
      {
        path: '/settings/reports',
        Component: ReportsPage,
      },
      {
        path: '/settings/notifications',
        Component: NotificationSettingsPage,
      },
    ],
  },
]);