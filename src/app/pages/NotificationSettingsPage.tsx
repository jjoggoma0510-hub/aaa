import React from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';

const NotificationSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { notificationSettings, updateNotificationSettings } = useApp();

  const handleToggle = (key: keyof typeof notificationSettings) => {
    const newValue = !notificationSettings[key];
    updateNotificationSettings({ [key]: newValue });
    toast.success('알림 수신 방식이 변경되었습니다');
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center border-b border-gray-200">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg">알림 설정</h1>
      </div>

      <div className="p-6">
        {/* Notification Method */}
        <div className="bg-white rounded-lg p-6 mb-4">
          <h2 className="text-lg mb-4">알림 수신 방식</h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div>
                <div className="mb-1">인앱 알림</div>
                <div className="text-sm text-[#777777]">
                  앱 안에서 알림을 받아요
                </div>
              </div>
              <button
                onClick={() => handleToggle('inApp')}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  notificationSettings.inApp ? 'bg-[#4CAF8E]' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    notificationSettings.inApp ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <div className="mb-1">푸시 알림</div>
                <div className="text-sm text-[#777777]">
                  휴대폰 알림으로 받아요
                </div>
              </div>
              <button
                onClick={() => handleToggle('push')}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  notificationSettings.push ? 'bg-[#4CAF8E]' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    notificationSettings.push ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Notification Priority Info */}
        <div className="bg-white rounded-lg p-6 mb-4">
          <h2 className="text-lg mb-4">알림 우선순위</h2>

          <div className="space-y-4">
            {/* High Priority */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium">중요 알림</span>
                <span className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded">
                  중요
                </span>
              </div>
              <div className="text-sm text-[#777777] mb-2">
                • 이웃 선택(확정)
                <br />• 관리자 강제 마감
              </div>
              <div className="text-xs text-[#777777] bg-gray-100 p-2 rounded">
                ※ 중요 알림은 항상 상단에 고정되며 OFF 할 수 없습니다
              </div>
            </div>

            {/* Normal Priority */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium">일반 알림</span>
              </div>
              <div className="text-sm text-[#777777] mb-3">
                • 신청 도착
                <br />• 신청 취소
                <br />• 상태 변경
              </div>

              {/* Toggles for normal notifications */}
              <div className="space-y-3 border-t border-gray-100 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">신청 도착</span>
                  <button
                    onClick={() => handleToggle('applicationReceived')}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      notificationSettings.applicationReceived
                        ? 'bg-[#4CAF8E]'
                        : 'bg-gray-300'
                    }`}
                  >
                    <div
                      className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                        notificationSettings.applicationReceived
                          ? 'translate-x-6'
                          : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm">신청 취소</span>
                  <button
                    onClick={() => handleToggle('applicationCancelled')}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      notificationSettings.applicationCancelled
                        ? 'bg-[#4CAF8E]'
                        : 'bg-gray-300'
                    }`}
                  >
                    <div
                      className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                        notificationSettings.applicationCancelled
                          ? 'translate-x-6'
                          : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm">상태 변경</span>
                  <button
                    onClick={() => handleToggle('statusChanged')}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      notificationSettings.statusChanged
                        ? 'bg-[#4CAF8E]'
                        : 'bg-gray-300'
                    }`}
                  >
                    <div
                      className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                        notificationSettings.statusChanged
                          ? 'translate-x-6'
                          : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Warning */}
        <div className="bg-red-50 rounded-lg p-4">
          <p className="text-sm text-red-600">
            ※ 관리자 강제 마감 알림은 설정과 관계없이 항상 푸시로 발송됩니다.
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettingsPage;
