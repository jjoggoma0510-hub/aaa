import React from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';

const PrivacyPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useApp();

  const maskPhone = (phone: string) => {
    // Mask middle digits: 010-1234-5678 -> 010-****-5678
    const parts = phone.split('-');
    if (parts.length === 3) {
      return `${parts[0]}-****-${parts[2]}`;
    }
    return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
  };

  const handleChangeRequest = () => {
    toast.info('동/호 변경 요청이 접수되었습니다\n관리자 승인 후 적용됩니다');
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center border-b border-gray-200">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg">개인정보 관리</h1>
      </div>

      <div className="p-6">
        {/* Phone Number */}
        <div className="bg-white rounded-lg p-6 mb-4">
          <div className="mb-6">
            <label className="block text-sm text-[#777777] mb-2">휴대폰 번호</label>
            <input
              type="text"
              value={user ? maskPhone(user.phone) : ''}
              disabled
              className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-100 text-[#777777]"
            />
            <p className="text-xs text-[#777777] mt-2">
              * 휴대폰 번호는 변경할 수 없습니다
            </p>
          </div>

          {/* Apartment */}
          <div className="mb-6">
            <label className="block text-sm text-[#777777] mb-2">아파트명</label>
            <input
              type="text"
              value={user?.apartment || ''}
              disabled
              className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-100 text-[#777777]"
            />
          </div>

          {/* Building */}
          <div className="mb-6">
            <label className="block text-sm text-[#777777] mb-2">동</label>
            <input
              type="text"
              value={user?.building || ''}
              disabled
              className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-100 text-[#777777]"
            />
          </div>

          {/* Unit */}
          <div className="mb-6">
            <label className="block text-sm text-[#777777] mb-2">호</label>
            <input
              type="text"
              value={user?.unit || ''}
              disabled
              className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-100 text-[#777777]"
            />
          </div>

          <button
            onClick={handleChangeRequest}
            className="w-full py-3 bg-[#4CAF8E] text-white rounded-lg"
          >
            동/호 변경 요청
          </button>

          <p className="text-xs text-[#777777] text-center mt-3">
            동/호 변경은 관리자 승인 후 적용됩니다
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPage;
