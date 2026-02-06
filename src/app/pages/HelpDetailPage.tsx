import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useApp } from '../context/AppContext';
import { ChevronLeft, Clock, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

const HelpDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getPostById,
    getUserById,
    user,
    applyToPost,
    cancelApplication,
    applications,
    closePost,
    blockUser,
    isUserBlocked,
    reportUser,
  } = useApp();

  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'apply' | 'cancel' | 'close' | null>(null);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState<'inappropriate' | 'advertisement' | 'bad-manner' | 'other'>('inappropriate');
  const [reportDescription, setReportDescription] = useState('');

  const post = id ? getPostById(id) : undefined;
  const author = post ? getUserById(post.authorId) : undefined;
  const userApplication = applications.find(
    (app) => app.postId === id && app.userId === user?.id
  );

  if (!post || !author) {
    return (
      <div className="min-h-screen bg-[#F5F6F4] flex items-center justify-center">
        <p className="text-[#777777]">게시글을 찾을 수 없습니다</p>
      </div>
    );
  }

  const isAuthor = user?.id === post.authorId;
  const canApply =
    !isAuthor &&
    (post.status === 'recruiting' || post.status === 'in-progress') &&
    (!userApplication || userApplication.status === 'cancelled');
  const canCancel =
    userApplication &&
    userApplication.status === 'pending' &&
    post.status !== 'confirmed' &&
    post.status !== 'closed';

  const handleApply = () => {
    setConfirmAction('apply');
    setShowConfirmDialog(true);
  };

  const handleCancel = () => {
    setConfirmAction('cancel');
    setShowConfirmDialog(true);
  };

  const handleClose = () => {
    setConfirmAction('close');
    setShowConfirmDialog(true);
  };

  const confirmActionHandler = () => {
    if (!id) return;

    if (confirmAction === 'apply') {
      applyToPost(id);
      toast.success('신청이 완료되었습니다');
    } else if (confirmAction === 'cancel') {
      cancelApplication(id);
      toast.success('신청이 취소되었습니다');
    } else if (confirmAction === 'close') {
      closePost(id);
      toast.success('게시글이 마감되었습니다');
    }

    setShowConfirmDialog(false);
    setConfirmAction(null);
  };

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

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(
      date.getMinutes()
    ).padStart(2, '0')}`;
  };

  const badge = getStatusBadge(post.status);

  const sliderSettings = {
    dots: true,
    infinite: post.images.length > 1,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: false,
  };

  const handleBlockUser = () => {
    if (!author) return;
    blockUser(author.id);
    toast.success('사용자가 차단되었습니다');
    setShowMenuModal(false);
  };

  const handleReport = () => {
    setShowMenuModal(false);
    setShowReportModal(true);
  };

  const submitReport = () => {
    if (!author) return;
    reportUser(author.id, reportReason, reportDescription);
    toast.success('신고가 접수되었습니다');
    setShowReportModal(false);
    setReportReason('inappropriate');
    setReportDescription('');
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] pb-24 max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center border-b border-gray-200 sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg">심부름 상세</h1>
      </div>

      {/* Images */}
      {post.images.length > 0 && (
        <div className="bg-white mb-2">
          <Slider {...sliderSettings}>
            {post.images.map((img, index) => (
              <div key={index}>
                <img
                  src={img}
                  alt=""
                  className="w-full h-64 object-cover"
                />
              </div>
            ))}
          </Slider>
        </div>
      )}

      {/* Content */}
      <div className="bg-white p-6 mb-2">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h2 className="text-xl mb-2">{post.title}</h2>
            <div className="text-sm text-[#777777]">
              {author.building}동 {author.unit}호
            </div>
          </div>
          <span className={`px-3 py-1 rounded text-sm whitespace-nowrap ml-3 ${badge.style}`}>
            {badge.label}
          </span>
        </div>

        <div className="space-y-3 mb-4">
          <div>
            <div className="text-sm text-[#777777] mb-1">상세 내용</div>
            <div className="whitespace-pre-wrap">{post.description}</div>
          </div>
          {post.location && (
            <div>
              <div className="text-sm text-[#777777] mb-1">장소</div>
              <div>{post.location}</div>
            </div>
          )}
          {post.items && (
            <div>
              <div className="text-sm text-[#777777] mb-1">요청 물품</div>
              <div>{post.items}</div>
            </div>
          )}
          {post.fee !== undefined && (
            <div>
              <div className="text-sm text-[#777777] mb-1">심부름비</div>
              <div className="text-[#4CAF8E] text-lg">
                {post.fee.toLocaleString()}원
              </div>
            </div>
          )}
        </div>

        {userApplication && userApplication.status === 'pending' && (
          <div className="bg-[#5B7DB1] bg-opacity-10 p-3 rounded-lg mb-4">
            <p className="text-sm text-[#5B7DB1]">신청 완료 상태입니다</p>
          </div>
        )}

        {userApplication && userApplication.status === 'selected' && (
          <div className="bg-[#4CAF8E] bg-opacity-10 p-3 rounded-lg mb-4">
            <p className="text-sm text-[#4CAF8E]">선택되셨습니다!</p>
          </div>
        )}

        {userApplication && userApplication.status === 'not-selected' && (
          <div className="bg-gray-200 p-3 rounded-lg mb-4">
            <p className="text-sm text-[#777777]">다른 이웃님이 선택되었습니다</p>
          </div>
        )}
      </div>

      {/* History */}
      <div className="bg-white p-6">
        <h3 className="mb-4">진행 이력</h3>
        <div className="space-y-3">
          {post.history.map((item, index) => {
            const historyUser = item.userId ? getUserById(item.userId) : null;
            let label = '';
            if (item.type === 'created') label = '등록됨';
            else if (item.type === 'applied') label = '신청됨';
            else if (item.type === 'cancelled') label = '취소됨';
            else if (item.type === 'selected') label = '선택됨';
            else if (item.type === 'admin-closed') label = '관리자 마감';

            return (
              <div key={index} className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#777777] mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-sm">{label}</div>
                  {historyUser && (
                    <div className="text-xs text-[#777777]">
                      {historyUser.building}동 {historyUser.unit}호
                    </div>
                  )}
                  <div className="text-xs text-[#777777]">
                    {formatTime(item.timestamp)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      {!isAuthor && (
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-200">
          {canApply && (
            <button
              onClick={handleApply}
              className="w-full py-4 bg-[#4CAF8E] text-white rounded-lg"
            >
              신청하기
            </button>
          )}
          {canCancel && (
            <button
              onClick={handleCancel}
              className="w-full py-4 bg-gray-200 text-[#333333] rounded-lg"
            >
              신청 취소
            </button>
          )}
          {!canApply && !canCancel && (
            <button
              disabled
              className="w-full py-4 bg-gray-300 text-[#777777] rounded-lg cursor-not-allowed"
            >
              {post.status === 'confirmed'
                ? '확정 완료'
                : post.status === 'closed'
                ? '마감됨'
                : '신청 완료'}
            </button>
          )}
        </div>
      )}

      {isAuthor && (
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-200 max-w-lg mx-auto">
          <button
            onClick={() => navigate(`/profile/post/${post.id}/applications`)}
            className="w-full py-4 bg-[#4CAF8E] text-white rounded-lg mb-2"
          >
            신청 받은 내역
          </button>
          {user?.isAdmin && post.status !== 'closed' && (
            <button
              onClick={handleClose}
              className="w-full py-3 bg-red-500 text-white rounded-lg"
            >
              강제 마감
            </button>
          )}
        </div>
      )}

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <h3 className="text-lg mb-4">
              {confirmAction === 'apply'
                ? '신청하시겠습니까?'
                : confirmAction === 'cancel'
                ? '신청을 취소하시겠습니까?'
                : '게시글을 마감하시겠습니까?'}
            </h3>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowConfirmDialog(false);
                  setConfirmAction(null);
                }}
                className="flex-1 py-3 bg-gray-200 text-[#333333] rounded-lg"
              >
                취소
              </button>
              <button
                onClick={confirmActionHandler}
                className="flex-1 py-3 bg-[#4CAF8E] text-white rounded-lg"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Menu Modal */}
      {showMenuModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-lg w-full max-w-sm">
            <button
              onClick={handleBlockUser}
              className="w-full px-6 py-4 text-left border-b border-gray-100 hover:bg-gray-50"
            >
              차단하기
            </button>
            <button
              onClick={handleReport}
              className="w-full px-6 py-4 text-left hover:bg-gray-50"
            >
              신고하기
            </button>
            <button
              onClick={() => setShowMenuModal(false)}
              className="w-full px-6 py-4 text-center text-[#777777] border-t border-gray-200"
            >
              취소
            </button>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm">
            <h3 className="text-lg mb-4">신고하기</h3>
            
            <div className="mb-4">
              <label className="block text-sm mb-2">신고 사유</label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value as any)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4CAF8E]"
              >
                <option value="inappropriate">부적절한 내용</option>
                <option value="advertisement">상업적 광고</option>
                <option value="bad-manner">비매너</option>
                <option value="other">기타</option>
              </select>
            </div>

            <div className="mb-6">
              <label className="block text-sm mb-2">상세 내용 (선택)</label>
              <textarea
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="신고 사유를 자세히 설명해주세요"
                rows={3}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4CAF8E] resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowReportModal(false);
                  setReportReason('inappropriate');
                  setReportDescription('');
                }}
                className="flex-1 py-3 bg-gray-200 text-[#333333] rounded-lg"
              >
                취소
              </button>
              <button
                onClick={submitReport}
                className="flex-1 py-3 bg-red-500 text-white rounded-lg"
              >
                신고
              </button>
            </div>
          </div>
        </div>
      )}

      {/* More Vertical Button */}
      {!isAuthor && (
        <button
          onClick={() => setShowMenuModal(true)}
          className="absolute top-4 right-4 z-20"
        >
          <MoreVertical className="w-6 h-6" />
        </button>
      )}
    </div>
  );
};

export default HelpDetailPage;