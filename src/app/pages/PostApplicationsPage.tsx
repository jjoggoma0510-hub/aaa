import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useApp } from '../context/AppContext';
import { ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';

const PostApplicationsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getPostById, getApplicationsByPostId, getUserById, selectApplicant, user } = useApp();

  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const post = id ? getPostById(id) : undefined;
  const applications = id ? getApplicationsByPostId(id) : [];

  if (!post) {
    return (
      <div className="min-h-screen bg-[#F5F6F4] flex items-center justify-center">
        <p className="text-[#777777]">게시글을 찾을 수 없습니다</p>
      </div>
    );
  }

  const isAuthor = user?.id === post.authorId;
  if (!isAuthor) {
    return (
      <div className="min-h-screen bg-[#F5F6F4] flex items-center justify-center">
        <p className="text-[#777777]">접근 권한이 없습니다</p>
      </div>
    );
  }

  const pendingApplications = applications.filter((app) => app.status === 'pending');
  const selectedApplication = applications.find((app) => app.status === 'selected');
  const isConfirmed = post.status === 'confirmed' || post.status === 'closed';

  const handleSelectClick = (userId: string) => {
    setSelectedUserId(userId);
    setShowConfirmDialog(true);
  };

  const confirmSelection = () => {
    if (!id || !selectedUserId) return;

    selectApplicant(id, selectedUserId);
    toast.success('이웃을 선택하셨습니다');
    setShowConfirmDialog(false);
    setSelectedUserId(null);
  };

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
      <div className="bg-white px-4 py-4 flex items-center border-b border-gray-200 sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg">신청 받은 내역</h1>
      </div>

      {/* Post Info */}
      <div className="bg-white p-6 mb-2">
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
          <div className="flex-1">
            <h2 className="mb-1">{post.title}</h2>
            <p className="text-sm text-[#777777]">
              {post.type === 'help' ? '심부름' : '나눔'}
            </p>
          </div>
        </div>
      </div>

      {/* Applications List */}
      <div className="p-6">
        {applications.length === 0 ? (
          <div className="bg-white rounded-lg p-8 text-center">
            <p className="text-[#777777]">아직 신청한 이웃이 없습니다</p>
          </div>
        ) : (
          <>
            {isConfirmed && selectedApplication && (
              <div className="bg-[#4CAF8E] bg-opacity-10 p-4 rounded-lg mb-4">
                <p className="text-sm text-[#4CAF8E]">이웃 선택이 완료되었습니다</p>
              </div>
            )}

            <div className="space-y-3">
              {applications.map((application) => {
                const applicant = getUserById(application.userId);
                if (!applicant) return null;

                const badge = getStatusBadge(application.status);

                return (
                  <div key={application.id} className="bg-white rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="text-lg">
                          {applicant.building}동 {applicant.unit}호
                        </div>
                        <div className="text-sm text-[#777777]">
                          {new Date(application.createdAt).toLocaleString('ko-KR', {
                            month: 'numeric',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded whitespace-nowrap ${badge.style}`}>
                        {badge.label}
                      </span>
                    </div>

                    {application.status === 'pending' && !isConfirmed && (
                      <button
                        onClick={() => handleSelectClick(application.userId)}
                        className="w-full py-3 bg-[#4CAF8E] text-white rounded-lg"
                      >
                        이웃 선택
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {isConfirmed && (
              <div className="mt-4 p-4 bg-gray-100 rounded-lg">
                <p className="text-sm text-[#777777] text-center">
                  확정 완료된 게시글입니다. 더 이상 변경할 수 없습니다.
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <h3 className="text-lg mb-4">이 이웃을 선택하시겠습니까?</h3>
            <p className="text-sm text-[#777777] mb-6">
              선택 후에는 변경할 수 없습니다.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowConfirmDialog(false);
                  setSelectedUserId(null);
                }}
                className="flex-1 py-3 bg-gray-200 text-[#333333] rounded-lg"
              >
                취소
              </button>
              <button
                onClick={confirmSelection}
                className="flex-1 py-3 bg-[#4CAF8E] text-white rounded-lg"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostApplicationsPage;