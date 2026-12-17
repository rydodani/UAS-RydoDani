import React, { useEffect } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { CheckCircle2, AlertOctagon, Info, AlertTriangle, X } from 'lucide-react';

export const NotificationToast: React.FC = () => {
  const { notification, clearNotification } = useAppStore();

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        clearNotification();
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [notification, clearNotification]);

  if (!notification) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
    error: <AlertOctagon className="w-5 h-5 text-rose-600 flex-shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />,
    info: <Info className="w-5 h-5 text-brand-600 flex-shrink-0" />,
  };

  const borderColors = {
    success: 'border-emerald-300 bg-emerald-50/95 text-emerald-950',
    error: 'border-rose-300 bg-rose-50/95 text-rose-950',
    warning: 'border-amber-300 bg-amber-50/95 text-amber-950',
    info: 'border-brand-300 bg-brand-50/95 text-brand-950',
  };

  return (
    <div className="fixed top-5 right-5 z-50 max-w-md w-full animate-bounce-short transition-all">
      <div
        className={`flex items-start p-4 rounded-2xl border shadow-xl backdrop-blur-md ${
          borderColors[notification.type]
        }`}
      >
        <div className="mr-3 mt-0.5">{icons[notification.type]}</div>
        <div className="flex-1 pr-2">
          {notification.title && (
            <h4 className="text-sm font-bold tracking-tight mb-0.5">
              {notification.title}
            </h4>
          )}
          <p className="text-xs leading-relaxed font-medium">
            {notification.message}
          </p>
        </div>
        <button
          onClick={clearNotification}
          className="text-slate-400 hover:text-slate-700 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
