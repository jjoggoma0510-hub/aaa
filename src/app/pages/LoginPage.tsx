import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';

const LoginPage: React.FC = () => {
  const [phone, setPhone] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [step, setStep] = useState<'phone' | 'verify'>('phone');
  const navigate = useNavigate();
  const { login } = useApp();

  const handleSendCode = () => {
    if (phone.length >= 10) {
      setStep('verify');
    }
  };

  const handleVerify = () => {
    if (verificationCode.length === 6) {
      login(phone);
      navigate('/user-info');
    }
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/[^\d]/g, '');
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 7) return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] flex flex-col max-w-lg mx-auto">
      <div className="flex-1 flex flex-col px-6 py-12">
        <div className="mb-12">
          <h1 className="text-4xl mb-2">이웃집</h1>
          <p className="text-[#777777]">아파트 생활도움 앱</p>
        </div>

        {step === 'phone' ? (
          <>
            <div className="mb-6">
              <label className="block text-sm mb-2">휴대폰 번호</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(formatPhone(e.target.value))}
                placeholder="010-0000-0000"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4CAF8E]"
                maxLength={13}
              />
            </div>
            <button
              onClick={handleSendCode}
              disabled={phone.length < 12}
              className="w-full py-4 bg-[#4CAF8E] text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              인증번호 받기
            </button>
          </>
        ) : (
          <>
            <div className="mb-2">
              <p className="text-sm text-[#777777] mb-4">
                {phone}로 인증번호를 발송했습니다.
              </p>
              <label className="block text-sm mb-2">인증번호</label>
              <input
                type="text"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/[^\d]/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4CAF8E] text-center text-2xl tracking-widest"
                maxLength={6}
              />
            </div>
            <button
              onClick={handleVerify}
              disabled={verificationCode.length !== 6}
              className="w-full py-4 bg-[#4CAF8E] text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed mt-6"
            >
              확인
            </button>
            <button
              onClick={() => setStep('phone')}
              className="w-full py-3 text-[#777777] mt-2"
            >
              번호 다시 입력
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default LoginPage;