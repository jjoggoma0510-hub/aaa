import React from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const MyPostsPage: React.FC = () => {
  const navigate = useNavigate();
  const { getUserPosts, getApplicationsByPostId } = useApp();

  const posts = getUserPosts();

  const getStatusBadge = (status: string) => {
    const styles = {
      recruiting: 'bg-[#4CAF8E] text-white',
      'in-progress': 'bg-[#5B7DB1] text-white',
      confirmed: 'bg-[#777777] text-white',
      closed: 'bg-gray-300 text-[#777777]',
    };
    const labels = {
      recruiting: '모집중',
      'in-progress': '진행중',
      confirmed: '확정',
      closed: '마감',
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
        <h1 className="text-lg">내가 올린 글</h1>
      </div>

      <div className="p-6">
        {posts.length === 0 ? (
          <div className="bg-white rounded-lg p-8 text-center">
            <p className="text-[#777777]">작성한 글이 없습니다</p>
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => {
              const badge = getStatusBadge(post.status);
              const applications = getApplicationsByPostId(post.id);
              const pendingCount = applications.filter((app) => app.status === 'pending').length;

              return (
                <div key={post.id} className="bg-white rounded-lg p-4">
                  <div
                    onClick={() => navigate(`/${post.type}/${post.id}`)}
                    className="cursor-pointer mb-3"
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

                  <button
                    onClick={() => navigate(`/profile/post/${post.id}/applications`)}
                    className="w-full py-3 bg-[#4CAF8E] text-white rounded-lg flex items-center justify-center gap-2"
                  >
                    <span>신청 받은 내역</span>
                    {pendingCount > 0 && (
                      <span className="bg-white text-[#4CAF8E] text-xs px-2 py-1 rounded-full">
                        {pendingCount}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyPostsPage;