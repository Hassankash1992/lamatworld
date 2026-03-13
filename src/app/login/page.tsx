'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTranslation } from '@/lib/i18n';
import { Sparkles, Eye, EyeOff, Loader2 } from 'lucide-react';
import '@/styles/components/Login.css';

export default function LoginPage() {
  const { t } = useTranslation();
  const { login, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const result = await login({ email, password });
      if (result.success) {
        router.replace('/dashboard');
      } else {
        setError(result.error || t('auth.loginError'));
      }
    } catch {
      setError(t('auth.loginError'));
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="login-page">
        <div className="skeleton" style={{ width: 48, height: 48, borderRadius: '50%' }} />
      </div>
    );
  }

  return (
    <div className="login-page">
      {/* Background decoration */}
      <div className="login-bg">
        <div className="login-bg__circle login-bg__circle--1" />
        <div className="login-bg__circle login-bg__circle--2" />
        <div className="login-bg__circle login-bg__circle--3" />
      </div>

      <div className="login-card animate-scale-in" style={{ animationDuration: '0.6s' }}>
        {/* Logo */}
        <div className="login-card__header">
          <div className="login-card__logo">
            <Sparkles size={32} />
          </div>
          <h1 className="login-card__title">{t('common.appName')}</h1>
          <p className="login-card__subtitle">{t('auth.loginSubtitle')}</p>
        </div>

        {/* Form */}
        <form className="login-card__form" onSubmit={handleSubmit}>
          {error && (
            <div className="login-card__error animate-slide-down">
              {error}
            </div>
          )}

          <div className="login-card__field animate-slide-up" style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
            <input
              id="email"
              type="email"
              className="input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder=" "
              required
              autoFocus
              dir="ltr"
            />
            <label htmlFor="email" className="login-card__label">
              {t('auth.email')}
            </label>
          </div>

          <div className="login-card__field animate-slide-up" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
            <div className="login-card__password-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="input"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder=" "
                required
                dir="ltr"
              />
              <label htmlFor="password" className="login-card__label">
                {t('auth.password')}
              </label>
              <button
                type="button"
                className="login-card__password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg w-full login-card__submit animate-slide-up"
            style={{ animationDelay: '0.3s', animationFillMode: 'both' }}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 size={18} className="login-card__spinner" />
                {t('auth.loggingIn')}
              </>
            ) : (
              t('auth.loginButton')
            )}
          </button>
        </form>

        {/* Demo accounts */}
        <div className="login-card__demo animate-slide-up" style={{ animationDelay: '0.4s', animationFillMode: 'both' }}>
          <p className="login-card__demo-title">حسابات تجريبية</p>
          <div className="login-card__demo-accounts">
            <button
              type="button"
              className="login-card__demo-btn"
              onClick={() => { setEmail('admin@lamat.sa'); setPassword('admin123'); }}
            >
              <span className="badge badge-brand">مدير</span>
              <span>admin@lamat.sa</span>
            </button>
            <button
              type="button"
              className="login-card__demo-btn"
              onClick={() => { setEmail('noura@lamat.sa'); setPassword('head123'); }}
            >
              <span className="badge badge-info">رئيس قسم</span>
              <span>noura@lamat.sa</span>
            </button>
            <button
              type="button"
              className="login-card__demo-btn"
              onClick={() => { setEmail('mohammed@lamat.sa'); setPassword('emp123'); }}
            >
              <span className="badge badge-success">موظف</span>
              <span>mohammed@lamat.sa</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
