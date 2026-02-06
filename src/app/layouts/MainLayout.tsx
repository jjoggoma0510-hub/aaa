import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { Home, HandHelping, Gift, User } from 'lucide-react';

const MainLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { path: '/home', icon: Home, label: '홈' },
    { path: '/help', icon: HandHelping, label: '생활도움' },
    { path: '/share', icon: Gift, label: '나눔' },
    { path: '/profile', icon: User, label: '내정보' },
  ];

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <div className="min-h-screen bg-[#F5F6F4] pb-20 max-w-lg mx-auto">
      <Outlet />
      
      {/* Bottom Tab Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-bottom max-w-lg mx-auto">
        <div className="flex">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = isActive(tab.path);
            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className={`flex-1 flex flex-col items-center justify-center py-2 ${
                  active ? 'text-[#4CAF8E]' : 'text-[#777777]'
                }`}
              >
                <Icon className="w-6 h-6 mb-1" />
                <span className="text-xs">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MainLayout;