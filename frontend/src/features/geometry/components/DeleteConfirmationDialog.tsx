import React from 'react';
import type { DeleteConfirmationDialogProps } from '../types';

const DeleteConfirmationDialog: React.FC<DeleteConfirmationDialogProps> = ({
  isOpen,
  geometryType,
  geometryName,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  const getGeometryDisplayName = (type: string) => {
    switch (type) {
      case 'Point':
        return 'Nokta';
      case 'LineString':
        return 'Çizgi';
      case 'Polygon':
        return 'Poligon';
      default:
        return type;
    }
  };

  const displayName = getGeometryDisplayName(geometryType);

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
          <span style={{ fontSize: '24px' }}>🗑️</span>
          <h3 style={{
            margin: 0,
            fontSize: '1.2rem',
            fontWeight: 600,
            color: '#dc2626'
          }}>
            Geometriyi Sil
          </h3>
        </div>
        
        <p style={{
          margin: '0 0 24px 0',
          fontSize: '1rem',
          color: '#6b7280',
          lineHeight: '1.6'
        }}>
          <strong>"{geometryName}"</strong> adlı {displayName.toLowerCase()}yi silmek istediğinizden emin misiniz?
          <br />
          <span style={{ color: '#dc2626', fontWeight: 500 }}>
            Bu işlem geri alınamaz.
          </span>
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
              backgroundColor: '#dc2626',
              color: 'white',
              border: '1px solid #dc2626',
              borderRadius: '8px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontSize: '0.9rem'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#b91c1c';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = '#dc2626';
            }}
          >
            🗑️ Sil
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationDialog;
