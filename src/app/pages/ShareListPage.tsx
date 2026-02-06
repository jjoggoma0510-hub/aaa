import React from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Plus } from 'lucide-react';

const ShareListPage: React.FC = () => {
  const navigate = useNavigate();
  const { posts, getUserById, isUserBlocked } = useApp();

  // Filter out posts from blocked users
  const sharePosts = posts.filter((p) => p.type === 'share' && !isUserBlocked(p.authorId));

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
      <div className="bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-10">
        <h1 className="text-xl">나눔</h1>
      </div>

      <div className="p-6">
        {sharePosts.length === 0 ? (
          <div className="bg-white rounded-lg p-8 text-center">
            <p className="text-[#777777] mb-4">아직 나눔 게시글이 없습니다</p>
            <button
              onClick={() => navigate('/share/create')}
              className="px-6 py-2 bg-[#5B7DB1] text-white rounded-lg"
            >
              나눔 등록하기
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {sharePosts.map((post) => {
              const author = getUserById(post.authorId);
              const badge = getStatusBadge(post.status);
              const remainingQuantity = post.quantity || 0;

              return (
                <div
                  key={post.id}
                  onClick={() => navigate(`/share/${post.id}`)}
                  className="bg-white rounded-lg p-4 cursor-pointer"
                >
                  <div className="flex gap-3">
                    {post.images.length > 0 ? (
                      <div className="w-20 h-20 bg-gray-200 rounded-lg flex-shrink-0">
                        <img
                          src={post.images[0]}
                          alt=""
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </div>
                    ) : (
                      <div className="w-20 h-20 bg-gray-200 rounded-lg flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="flex-1 truncate">{post.title}</h3>
                        <span className={`text-xs px-2 py-1 rounded ml-2 whitespace-nowrap ${badge.style}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-sm text-[#777777] mb-2 line-clamp-2">
                        {post.description}
                      </p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#777777]">
                          {author?.building}동 {author?.unit}호
                        </span>
                        {post.quantity !== undefined && (
                          <span className="text-[#5B7DB1]">
                            남은 수량: {remainingQuantity}개
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => navigate('/share/create')}
        className="fixed bottom-24 right-6 w-14 h-14 bg-[#5B7DB1] text-white rounded-full shadow-lg flex items-center justify-center"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
};

export default ShareListPage;