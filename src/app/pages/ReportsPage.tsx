import React from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { ChevronLeft } from 'lucide-react';

const ReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const { getUserReports, getPostById, getUserById } = useApp();

  const reports = getUserReports();

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-[#5B7DB1] text-white',
      'in-progress': 'bg-[#FFA500] text-white',
      completed: 'bg-[#777777] text-white',
    };
    const labels = {
      pending: '접수됨',
      'in-progress': '처리중',
      completed: '완료',
    };
    return {
      style: styles[status as keyof typeof styles],
      label: labels[status as keyof typeof labels],
    };
  };

  const getReasonLabel = (reason: string) => {
    const labels = {
      inappropriate: '부적절한 내용',
      advertisement: '상업적 광고',
      'bad-manner': '비매너',
      other: '기타',
    };
    return labels[reason as keyof typeof labels] || reason;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(
      date.getMinutes()
    ).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center border-b border-gray-200">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg">신고 내역</h1>
      </div>

      <div className="p-6">
        {reports.length === 0 ? (
          <div className="bg-white rounded-lg p-8 text-center">
            <p className="text-[#777777]">신고한 내역이 없습니다</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((report) => {
              const reportedUser = report.reportedUserId
                ? getUserById(report.reportedUserId)
                : null;
              const post = report.postId ? getPostById(report.postId) : null;
              const badge = getStatusBadge(report.status);

              return (
                <div key={report.id} className="bg-white rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-medium">
                          {getReasonLabel(report.reason)}
                        </span>
                        <span
                          className={`text-xs px-2 py-1 rounded ${badge.style}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      {reportedUser && (
                        <div className="text-sm text-[#777777] mb-1">
                          신고 대상: {reportedUser.building}동 {reportedUser.unit}호
                        </div>
                      )}
                      {post && (
                        <div className="text-sm text-[#777777] mb-1">
                          게시글: {post.title}
                        </div>
                      )}
                      {report.description && (
                        <div className="text-sm text-[#777777] mt-2">
                          {report.description}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-[#777777]">
                    {formatDate(report.createdAt)}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Info */}
        <div className="mt-6 bg-[#5B7DB1] bg-opacity-10 rounded-lg p-4">
          <p className="text-sm text-[#5B7DB1]">
            신고 내역은 관리자에게 전달되며, 검토 후 조치됩니다.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
