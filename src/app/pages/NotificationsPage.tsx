import React from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { ChevronLeft } from 'lucide-react';

const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, notifications, markNotificationAsRead } = useApp();

  const userNotifications = notifications.filter((n) => n.userId === user?.id);

  // Sort notifications: high priority first, then by creation time
  const sortedNotifications = [...userNotifications].sort((a, b) => {
    if (a.priority === 'high' && b.priority !== 'high') return -1;
    if (a.priority !== 'high' && b.priority === 'high') return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const handleNotificationClick = (notification: typeof notifications[0]) => {
    markNotificationAsRead(notification.id);
    navigate(`/${notification.type === 'application-received' || notification.type === 'application-cancelled' ? 'help' : 'share'}/${notification.postId}`);
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '방금 전';
    if (minutes < 60) return `${minutes}분 전`;
    if (hours < 24) return `${hours}시간 전`;
    return `${days}일 전`;
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center border-b border-gray-200">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg">알림</h1>
      </div>

      <div className="p-6">
        {userNotifications.length === 0 ? (
          <div className="bg-white rounded-lg p-8 text-center">
            <p className="text-[#777777]">알림이 없습니다</p>
          </div>
        ) : (
          <div className="space-y-2">
            {sortedNotifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={`bg-white rounded-lg p-4 cursor-pointer ${
                  !notification.read ? 'border-l-4 border-[#4CAF8E]' : ''
                } ${
                  notification.priority === 'high' ? 'bg-red-50 border-l-4 border-red-500' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className={notification.read && notification.priority !== 'high' ? 'text-[#777777]' : ''}>
                    {notification.message}
                  </p>
                  {notification.priority === 'high' && (
                    <span className="bg-red-500 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                      중요
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#777777]">
                  {formatTime(notification.createdAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;