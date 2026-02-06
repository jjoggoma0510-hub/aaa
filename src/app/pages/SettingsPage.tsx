import React from 'react';
import { useNavigate } from 'react-router';
import { ChevronLeft, ChevronRight, User, Shield, Flag, Bell } from 'lucide-react';

const SettingsPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F5F6F4] max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center border-b border-gray-200">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg">설정</h1>
      </div>

      {/* Settings Menu */}
      <div className="bg-white mb-2 mt-2">
        <button
          onClick={() => navigate('/settings/privacy')}
          className="w-full px-6 py-4 flex items-center justify-between border-b border-gray-100"
        >
          <div className="flex items-center gap-3">
            <User className="w-5 h-5 text-[#777777]" />
            <span>개인정보 관리</span>
          </div>
          <ChevronRight className="w-5 h-5 text-[#777777]" />
        </button>

        <button
          onClick={() => navigate('/settings/notifications')}
          className="w-full px-6 py-4 flex items-center justify-between border-b border-gray-100"
        >
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-[#777777]" />
            <span>알림 설정</span>
          </div>
          <ChevronRight className="w-5 h-5 text-[#777777]" />
        </button>

        <button
          onClick={() => navigate('/settings/blocks')}
          className="w-full px-6 py-4 flex items-center justify-between border-b border-gray-100"
        >
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-[#777777]" />
            <span>차단 관리</span>
          </div>
          <ChevronRight className="w-5 h-5 text-[#777777]" />
        </button>

        <button
          onClick={() => navigate('/settings/reports')}
          className="w-full px-6 py-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <Flag className="w-5 h-5 text-[#777777]" />
            <span>신고 내역</span>
          </div>
          <ChevronRight className="w-5 h-5 text-[#777777]" />
        </button>
      </div>
    </div>
  );
};

export default SettingsPage;
