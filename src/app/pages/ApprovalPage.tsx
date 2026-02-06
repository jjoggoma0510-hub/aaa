import React, { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Clock } from 'lucide-react';

const ApprovalPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, approveUser } = useApp();

  useEffect(() => {
    // Auto-approve after 2 seconds for demo purposes
    const timer = setTimeout(() => {
      approveUser();
      navigate('/home');
    }, 2000);

    return () => clearTimeout(timer);
  }, [approveUser, navigate]);

  return (
    <div className="min-h-screen bg-[#F5F6F4] flex flex-col items-center justify-center px-6 max-w-lg mx-auto">
      <Clock className="w-16 h-16 text-[#4CAF8E] mb-6 animate-pulse" />
      <h1 className="text-2xl mb-2">승인 대기 중</h1>
      <p className="text-[#777777] text-center">
        관리자 승인 후 이용 가능합니다.
        <br />
        잠시만 기다려주세요.
      </p>
      {user && (
        <div className="mt-8 bg-white rounded-lg p-4 w-full max-w-sm">
          <div className="text-sm text-[#777777] mb-1">신청 정보</div>
          <div className="text-lg">{user.apartment}</div>
          <div className="text-[#777777]">
            {user.building}동 {user.unit}호
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalPage;