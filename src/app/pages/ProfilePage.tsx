import React from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { ChevronRight, Bell, FileText, User as UserIcon, LogOut, Settings } from 'lucide-react';

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, notifications, logout } = useApp();

  const unreadCount = notifications.filter((n) => !n.read && n.userId === user?.id).length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-white px-6 py-4 border-b border-gray-200">
        <h1 className="text-xl">내정보</h1>
      </div>

      {/* Profile Info */}
      {user && (
        <div className="bg-white p-6 mb-2">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[#4CAF8E] rounded-full flex items-center justify-center text-white text-2xl">
              {user.building}
            </div>
            <div>
              <div className="text-lg">{user.apartment}</div>
              <div className="text-[#777777]">
                {user.building}동 {user.unit}호
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Menu Items */}
      <div className="bg-white mb-2">
        <button
          onClick={() => navigate('/settings')}
          className="w-full px-6 py-4 flex items-center justify-between border-b border-gray-100"
        >
          <div className="flex items-center gap-3">
            <Settings className="w-5 h-5 text-[#777777]" />
            <span>설정</span>
          </div>
          <ChevronRight className="w-5 h-5 text-[#777777]" />
        </button>

        <button
          onClick={() => navigate('/profile/notifications')}
          className="w-full px-6 py-4 flex items-center justify-between border-b border-gray-100"
        >
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-[#777777]" />
            <span>알림</span>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {unreadCount}
              </span>
            )}
            <ChevronRight className="w-5 h-5 text-[#777777]" />
          </div>
        </button>

        <button
          onClick={() => navigate('/profile/my-applications')}
          className="w-full px-6 py-4 flex items-center justify-between border-b border-gray-100"
        >
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-[#777777]" />
            <span>내가 신청한 내역</span>
          </div>
          <ChevronRight className="w-5 h-5 text-[#777777]" />
        </button>

        <button
          onClick={() => navigate('/profile/my-posts')}
          className="w-full px-6 py-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <UserIcon className="w-5 h-5 text-[#777777]" />
            <span>내가 올린 글</span>
          </div>
          <ChevronRight className="w-5 h-5 text-[#777777]" />
        </button>
      </div>

      {/* Logout */}
      <div className="bg-white">
        <button
          onClick={handleLogout}
          className="w-full px-6 py-4 flex items-center gap-3 text-red-500"
        >
          <LogOut className="w-5 h-5" />
          <span>로그아웃</span>
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;