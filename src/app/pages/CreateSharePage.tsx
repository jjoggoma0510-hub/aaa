import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { ChevronLeft, X, Plus } from 'lucide-react';
import { toast } from 'sonner';

const CreateSharePage: React.FC = () => {
  const navigate = useNavigate();
  const { createPost } = useApp();
  const [images, setImages] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('');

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
      toast.error('설명을 입력해주세요');
      return;
    }
    if (!quantity || parseInt(quantity) <= 0) {
      toast.error('수량을 입력해주세요');
      return;
    }

    const postId = createPost({
      type: 'share',
      title,
      description,
      images,
      quantity: parseInt(quantity),
    });

    toast.success('게시글이 등록되었습니다');
    navigate(`/share/${postId}`);
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center justify-between border-b border-gray-200 sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg flex-1">나눔 등록</h1>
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
            placeholder="예: 아이 장난감 나눔합니다"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5B7DB1]"
          />
        </div>

        {/* Description */}
        <div className="mb-6">
          <label className="block text-sm mb-2">설명 *</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="나눔할 물품에 대해 설명해주세요"
            rows={4}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5B7DB1] resize-none"
          />
        </div>

        {/* Quantity */}
        <div className="mb-6">
          <label className="block text-sm mb-2">수량 *</label>
          <div className="relative">
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="0"
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5B7DB1]"
              min={1}
            />
            <span className="absolute right-4 top-3 text-[#777777]">개</span>
          </div>
        </div>
      </div>

      {/* Bottom Button */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-200 max-w-lg mx-auto">
        <button
          onClick={handleSubmit}
          className="w-full py-4 bg-[#5B7DB1] text-white rounded-lg"
        >
          등록하기
        </button>
      </div>
    </div>
  );
};

export default CreateSharePage;