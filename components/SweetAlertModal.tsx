'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Bell, Check, AlertTriangle, X } from 'lucide-react';

export type SweetAlertType = 'success' | 'error' | 'warning' | 'info';

export interface SweetAlertOptions {
  type?: SweetAlertType;
  title?: string;
  text?: string;
  showCancel?: boolean;
  confirmText?: string;
  cancelText?: string;
}

interface BookFlowAlertApi {
  fire: (opts?: SweetAlertOptions) => Promise<boolean>;
  success: (title: string, text?: string) => Promise<boolean>;
  error: (title: string, text?: string) => Promise<boolean>;
  warning: (title: string, text?: string) => Promise<boolean>;
  info: (title: string, text?: string) => Promise<boolean>;
  confirm: (title: string, text?: string, confirmText?: string) => Promise<boolean>;
}

declare global {
  interface Window {
    BookFlowAlert?: BookFlowAlertApi;
    WtsAlert?: BookFlowAlertApi;
  }
}

export default function SweetAlertModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<SweetAlertOptions>({ type: 'info' });
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const closeWith = (result: boolean) => {
    setIsOpen(false);
    if (resolverRef.current) {
      const resolve = resolverRef.current;
      resolverRef.current = null;
      resolve(result);
    }
  };

  useEffect(() => {
    const fire = (opts: SweetAlertOptions = {}) => {
      if (resolverRef.current) {
        resolverRef.current(false);
        resolverRef.current = null;
      }
      setOptions(opts);
      setIsOpen(true);
      return new Promise<boolean>((resolve) => {
        resolverRef.current = resolve;
      });
    };

    const api: BookFlowAlertApi = {
      fire,
      success: (title, text) => fire({ type: 'success', title, text }),
      error: (title, text) => fire({ type: 'error', title, text }),
      warning: (title, text) => fire({ type: 'warning', title, text }),
      info: (title, text) => fire({ type: 'info', title, text }),
      confirm: (title, text, confirmText) =>
        fire({
          type: 'warning',
          title,
          text,
          showCancel: true,
          confirmText: confirmText || 'Confirm',
        }),
    };

    window.BookFlowAlert = api;
    window.WtsAlert = api;

    return () => {
      if (window.BookFlowAlert === api) delete window.BookFlowAlert;
      if (window.WtsAlert === api) delete window.WtsAlert;
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeWith(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const type: SweetAlertType =
    options.type && ['success', 'error', 'warning', 'info'].includes(options.type)
      ? options.type
      : 'info';

  const defaultTitle =
    type === 'success'
      ? 'Saved!'
      : type === 'error'
      ? 'Action Required'
      : type === 'warning'
      ? 'Please Check'
      : 'Update';

  const renderIcon = () => {
    switch (type) {
      case 'success':
        return <Check className="w-8 h-8 stroke-[3]" />;
      case 'error':
        return <X className="w-8 h-8 stroke-[2.8]" />;
      case 'warning':
        return <AlertTriangle className="w-8 h-8 stroke-[2.5]" />;
      default:
        return <Bell className="w-8 h-8 stroke-[2.4]" />;
    }
  };

  return (
    <div
      id="bfaOverlay"
      className={`bfa-overlay ${isOpen ? 'open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeWith(false);
      }}
    >
      <div className="bfa-shell">
        <div className={`bfa-card t-${type}`}>
          <div className="bfa-glow" aria-hidden="true" />
          <button
            type="button"
            className="bfa-close"
            aria-label="Close"
            onClick={() => closeWith(false)}
          >
            &times;
          </button>
          <div className="bfa-icon-tile" key={`${type}-${isOpen ? 'open' : 'closed'}`}>
            {renderIcon()}
          </div>
          <h3 className="bfa-title">{options.title || defaultTitle}</h3>
          {options.text && <p className="bfa-msg">{options.text}</p>}
          <div className="bfa-actions">
            {options.showCancel && (
              <button
                type="button"
                className="bfa-btn bfa-btn-ghost"
                onClick={() => closeWith(false)}
              >
                {options.cancelText || 'Cancel'}
              </button>
            )}
            <button
              type="button"
              className="bfa-btn bfa-btn-primary"
              onClick={() => closeWith(true)}
            >
              {options.confirmText || (options.showCancel ? 'Confirm' : 'Got it')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
