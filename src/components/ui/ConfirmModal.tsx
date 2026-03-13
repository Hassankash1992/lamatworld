'use client';

import React from 'react';
import { AlertTriangle, X, Loader2 } from 'lucide-react';

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDangerous?: boolean;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  title,
  message,
  confirmText = 'تأكيد',
  cancelText = 'إلغاء',
  isDangerous = true,
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <div 
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(5, 3, 10, 0.8)',
        backdropFilter: 'blur(8px)',
        padding: '1rem'
      }}
      onClick={!isLoading ? onCancel : undefined}
    >
      <div 
        onClick={e => e.stopPropagation()}
        style={{
          backgroundColor: '#120b1e',
          width: '100%',
          maxWidth: '28rem',
          borderRadius: '1.25rem',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05)',
          display: 'flex',
          flexDirection: 'column',
          animation: 'fadeInScale 0.2s ease-out',
          overflow: 'hidden'
        }}
      >
        <div style={{ padding: '1.5rem 1.5rem 1rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
          <div style={{ 
            width: '3rem', height: '3rem', borderRadius: '50%', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            backgroundColor: isDangerous ? 'rgba(239, 68, 68, 0.1)' : 'rgba(124, 58, 237, 0.1)',
            color: isDangerous ? '#ef4444' : '#8b5cf6'
          }}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.5rem 0' }}>
              {title}
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              {message}
            </p>
          </div>
        </div>

        <div style={{ padding: '1.25rem 1.5rem', backgroundColor: 'rgba(0,0,0,0.2)', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button 
            onClick={onCancel}
            disabled={isLoading}
            style={{ 
              padding: '0.6rem 1.2rem', borderRadius: '0.5rem', 
              background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', 
              border: 'none', cursor: isLoading ? 'not-allowed' : 'pointer', fontWeight: 600,
              opacity: isLoading ? 0.6 : 1
            }}
          >
            {cancelText}
          </button>
          <button 
            onClick={onConfirm}
            disabled={isLoading}
            style={{ 
              padding: '0.6rem 1.5rem', borderRadius: '0.5rem', 
              background: isDangerous ? '#ef4444' : 'var(--brand-500)', 
              color: '#fff', border: 'none', 
              cursor: isLoading ? 'not-allowed' : 'pointer', fontWeight: 600,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
              minWidth: '100px',
              opacity: isLoading ? 0.8 : 1
            }}
          >
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
