import React, { useEffect } from 'react';
import { X, MapPin, Calendar, User, FileText, Hash, Navigation } from 'lucide-react';
import type { MapFeature } from '../types';

interface GeometryInfoPopupProps {
  feature: MapFeature | null;
  onClose: () => void;
}

const GeometryInfoPopup: React.FC<GeometryInfoPopupProps> = ({ feature, onClose }) => {
  // Handle ESC key to close popup
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (feature) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [feature, onClose]);

  if (!feature) return null;

  const props = feature.getProperties();
  const geometry = feature.getGeometry();
  const geometryType = geometry?.getType() || 'Unknown';
  
  // Format coordinates based on geometry type
  const formatCoordinates = () => {
    if (!geometry) return 'N/A';
    
    // Return WKT format for all geometry types
    if (props.wkt) {
      // Truncate long WKT for display, show first part
      const wkt = props.wkt;
      if (wkt.length > 60) {
        return wkt.substring(0, 60) + '...';
      }
      return wkt;
    }
    
    // Fallback if no WKT available
    switch (geometryType) {
      case 'Point':
        const point = geometry as any;
        const coords = point.getCoordinates();
        return `POINT(${coords[0].toFixed(6)} ${coords[1].toFixed(6)})`;
      
      case 'LineString':
        return 'LINESTRING(...)';
      
      case 'Polygon':
        return 'POLYGON(...)';
      
      default:
        return 'Karmaşık geometri';
    }
  };

  // Format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Belirtilmemiş';
    try {
      return new Date(dateString).toLocaleString('tr-TR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  // Get geometry type icon
  const getGeometryIcon = () => {
    switch (geometryType) {
      case 'Point':
        return <MapPin size={16} color="#3b82f6" />;
      case 'LineString':
        return <Navigation size={16} color="#10b981" />;
      case 'Polygon':
        return <div style={{ 
          width: '16px', 
          height: '16px', 
          border: '2px solid #8b5cf6', 
          borderRadius: '2px' 
        }} />;
      default:
        return <Hash size={16} color="#6b7280" />;
    }
  };

  const InfoRow: React.FC<{ icon: React.ReactNode; label: string; value: string | number; }> = 
    ({ icon, label, value }) => (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: '8px',
      padding: '6px 8px',
      borderRadius: '4px',
      transition: 'background-color 0.15s'
    }}
    onMouseOver={(e) => {
      e.currentTarget.style.backgroundColor = '#f8fafc';
    }}
    onMouseOut={(e) => {
      e.currentTarget.style.backgroundColor = 'transparent';
    }}
    >
      <div style={{ 
        flexShrink: 0, 
        marginTop: '1px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: '10px',
          fontWeight: '500',
          color: '#6b7280',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '1px'
        }}>
          {label}
        </div>
        <div style={{
          fontSize: '12px',
          color: '#111827',
          fontWeight: '500',
          wordBreak: 'break-word',
          lineHeight: '1.4'
        }}>
          {value || 'Belirtilmemiş'}
        </div>
      </div>
    </div>
  );

  return (
    <div 
      style={{
        position: 'absolute',
        top: '12px',
        right: '12px',
        width: '280px',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        border: '1px solid #e5e7eb',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        zIndex: 1000,
        maxHeight: '70vh',
        overflow: 'hidden',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}
    >
      {/* Header */}
      <div 
        style={{
          background: 'linear-gradient(to right, #eff6ff, #dbeafe)',
          padding: '10px 14px',
          borderBottom: '1px solid #e0e7ff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {getGeometryIcon()}
          <h3 style={{ 
            margin: 0, 
            fontSize: '13px', 
            fontWeight: '600', 
            color: '#1f2937' 
          }}>
            Geometri Bilgileri
          </h3>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: '#6b7280',
            cursor: 'pointer',
            padding: '3px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.5)';
            e.currentTarget.style.color = '#374151';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = '#6b7280';
          }}
          aria-label="Kapat"
        >
          <X size={14} />
        </button>
      </div>

      {/* Content */}
      <div style={{ 
        padding: '12px', 
        maxHeight: 'calc(80vh - 50px)', 
        overflowY: 'auto' 
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <InfoRow
            icon={<FileText size={14} color="#3b82f6" />}
            label="İsim"
            value={props.name || 'İsimsiz Geometri'}
          />
          
          <InfoRow
            icon={getGeometryIcon()}
            label="Tip"
            value={geometryType === 'Point' ? 'Nokta' : 
                   geometryType === 'LineString' ? 'Çizgi' : 
                   geometryType === 'Polygon' ? 'Poligon' : geometryType}
          />
          
          <InfoRow
            icon={<Navigation size={14} color="#10b981" />}
            label="Koordinatlar"
            value={formatCoordinates()}
          />
          
          <InfoRow
            icon={<FileText size={14} color="#6b7280" />}
            label="Açıklama"
            value={props.description || 'Açıklama yok'}
          />
          
          <InfoRow
            icon={<User size={14} color="#8b5cf6" />}
            label="Oluşturan"
            value={props.createdBy || 'Bilinmiyor'}
          />
          
          <InfoRow
            icon={<Calendar size={14} color="#f59e0b" />}
            label="Oluşturulma"
            value={formatDate(props.createdAt)}
          />
          
          {props.updatedBy && (
            <InfoRow
              icon={<User size={14} color="#8b5cf6" />}
              label="Güncelleyen"
              value={props.updatedBy}
            />
          )}
          
          {props.updatedAt && (
            <InfoRow
              icon={<Calendar size={14} color="#f59e0b" />}
              label="Güncelleme"
              value={formatDate(props.updatedAt)}
            />
          )}
        </div>
      </div>

      {/* WKT Section - Collapsible */}
      {props.wkt && (
        <div style={{ 
          borderTop: '1px solid #e5e7eb', 
          backgroundColor: '#f9fafb' 
        }}>
          <details>
            <summary style={{
              padding: '8px 12px',
              cursor: 'pointer',
              fontSize: '10px',
              fontWeight: '500',
              color: '#6b7280',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              transition: 'all 0.2s'
            }}>
              <Navigation size={10} />
              Tam WKT Geometrisi
              <span style={{ marginLeft: 'auto' }}>▼</span>
            </summary>
            <div style={{ 
              padding: '8px 12px', 
              borderTop: '1px solid #e5e7eb' 
            }}>
              <pre style={{
                fontSize: '10px',
                color: '#374151',
                backgroundColor: '#ffffff',
                padding: '8px',
                borderRadius: '4px',
                border: '1px solid #e5e7eb',
                overflowX: 'auto',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
                fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", monospace',
                margin: 0,
                lineHeight: '1.4'
              }}>
                {props.wkt}
              </pre>
            </div>
          </details>
        </div>
      )}
    </div>
  );
};

export default GeometryInfoPopup;
