import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { GeometryData } from '../features/geometry/types';

interface GeometryDeleteModalProps {
  isOpen: boolean;
  geometry: GeometryData;
  onConfirm: () => void;
  onCancel: () => void;
}

const GeometryDeleteModal: React.FC<GeometryDeleteModalProps> = ({
  isOpen,
  geometry,
  onConfirm,
  onCancel
}) => {
  if (!isOpen) return null;

  const getGeometryTypeName = (wkt: string) => {
    if (wkt.startsWith('POINT')) return 'Nokta';
    if (wkt.startsWith('LINESTRING')) return 'Çizgi';
    if (wkt.startsWith('POLYGON')) return 'Poligon';
    return 'Geometri';
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
        padding: '20px'
      }}
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#ffffff',
          borderRadius: '8px',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
          maxWidth: '500px',
          width: '100%',
          overflow: 'hidden',
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                backgroundColor: '#fee2e2',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#dc2626'
              }}
            >
              <AlertTriangle size={20} />
            </div>
            <div>
              <h3
                style={{
                  fontSize: '1.2rem',
                  fontWeight: 600,
                  color: '#1e293b',
                  margin: 0
                }}
              >
                {getGeometryTypeName(geometry.wkt)} Silme Onayı
              </h3>
              <p
                style={{
                  fontSize: '0.9rem',
                  color: '#64748b',
                  margin: '4px 0 0 0'
                }}
              >
                Bu işlem geri alınamaz
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            style={{
              background: 'none',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              padding: '4px',
              borderRadius: '4px',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
              e.currentTarget.style.color = '#334155';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#64748b';
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '24px' }}>
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '6px',
              padding: '16px',
              marginBottom: '20px'
            }}
          >
            <div
              style={{
                fontSize: '0.9rem',
                color: '#991b1b',
                marginBottom: '8px',
                fontWeight: 500
              }}
            >
              Silinecek {getGeometryTypeName(geometry.wkt)}:
            </div>
            <div
              style={{
                fontSize: '1rem',
                color: '#7f1d1d',
                fontWeight: 600,
                marginBottom: '8px'
              }}
            >
              "{geometry.name}"
            </div>
            {geometry.description && (
              <div
                style={{
                  fontSize: '0.85rem',
                  color: '#7f1d1d',
                  fontStyle: 'italic'
                }}
              >
                {geometry.description}
              </div>
            )}
          </div>

          <p
            style={{
              fontSize: '0.95rem',
              color: '#475569',
              lineHeight: 1.5,
              margin: '0 0 20px 0'
            }}
          >
            Bu {getGeometryTypeName(geometry.wkt).toLowerCase()}yı silmek istediğinizden emin misiniz? 
            Bu işlem geri alınamaz ve tüm ilişkili veriler kalıcı olarak silinecektir.
          </p>

          {/* Action Buttons */}
          <div
            style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end'
            }}
          >
            <button
              onClick={onCancel}
              style={{
                padding: '10px 20px',
                backgroundColor: '#f8fafc',
                color: '#475569',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                fontSize: '0.9rem',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f1f5f9';
                e.currentTarget.style.borderColor = '#94a3b8';
                e.currentTarget.style.color = '#334155';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#f8fafc';
                e.currentTarget.style.borderColor = '#cbd5e1';
                e.currentTarget.style.color = '#475569';
              }}
            >
              İptal
            </button>
            <button
              onClick={onConfirm}
              style={{
                padding: '10px 20px',
                backgroundColor: '#dc2626',
                color: '#ffffff',
                border: '1px solid #dc2626',
                borderRadius: '6px',
                fontSize: '0.9rem',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#b91c1c';
                e.currentTarget.style.borderColor = '#b91c1c';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#dc2626';
                e.currentTarget.style.borderColor = '#dc2626';
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.98)';
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              Evet, Sil
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeometryDeleteModal;
