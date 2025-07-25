import React, { useEffect } from 'react';

interface UpdateStatusNotificationProps {
  type: 'success' | 'error' | null;
  message: string;
  onClear: () => void;
}

const UpdateStatusNotification: React.FC<UpdateStatusNotificationProps> = ({
  type,
  message,
  onClear,
}) => {
  // Auto-clear success messages after 3 seconds
  useEffect(() => {
    if (type === 'success') {
      const timer = setTimeout(onClear, 3000);
      return () => clearTimeout(timer);
    }
  }, [type, onClear]);

  if (!type || !message) return null;

  const isSuccess = type === 'success';
  const backgroundColor = isSuccess ? '#10b981' : '#ef4444';
  const icon = isSuccess ? '✓' : '✗';

  return (
    <div style={{
      position: 'fixed',
      top: '20px',
      right: '20px',
      backgroundColor,
      color: 'white',
      padding: '12px 20px',
      borderRadius: '8px',
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      minWidth: '300px',
      zIndex: 10001,
      animation: 'slideInFromRight 0.3s ease-out',
    }}>
      <style>
        {`
          @keyframes slideInFromRight {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
        `}
      </style>
      
      <span style={{ fontSize: '16px', fontWeight: 600 }}>{icon}</span>
      <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{message}</span>
      
      <button
        onClick={onClear}
        style={{
          marginLeft: 'auto',
          background: 'none',
          border: 'none',
          color: 'white',
          cursor: 'pointer',
          fontSize: '16px',
          padding: '2px',
          borderRadius: '4px',
          opacity: 0.7,
          transition: 'opacity 0.2s ease'
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.opacity = '1';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.opacity = '0.7';
        }}
      >
        ×
      </button>
    </div>
  );
};

export default UpdateStatusNotification;
