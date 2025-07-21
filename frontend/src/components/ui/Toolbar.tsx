import React from 'react';
import type { Type as GeometryType } from 'ol/geom/Geometry';

interface ToolbarProps {
  currentDrawType: GeometryType | null;
  isIntersectMode: boolean;
  onDrawPoint: () => void;
  onDrawLine: () => void;
  onDrawPolygon: () => void;
  onStopDrawing: () => void;
  onToggleIntersect: () => void;
  // Diğer araçlar için event handler'lar (gelecekte belki)
  // onMeasureDistance?: () => void;
  // onCalculateArea?: () => void;
  // onManageLayers?: () => void;
  // onExportData?: () => void;
  // onImportData?: () => void;
}

const Toolbar: React.FC<ToolbarProps> = ({
  currentDrawType,
  isIntersectMode,
  onDrawPoint,
  onDrawLine,
  onDrawPolygon,
  onStopDrawing,
  onToggleIntersect,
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
            borderRadius: '8px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
            background: currentDrawType === 'Point' 
              ? 'linear-gradient(to right, #4f46e5, #6366f1)' 
              : 'white',
            color: currentDrawType === 'Point' ? 'white' : '#334155',
            border: '1px solid #e2e8f0'
          }}
          onMouseOver={(e) => {
            if (currentDrawType !== 'Point') {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }
          }}
          onMouseOut={(e) => {
            if (currentDrawType !== 'Point') {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }
          }}
        >
          <span>📍</span> Nokta Çiz
        </button>
        
        <button 
          onClick={onDrawLine}
          style={{
            padding: '12px 16px',            
            borderRadius: '8px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
            background: currentDrawType === 'LineString' 
              ? 'linear-gradient(to right, #10b981, #34d399)' 
              : 'white',
            color: currentDrawType === 'LineString' ? 'white' : '#334155',
            border: '1px solid #e2e8f0'
          }}
          onMouseOver={(e) => {
            if (currentDrawType !== 'LineString') {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }
          }}
          onMouseOut={(e) => {
            if (currentDrawType !== 'LineString') {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }
          }}
        >
          <span>📏</span> Çizgi Çiz
        </button>
        
        <button 
          onClick={onDrawPolygon}
          style={{
            padding: '12px 16px',            
            borderRadius: '8px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
            background: currentDrawType === 'Polygon' 
              ? 'linear-gradient(to right, #f59e0b, #fbbf24)' 
              : 'white',
            color: currentDrawType === 'Polygon' ? 'white' : '#334155',
            border: '1px solid #e2e8f0'
          }}
          onMouseOver={(e) => {
            if (currentDrawType !== 'Polygon') {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }
          }}
          onMouseOut={(e) => {
            if (currentDrawType !== 'Polygon') {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }
          }}
        >
          <span>⬜</span> Poligon Çiz
        </button>
        
        <button 
          onClick={onStopDrawing}
          style={{
            padding: '12px 16px',            
            borderRadius: '8px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
            background: 'linear-gradient(to right, #64748b, #94a3b8)',
            color: 'white',
            border: '1px solid #e2e8f0'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
          }}
        >
          <span>⏹️</span> Çizimi Durdur
        </button>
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
            borderRadius: '8px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
            background: isIntersectMode 
              ? 'linear-gradient(to right, #ef4444, #f87171)' 
              : 'linear-gradient(to right, #0ea5e9, #38bdf8)',
            color: 'white',
            border: '1px solid #e2e8f0'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
          }}
        >
          <span>🔍</span> {isIntersectMode ? 'Kesişim Modunu Kapat' : 'Kesişim Kontrolü'}
        </button>
        
        {/* Diğer analiz araçları için placeholder butonlar */}
        <button 
          style={{
            padding: '12px 16px',
            borderRadius: '8px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
            background: 'white',
            color: '#334155',
            border: '1px solid #e2e8f0'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
            e.currentTarget.style.borderColor = '#cbd5e1';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
            e.currentTarget.style.borderColor = '#e2e8f0';
          }}
        >
          <span>📏</span> Mesafe Ölç
        </button>
        
        <button 
          style={{
            padding: '12px 16px',
            borderRadius: '8px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.03)',
            background: 'white',
            color: '#334155',
            border: '1px solid #e2e8f0'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.08)';
            e.currentTarget.style.borderColor = '#cbd5e1';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.03)';
            e.currentTarget.style.borderColor = '#e2e8f0';
          }}
        >
          <span>📐</span> Alan Hesapla
        </button>
      </div>
    </div>
  );
};

export default Toolbar;