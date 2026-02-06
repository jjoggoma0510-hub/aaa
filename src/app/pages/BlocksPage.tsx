import React from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';

const BlocksPage: React.FC = () => {
  const navigate = useNavigate();
  const { getBlockedUsers, unblockUser } = useApp();

  const blockedUsers = getBlockedUsers();

  const handleUnblock = (userId: string, building: string, unit: string) => {
    unblockUser(userId);
    toast.success(`${building}동 ${unit}호 차단이 해제되었습니다`);
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center border-b border-gray-200">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg">차단 관리</h1>
      </div>

      <div className="p-6">
        {blockedUsers.length === 0 ? (
          <div className="bg-white rounded-lg p-8 text-center">
            <p className="text-[#777777]">차단한 이웃이 없습니다</p>
          </div>
        ) : (
          <div className="space-y-3">
            {blockedUsers.map((user) => (
              <div key={user.id} className="bg-white rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-lg mb-1">
                      {user.building}동 {user.unit}호
                    </div>
                    <div className="text-sm text-[#777777]">{user.apartment}</div>
                  </div>
                  <button
                    onClick={() => handleUnblock(user.id, user.building, user.unit)}
                    className="px-4 py-2 bg-gray-200 text-[#333333] rounded-lg text-sm"
                  >
                    차단 해제
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info */}
        <div className="mt-6 bg-[#4CAF8E] bg-opacity-10 rounded-lg p-4">
          <p className="text-sm text-[#4CAF8E]">
            차단한 이웃의 게시글은 목록에서 보이지 않으며, 서로 신청할 수 없습니다.
          </p>
        </div>
      </div>
    </div>
  );
};

export default BlocksPage;
