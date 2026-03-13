'use client';

import React, { useState, useRef } from 'react';
import { X, Type, ImageIcon, Upload, Camera, Maximize, Minimize, RefreshCw } from 'lucide-react';

interface CreateStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { type: 'text' | 'image'; content?: string; media_url?: string; display_mode?: 'cover' | 'contain' }) => void;
}

const STORY_COLORS = [
  'linear-gradient(135deg, #7C3AED, #a855f7)',
  'linear-gradient(135deg, #2563eb, #7c3aed)',
  'linear-gradient(135deg, #059669, #10b981)',
  'linear-gradient(135deg, #dc2626, #f97316)',
  'linear-gradient(135deg, #0891b2, #6366f1)',
  'linear-gradient(135deg, #7c3aed, #ec4899)',
  'linear-gradient(135deg, #1e293b, #334155)',
  'linear-gradient(135deg, #f59e0b, #ef4444)',
];

export default function CreateStoryModal({ isOpen, onClose, onSubmit }: CreateStoryModalProps) {
  const [tab, setTab] = useState<'text' | 'image'>('text');
  const [textContent, setTextContent] = useState('');
  const [selectedColor, setSelectedColor] = useState(0);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [displayMode, setDisplayMode] = useState<'cover' | 'contain'>('cover');
  const [caption, setCaption] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  if (!isOpen) return null;

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreview(url);
      setIsCameraActive(false);
      stopCamera();
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 1080 }, height: { ideal: 1920 } }, 
        audio: false 
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraActive(true);
      setImagePreview(null);
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("تعذر الوصول إلى الكاميرا. يرجى التأكد من إعطاء الصلاحيات اللازمة.");
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setImagePreview(dataUrl);
        stopCamera();
      }
    }
  };

  const handleSubmit = () => {
    if (tab === 'text' && textContent.trim()) {
      onSubmit({ type: 'text', content: textContent.trim() });
    } else if (tab === 'image' && imagePreview) {
      onSubmit({ 
        type: 'image', 
        content: caption.trim() || undefined, 
        media_url: imagePreview,
        display_mode: displayMode 
      });
    }
    handleClose();
  };

  const handleClose = () => {
    stopCamera();
    setTextContent('');
    setImagePreview(null);
    setCaption('');
    setSelectedColor(0);
    setDisplayMode('cover');
    onClose();
  };

  const isValid = tab === 'text' ? textContent.trim().length > 0 : !!imagePreview;

  return (
    <div className="modal-backdrop create-story-modal" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-4) var(--space-5)' }}>
          <h3 className="heading-3">إنشاء حالة</h3>
          <button className="btn btn-icon btn-ghost" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="create-story__tabs">
          <button
            className={`create-story__tab ${tab === 'text' ? 'create-story__tab--active' : ''}`}
            onClick={() => setTab('text')}
          >
            <Type size={16} style={{ marginLeft: 6, verticalAlign: 'middle' }} />
            نصية
          </button>
          <button
            className={`create-story__tab ${tab === 'image' ? 'create-story__tab--active' : ''}`}
            onClick={() => setTab('image')}
          >
            <ImageIcon size={16} style={{ marginLeft: 6, verticalAlign: 'middle' }} />
            صورة
          </button>
        </div>

        {/* Body */}
        <div className="create-story__body">
          {tab === 'text' ? (
            <>
              {/* Text preview */}
              <div
                className="create-story__preview create-story__preview--text"
                style={{ background: STORY_COLORS[selectedColor] }}
              >
                {textContent ? (
                  <p className="create-story__preview-text">{textContent}</p>
                ) : (
                  <p className="create-story__preview-placeholder">اكتب حالتك هنا...</p>
                )}
              </div>

              {/* Text input */}
              <textarea
                className="input"
                placeholder="ماذا يدور في بالك؟"
                rows={3}
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                maxLength={280}
                style={{ resize: 'none' }}
              />

              {/* Color picker */}
              <div className="create-story__colors">
                {STORY_COLORS.map((color, i) => (
                  <button
                    key={i}
                    className={`create-story__color-btn ${selectedColor === i ? 'create-story__color-btn--active' : ''}`}
                    style={{ background: color }}
                    onClick={() => setSelectedColor(i)}
                  />
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="create-story__preview-container">
                {imagePreview ? (
                  <div className={`create-story__preview create-story__preview--${displayMode}`}>
                    <img src={imagePreview} alt="Preview" />
                    <div className="create-story__mode-toggle">
                      <button 
                        className={`create-story__mode-btn ${displayMode === 'cover' ? 'active' : ''}`}
                        onClick={() => setDisplayMode('cover')}
                        title="ملء الشاشة"
                      >
                        <Maximize size={16} />
                      </button>
                      <button 
                        className={`create-story__mode-btn ${displayMode === 'contain' ? 'active' : ''}`}
                        onClick={() => setDisplayMode('contain')}
                        title="الصورة كاملة"
                      >
                        <Minimize size={16} />
                      </button>
                    </div>
                  </div>
                ) : isCameraActive ? (
                  <div className="create-story__camera-container">
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      className="create-story__camera-video"
                    />
                    <div className="create-story__camera-actions">
                      <button className="create-story__capture-btn" onClick={capturePhoto}>
                        <div className="create-story__capture-inner" />
                      </button>
                      <button className="create-story__camera-close" onClick={stopCamera}>
                        <X size={20} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="create-story__upload-options">
                    <div
                      className="create-story__image-upload"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={32} />
                      <span>اختيار من المعرض</span>
                    </div>
                    <div
                      className="create-story__camera-trigger"
                      onClick={startCamera}
                    >
                      <Camera size={32} />
                      <span>التقاط صورة</span>
                    </div>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                style={{ display: 'none' }}
              />
              <canvas ref={canvasRef} style={{ display: 'none' }} />

              {(imagePreview || isCameraActive) && (
                <div style={{ padding: '0 var(--space-2)' }}>
                  {imagePreview && (
                    <input
                      className="input"
                      placeholder="أضف وصفاً (اختياري)..."
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      style={{ marginBottom: 'var(--space-3)' }}
                    />
                  )}
                  <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                    {imagePreview && (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          setImagePreview(null);
                          setCaption('');
                        }}
                      >
                        <RefreshCw size={14} style={{ marginLeft: 6 }} />
                        تغيير الصورة
                      </button>
                    )}
                    {isCameraActive && (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={stopCamera}
                      >
                        إلغاء الكاميرا
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="create-story__footer">
          <button className="btn btn-ghost" onClick={handleClose}>
            إلغاء
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={!isValid || isCameraActive}
          >
            نشر الحالة
          </button>
        </div>
      </div>
    </div>
  );
}
