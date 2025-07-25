import React from 'react';
import type { ToolbarProps } from '../types/components';

const Toolbar: React.FC<ToolbarProps> = ({
  currentDrawType,
  isIntersectMode,
  isEditMode,
  isDeleteMode,
  onDrawPoint,
  onDrawLine,
  onDrawPolygon,
  onStopDrawing,
  onToggleIntersect,
  onToggleEditMode,
  onToggleDeleteMode,
}) => {
  return (
    <div style={{
      width: '280px',
      background: '#f8fafc',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
      display: 'flex',
      flexDirection: 'column',
      gap: '25px',
      border: '1px solid #e2e8f0',
      overflowY: 'auto'
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <h2 style={{
          fontSize: '1.05rem',
          fontWeight: 600,
          color: '#475569',
          paddingBottom: '8px',
          borderBottom: '1px solid #e2e8f0'
        }}>
          📍 Çizim Araçları
        </h2>
        <button 
          onClick={onDrawPoint}
          style={{
            padding: '12px 16px',
            backgroundColor: currentDrawType === 'Point' ? '#3b82f6' : '#ffffff',
            color: currentDrawType === 'Point' ? 'white' : '#475569',
            border: `1px solid ${currentDrawType === 'Point' ? '#3b82f6' : '#cbd5e1'}`,
            borderRadius: '8px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            fontSize: '0.9rem',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
          onMouseOver={(e) => {
            if (currentDrawType !== 'Point') {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
              e.currentTarget.style.borderColor = '#94a3b8';
            }
          }}
          onMouseOut={(e) => {
            if (currentDrawType !== 'Point') {
              e.currentTarget.style.backgroundColor = '#ffffff';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }
          }}
        >
          <span>📍</span>
          <span>Nokta Çiz</span>
        </button>
        
        <button 
          onClick={onDrawLine}
          style={{
            padding: '12px 16px',
            backgroundColor: currentDrawType === 'LineString' ? '#ef4444' : '#ffffff',
            color: currentDrawType === 'LineString' ? 'white' : '#475569',
            border: `1px solid ${currentDrawType === 'LineString' ? '#ef4444' : '#cbd5e1'}`,
            borderRadius: '8px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            fontSize: '0.9rem',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
          onMouseOver={(e) => {
            if (currentDrawType !== 'LineString') {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
              e.currentTarget.style.borderColor = '#94a3b8';
            }
          }}
          onMouseOut={(e) => {
            if (currentDrawType !== 'LineString') {
              e.currentTarget.style.backgroundColor = '#ffffff';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }
          }}
        >
          <span>📏</span>
          <span>Çizgi Çiz</span>
        </button>
        
        <button 
          onClick={onDrawPolygon}
          style={{
            padding: '12px 16px',
            backgroundColor: currentDrawType === 'Polygon' ? '#22c55e' : '#ffffff',
            color: currentDrawType === 'Polygon' ? 'white' : '#475569',
            border: `1px solid ${currentDrawType === 'Polygon' ? '#22c55e' : '#cbd5e1'}`,
            borderRadius: '8px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            fontSize: '0.9rem',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
          onMouseOver={(e) => {
            if (currentDrawType !== 'Polygon') {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
              e.currentTarget.style.borderColor = '#94a3b8';
            }
          }}
          onMouseOut={(e) => {
            if (currentDrawType !== 'Polygon') {
              e.currentTarget.style.backgroundColor = '#ffffff';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }
          }}
        >
          <span>⬜</span>
          <span>Poligon Çiz</span>
        </button>
        
        {currentDrawType && (
          <button 
            onClick={onStopDrawing}
            style={{
              padding: '12px 16px',
              backgroundColor: '#f59e0b',
              color: 'white',
              border: '1px solid #f59e0b',
              borderRadius: '8px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontSize: '0.9rem',
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#d97706';
              e.currentTarget.style.borderColor = '#d97706';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = '#f59e0b';
              e.currentTarget.style.borderColor = '#f59e0b';
            }}
          >
            <span>⏹️</span>
            <span>Çizimi Bitir</span>
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <h2 style={{
          fontSize: '1.05rem',
          fontWeight: 600,
          color: '#475569',
          paddingBottom: '8px',
          borderBottom: '1px solid #e2e8f0'
        }}>
          🔍 Analiz Araçları
        </h2>
        
        <button 
          onClick={onToggleIntersect}
          style={{
            padding: '12px 16px',
            backgroundColor: isIntersectMode ? '#8b5cf6' : '#ffffff',
            color: isIntersectMode ? 'white' : '#475569',
            border: `1px solid ${isIntersectMode ? '#8b5cf6' : '#cbd5e1'}`,
            borderRadius: '8px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            fontSize: '0.9rem',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
          onMouseOver={(e) => {
            if (!isIntersectMode) {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
              e.currentTarget.style.borderColor = '#94a3b8';
            }
          }}
          onMouseOut={(e) => {
            if (!isIntersectMode) {
              e.currentTarget.style.backgroundColor = '#ffffff';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }
          }}
        >
          <span>⚡</span>
          <span>{isIntersectMode ? 'Kesişim Modunu Kapat' : 'Kesişim Kontrolü'}</span>
        </button>

        <button 
          onClick={onToggleEditMode}
          style={{
            padding: '12px 16px',
            backgroundColor: isEditMode ? '#10b981' : '#ffffff',
            color: isEditMode ? 'white' : '#475569',
            border: `1px solid ${isEditMode ? '#10b981' : '#cbd5e1'}`,
            borderRadius: '8px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            fontSize: '0.9rem',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
          onMouseOver={(e) => {
            if (!isEditMode) {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
              e.currentTarget.style.borderColor = '#94a3b8';
            }
          }}
          onMouseOut={(e) => {
            if (!isEditMode) {
              e.currentTarget.style.backgroundColor = '#ffffff';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }
          }}
        >
          <span>✏️</span>
          <span>{isEditMode ? 'Düzenleme Modunu Kapat' : 'Düzenleme Modu'}</span>
        </button>

        <button 
          onClick={onToggleDeleteMode}
          style={{
            padding: '12px 16px',
            backgroundColor: isDeleteMode ? '#dc2626' : '#ffffff',
            color: isDeleteMode ? 'white' : '#475569',
            border: `1px solid ${isDeleteMode ? '#dc2626' : '#cbd5e1'}`,
            borderRadius: '8px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            fontSize: '0.9rem',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
          onMouseOver={(e) => {
            if (!isDeleteMode) {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
              e.currentTarget.style.borderColor = '#94a3b8';
            }
          }}
          onMouseOut={(e) => {
            if (!isDeleteMode) {
              e.currentTarget.style.backgroundColor = '#ffffff';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }
          }}
        >
          <span>🗑️</span>
          <span>{isDeleteMode ? 'Silme Modunu Kapat' : 'Silme Modu'}</span>
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
