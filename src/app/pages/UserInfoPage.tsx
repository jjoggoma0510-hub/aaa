import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { ChevronLeft } from 'lucide-react';

const UserInfoPage: React.FC = () => {
  const [building, setBuilding] = useState('');
  const [unit, setUnit] = useState('');
  const navigate = useNavigate();
  const { setUserInfo } = useApp();

  const handleSubmit = () => {
    if (building && unit) {
      setUserInfo('그린빌아파트', building, unit);
      navigate('/approval');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] flex flex-col max-w-lg mx-auto">
      <div className="bg-white px-4 py-4 flex items-center border-b border-gray-200">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg">입주민 정보</h1>
      </div>

      <div className="flex-1 px-6 py-8">
        <div className="mb-6">
          <label className="block text-sm mb-2">아파트명</label>
          <input
            type="text"
            value="그린빌아파트"
            disabled
            className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-100"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm mb-2">동</label>
          <input
            type="text"
            value={building}
            onChange={(e) => setBuilding(e.target.value.replace(/[^\d]/g, ''))}
            placeholder="예: 101"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4CAF8E]"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm mb-2">호</label>
          <input
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value.replace(/[^\d]/g, ''))}
            placeholder="예: 501"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4CAF8E]"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={!building || !unit}
          className="w-full py-4 bg-[#4CAF8E] text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          다음
        </button>
      </div>
    </div>
  );
};

export default UserInfoPage;