import React from 'react';
import { Trash2 } from 'lucide-react';
import type { GeometryData } from '../features/geometry/types';

interface GeometryListItemProps {
  geometry: GeometryData;
  isActive: boolean;
  onClick: () => void;
  onDelete: () => void;
  onSelect?: () => void;
}

const GeometryListItem: React.FC<GeometryListItemProps> = ({
  geometry,
  isActive,
  onClick,
  onDelete,
  onSelect
}) => {
  const [isHovered, setIsHovered] = React.useState(false);

  const getGeometryIcon = (wkt: string) => {
    if (wkt.startsWith('POINT')) return '📍';
    if (wkt.startsWith('LINESTRING')) return '📏';
    if (wkt.startsWith('POLYGON')) return '⬜';
    return '📐';
  };

  const getGeometryTypeName = (wkt: string) => {
    if (wkt.startsWith('POINT')) return 'Nokta (Point)';
    if (wkt.startsWith('LINESTRING')) return 'Çizgi (LineString)';
    if (wkt.startsWith('POLYGON')) return 'Poligon (Polygon)';
    return 'Bilinmeyen';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Tarih yok';
    try {
      return new Date(dateString).toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
    } catch {
      return 'Geçersiz tarih';
    }
  };

  const cardStyles = {
    background: '#ffffff',
    borderWidth: isActive ? '2px' : '1px',
    borderStyle: 'solid',
    borderColor: isActive ? '#3b82f6' : isHovered ? '#cbd5e1' : '#e2e8f0',
    borderRadius: '8px',
    overflow: 'hidden',
    transition: 'all 0.2s ease',
    boxShadow: isActive 
      ? '0 4px 12px rgba(59, 130, 246, 0.15)' 
      : isHovered 
        ? '0 2px 8px rgba(0, 0, 0, 0.08)' 
        : '0 1px 3px rgba(0, 0, 0, 0.05)',
    marginBottom: '8px'
  };

  return (
    <div
      style={cardStyles}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Summary (clickable) */}
      <div
        onClick={onClick}
        style={{
          padding: '16px 20px',
          cursor: 'pointer',
          backgroundColor: isHovered ? '#f8fafc' : 'transparent',
          transition: 'background-color 0.15s ease'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: '8px'
          }}
        >
          <span
            style={{
              fontSize: '1.2rem',
              marginRight: '12px',
              width: '28px',
              textAlign: 'center'
            }}
          >
            {getGeometryIcon(geometry.wkt)}
          </span>
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '2px'
            }}
          >
            <div
              style={{
                fontWeight: 600,
                fontSize: '1rem',
                color: '#1e293b',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {geometry.name || 'İsimsiz Geometri'}
            </div>
            <div
              style={{
                fontSize: '0.8rem',
                color: '#64748b',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span>{getGeometryTypeName(geometry.wkt)}</span>
              <span>•</span>
              <span>{formatDate(geometry.createdAt)}</span>
            </div>
          </div>
        </div>
        
        {geometry.description && (
          <div
            style={{
              fontSize: '0.85rem',
              color: '#64748b',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              marginLeft: '40px'
            }}
          >
            {geometry.description}
          </div>
        )}
      </div>

      {/* Details (expandable) */}
      {isActive && (
        <div
          style={{
            backgroundColor: '#f8fafc',
            borderTop: '1px solid #e2e8f0',
            padding: '20px'
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: '#64748b',
                  marginBottom: '6px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                ID
              </div>
              <div
                style={{
                  fontSize: '0.9rem',
                  color: '#334155',
                  fontFamily: 'monospace'
                }}
              >
                {geometry.id || 'N/A'}
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: '#64748b',
                  marginBottom: '6px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                Tür
              </div>
              <div
                style={{
                  fontSize: '0.9rem',
                  color: '#334155'
                }}
              >
                {getGeometryTypeName(geometry.wkt)}
              </div>
            </div>
          </div>

          {geometry.description && (
            <div style={{ marginBottom: '16px' }}>
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: '#64748b',
                  marginBottom: '6px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                Açıklama
              </div>
              <div
                style={{
                  fontSize: '0.9rem',
                  color: '#334155',
                  lineHeight: '1.5',
                  wordBreak: 'break-word'
                }}
              >
                {geometry.description}
              </div>
            </div>
          )}

          {(geometry.createdBy || geometry.updatedBy) && (
            <div style={{ marginBottom: '16px' }}>
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: '#64748b',
                  marginBottom: '6px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                Oluşturan / Güncelleyen
              </div>
              <div
                style={{
                  fontSize: '0.9rem',
                  color: '#334155'
                }}
              >
                {geometry.createdBy || 'Bilinmiyor'} / {geometry.updatedBy || 'Bilinmiyor'}
              </div>
            </div>
          )}

          <div style={{ marginBottom: '20px' }}>
            <div
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#64748b',
                marginBottom: '6px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}
            >
              WKT Geometrisi
            </div>
            <div
              style={{
                fontSize: '0.8rem',
                color: '#334155',
                fontFamily: '"Fira Code", "Courier New", Courier, monospace',
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                padding: '12px',
                borderRadius: '6px',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
                maxHeight: '150px',
                overflowY: 'auto'
              }}
            >
              {geometry.wkt}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              style={{
                backgroundColor: '#fee2e2',
                color: '#dc2626',
                border: '1px solid #fecaca',
                borderRadius: '6px',
                padding: '8px 16px',
                fontSize: '0.875rem',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#fecaca';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#fee2e2';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <Trash2 size={16} />
              Sil
            </button>

            {onSelect && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect();
                }}
                style={{
                  backgroundColor: '#dbeafe',
                  color: '#2563eb',
                  border: '1px solid #bfdbfe',
                  borderRadius: '6px',
                  padding: '8px 16px',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#bfdbfe';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#dbeafe';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                🎯 Haritada Göster
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GeometryListItem;
