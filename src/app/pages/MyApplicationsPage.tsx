import React from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { ChevronLeft } from 'lucide-react';

const MyApplicationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { getUserApplications, getPostById } = useApp();

  const applications = getUserApplications();

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-[#5B7DB1] text-white',
      selected: 'bg-[#4CAF8E] text-white',
      'not-selected': 'bg-gray-300 text-[#777777]',
      cancelled: 'bg-gray-200 text-[#777777]',
    };
    const labels = {
      pending: '대기중',
      selected: '선택됨',
      'not-selected': '미선택',
      cancelled: '취소됨',
    };
    return { style: styles[status as keyof typeof styles], label: labels[status as keyof typeof labels] };
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center border-b border-gray-200">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg">내가 신청한 내역</h1>
      </div>

      <div className="p-6">
        {applications.length === 0 ? (
          <div className="bg-white rounded-lg p-8 text-center">
            <p className="text-[#777777]">신청한 내역이 없습니다</p>
          </div>
        ) : (
          <div className="space-y-3">
            {applications.map((application) => {
              const post = getPostById(application.postId);
              if (!post) return null;

              const badge = getStatusBadge(application.status);

              return (
                <div
                  key={application.id}
                  onClick={() => navigate(`/${post.type}/${post.id}`)}
                  className="bg-white rounded-lg p-4 cursor-pointer"
                >
                  <div className="flex gap-3">
                    {post.images.length > 0 ? (
                      <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0">
                        <img
                          src={post.images[0]}
                          alt=""
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="flex-1 truncate">{post.title}</h3>
                        <span className={`text-xs px-2 py-1 rounded ml-2 whitespace-nowrap ${badge.style}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-sm text-[#777777] truncate">
                        {post.type === 'help' ? '심부름' : '나눔'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyApplicationsPage;