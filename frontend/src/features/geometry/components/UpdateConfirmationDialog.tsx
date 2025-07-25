import React from 'react';

interface UpdateConfirmationDialogProps {
  isOpen: boolean;
  geometryType: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const UpdateConfirmationDialog: React.FC<UpdateConfirmationDialogProps> = ({
  isOpen,
  geometryType,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10000,
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        padding: '24px',
        minWidth: '400px',
        maxWidth: '500px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        border: '1px solid #e2e8f0',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '16px'
        }}>
          <span style={{ fontSize: '24px' }}>⚠️</span>
          <h3 style={{
            margin: 0,
            fontSize: '1.2rem',
            fontWeight: 600,
            color: '#1f2937'
          }}>
            Değişiklikleri Kaydet
          </h3>
        </div>
        
        <p style={{
          margin: '0 0 24px 0',
          fontSize: '1rem',
          color: '#6b7280',
          lineHeight: '1.6'
        }}>
          <strong>{geometryType}</strong> üzerinde yaptığınız değişiklikleri kaydetmek istediğinizden emin misiniz?
          Bu işlem geri alınamaz.
        </p>
        
        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'flex-end'
        }}>
          <button
            onClick={onCancel}
            style={{
              padding: '10px 20px',
              backgroundColor: '#f8fafc',
              color: '#475569',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontSize: '0.9rem'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = '#f8fafc';
            }}
          >
            İptal
          </button>
          
          <button
            onClick={onConfirm}
            style={{
              padding: '10px 20px',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: '1px solid #3b82f6',
              borderRadius: '8px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontSize: '0.9rem'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#2563eb';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = '#3b82f6';
            }}
          >
            ✓ Kaydet
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpdateConfirmationDialog;
