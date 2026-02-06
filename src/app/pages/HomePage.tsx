import React from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Plus, ChevronRight } from 'lucide-react';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { posts, user, getUserById, isUserBlocked } = useApp();

  // Filter out posts from blocked users
  const sharePosts = posts.filter((p) => p.type === 'share' && !isUserBlocked(p.authorId)).slice(0, 5);

  return (
    <div className="min-h-screen bg-[#F5F6F4] max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-[#4CAF8E] text-white px-6 py-6 pb-8">
        <h1 className="text-2xl mb-1">이웃집</h1>
        <p className="text-sm opacity-90">{user?.apartment}</p>
      </div>

      <div className="px-6 -mt-4">
        {/* Quick Actions */}
        <div className="bg-white rounded-lg p-4 shadow-sm mb-6">
          <h2 className="mb-4">이웃집에 부탁하기</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/help/create')}
              className="flex items-center justify-center gap-2 py-4 bg-[#4CAF8E] text-white rounded-lg"
            >
              <Plus className="w-5 h-5" />
              <span>심부름 등록</span>
            </button>
            <button
              onClick={() => navigate('/share/create')}
              className="flex items-center justify-center gap-2 py-4 bg-[#5B7DB1] text-white rounded-lg"
            >
              <Plus className="w-5 h-5" />
              <span>나눔 등록</span>
            </button>
          </div>
        </div>

        {/* Recent Shares */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg">이웃집 나눔</h2>
            <button
              onClick={() => navigate('/share')}
              className="text-sm text-[#777777] flex items-center gap-1"
            >
              더보기
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {sharePosts.length === 0 ? (
              <div className="bg-white rounded-lg p-6 text-center text-[#777777]">
                아직 나눔 게시글이 없습니다
              </div>
            ) : (
              sharePosts.map((post) => {
                const author = getUserById(post.authorId);
                return (
                  <div
                    key={post.id}
                    onClick={() => navigate(`/share/${post.id}`)}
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
                        <h3 className="mb-1 truncate">{post.title}</h3>
                        <p className="text-sm text-[#777777] truncate mb-2">
                          {post.description}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-[#777777]">
                            {author?.building}동 {author?.unit}호
                          </span>
                          <span
                            className={`text-xs px-2 py-1 rounded ${
                              post.status === 'recruiting'
                                ? 'bg-[#4CAF8E] text-white'
                                : 'bg-gray-200 text-[#777777]'
                            }`}
                          >
                            {post.status === 'recruiting'
                              ? '모집중'
                              : post.status === 'in-progress'
                              ? '진행중'
                              : post.status === 'confirmed'
                              ? '확정'
                              : '마감'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;