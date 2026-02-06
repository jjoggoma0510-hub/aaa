import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { ChevronLeft, X, Plus } from 'lucide-react';
import { toast } from 'sonner';

const CreateHelpPage: React.FC = () => {
  const navigate = useNavigate();
  const { createPost } = useApp();
  const [images, setImages] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [items, setItems] = useState('');
  const [fee, setFee] = useState('');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newImages: string[] = [];
      for (let i = 0; i < Math.min(files.length, 15 - images.length); i++) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            newImages.push(event.target.result as string);
            if (newImages.length === Math.min(files.length, 15 - images.length)) {
              setImages((prev) => [...prev, ...newImages]);
            }
          }
        };
        reader.readAsDataURL(files[i]);
      }
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    // Validation
    if (!title.trim()) {
      toast.error('제목을 입력해주세요');
      return;
    }
    if (!description.trim()) {
      toast.error('상세 내용을 입력해주세요');
      return;
    }
    if (!location.trim()) {
      toast.error('장소를 입력해주세요');
      return;
    }
    if (!items.trim()) {
      toast.error('요청 물품을 입력해주세요');
      return;
    }
    if (!fee || parseInt(fee) <= 0 || parseInt(fee) > 10000) {
      toast.error('심부름비는 1원 이상 10,000원 이하로 입력해주세요');
      return;
    }

    const postId = createPost({
      type: 'help',
      title,
      description,
      images,
      location,
      items,
      fee: parseInt(fee),
    });

    toast.success('게시글이 등록되었습니다');
    navigate(`/help/${postId}`);
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center justify-between border-b border-gray-200 sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg flex-1">심부름 등록</h1>
      </div>

      <div className="p-6 pb-24">
        {/* Image Upload */}
        <div className="mb-6">
          <label className="block text-sm mb-2">
            사진 ({images.length}/15)
          </label>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {images.map((img, index) => (
              <div key={index} className="relative flex-shrink-0">
                <img
                  src={img}
                  alt=""
                  className="w-20 h-20 object-cover rounded-lg"
                />
                <button
                  onClick={() => removeImage(index)}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            {images.length < 15 && (
              <label className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center cursor-pointer flex-shrink-0">
                <Plus className="w-6 h-6 text-[#777777]" />
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>

        {/* Title */}
        <div className="mb-6">
          <label className="block text-sm mb-2">제목 *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="예: 퇴근길에 우유 좀 사다주세요"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4CAF8E]"
          />
        </div>

        {/* Description */}
        <div className="mb-6">
          <label className="block text-sm mb-2">상세 내용 *</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="자세한 내용을 입력해주세요"
            rows={4}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4CAF8E] resize-none"
          />
        </div>

        {/* Location */}
        <div className="mb-6">
          <label className="block text-sm mb-2">장소 *</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="예: 단지 앞 편의점"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4CAF8E]"
          />
        </div>

        {/* Items */}
        <div className="mb-6">
          <label className="block text-sm mb-2">요청 물품 *</label>
          <input
            type="text"
            value={items}
            onChange={(e) => setItems(e.target.value)}
            placeholder="예: 서울우유 1L 2개"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4CAF8E]"
          />
        </div>

        {/* Fee */}
        <div className="mb-6">
          <label className="block text-sm mb-2">심부름비 (10,000원 이하) *</label>
          <div className="relative">
            <input
              type="number"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
              placeholder="0"
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4CAF8E]"
              max={10000}
            />
            <span className="absolute right-4 top-3 text-[#777777]">원</span>
          </div>
        </div>
      </div>

      {/* Bottom Button */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-200 max-w-lg mx-auto">
        <button
          onClick={handleSubmit}
          className="w-full py-4 bg-[#4CAF8E] text-white rounded-lg"
        >
          등록하기
        </button>
      </div>
    </div>
  );
};

export default CreateHelpPage;