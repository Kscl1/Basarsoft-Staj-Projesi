import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ToolbarProps, ActiveTool } from '../types/components';

interface ExtendedToolbarProps extends ToolbarProps {
  isCollapsed?: boolean;
  onToggleCollapse?: (collapsed: boolean) => void;
}

const Toolbar: React.FC<ExtendedToolbarProps> = ({
  activeTool,
  onToolSelect,
  isCollapsed: externalCollapsed,
  onToggleCollapse,
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  
  // Use external state if provided, otherwise use internal state
  const isCollapsed = externalCollapsed !== undefined ? externalCollapsed : internalCollapsed;
  
  const handleToggle = () => {
    const newState = !isCollapsed;
    if (onToggleCollapse) {
      onToggleCollapse(newState);
    } else {
      setInternalCollapsed(newState);
    }
  };
  const getToolButton = (
    tool: ActiveTool,
    icon: string,
    label: string,
    color: string,
    disabled?: boolean
  ) => {
    const isActive = activeTool === tool;
    const isDisabled = disabled || false;
    
    return (
      <button 
        onClick={() => !isDisabled && onToolSelect(isActive ? 'none' : tool)}
        disabled={isDisabled}
        title={isCollapsed ? label : undefined}
        style={{
          padding: isCollapsed ? '12px' : '12px 16px',
          backgroundColor: isActive ? color : '#ffffff',
          color: isActive ? 'white' : (isDisabled ? '#9ca3af' : '#475569'),
          border: `1px solid ${isActive ? color : (isDisabled ? '#e5e7eb' : '#cbd5e1')}`,
          borderRadius: '8px',
          fontWeight: 500,
          cursor: isDisabled ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s ease',
          fontSize: '0.9rem',
          textAlign: 'left',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'flex-start',
          gap: isCollapsed ? '0' : '10px',
          opacity: isDisabled ? 0.5 : 1,
          width: '100%'
        }}
        onMouseOver={(e) => {
          if (!isActive && !isDisabled) {
            e.currentTarget.style.backgroundColor = '#f1f5f9';
            e.currentTarget.style.borderColor = '#94a3b8';
          }
        }}
        onMouseOut={(e) => {
          if (!isActive && !isDisabled) {
            e.currentTarget.style.backgroundColor = '#ffffff';
            e.currentTarget.style.borderColor = '#cbd5e1';
          }
        }}
      >
        <span>{icon}</span>
        {!isCollapsed && <span>{label}</span>}
      </button>
    );
  };

  return (
    <div style={{
      width: isCollapsed ? '60px' : '280px',
      background: '#f8fafc',
      borderRadius: '12px',
      padding: isCollapsed ? '12px 8px' : '20px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
      display: 'flex',
      flexDirection: 'column',
      gap: isCollapsed ? '12px' : '25px',
      border: '1px solid #e2e8f0',
      overflowY: 'auto',
      transition: 'all 0.3s ease',
      position: 'relative'
    }}>
      
      {/* Collapse/Expand Button */}
      <div style={{
        position: 'absolute',
        top: '12px',
        right: isCollapsed ? '50%' : '12px',
        transform: isCollapsed ? 'translateX(50%)' : 'none',
        zIndex: 10
      }}>
        <button
          onClick={handleToggle}
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            color: '#6b7280',
            cursor: 'pointer',
            padding: '6px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = '#f8fafc';
            e.currentTarget.style.borderColor = '#cbd5e1';
            e.currentTarget.style.color = '#475569';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = '#ffffff';
            e.currentTarget.style.borderColor = '#e2e8f0';
            e.currentTarget.style.color = '#6b7280';
          }}
          title={isCollapsed ? 'Araç çubuğunu genişlet' : 'Araç çubuğunu daralt'}
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>
      
      {/* Content with top padding to avoid overlap with collapse button */}
      <div style={{ 
        paddingTop: isCollapsed ? '20px' : '40px',
        display: 'flex', 
        flexDirection: 'column', 
        gap: isCollapsed ? '12px' : '25px' 
      }}>
        
        {/* Drawing Tools Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {!isCollapsed && (
            <h2 style={{
              fontSize: '1.05rem',
              fontWeight: 600,
              color: '#475569',
              paddingBottom: '8px',
              borderBottom: '1px solid #e2e8f0',
              margin: 0
            }}>
              📍 Çizim Araçları
            </h2>
          )}
          
          {getToolButton('draw-point', '📍', 'Nokta Çiz', '#3b82f6')}
          {getToolButton('draw-line', '📏', 'Çizgi Çiz', '#ef4444')}
          {getToolButton('draw-polygon', '⬜', 'Poligon Çiz', '#22c55e')}
        </div>

        {/* Analysis Tools Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {!isCollapsed && (
            <h2 style={{
              fontSize: '1.05rem',
              fontWeight: 600,
              color: '#475569',
              paddingBottom: '8px',
              borderBottom: '1px solid #e2e8f0',
              margin: 0
            }}>
              🔍 Analiz Araçları
            </h2>
          )}
          
          {getToolButton('intersect', '⚡', 'Kesişim Kontrolü', '#8b5cf6')}
        </div>

        {/* Geometry Management Tools Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {!isCollapsed && (
            <h2 style={{
              fontSize: '1.05rem',
              fontWeight: 600,
              color: '#475569',
              paddingBottom: '8px',
              borderBottom: '1px solid #e2e8f0',
              margin: 0
            }}>
              ⚙️ Geometri Yönetimi
            </h2>
          )}
          
          {getToolButton('info', '📋', 'Bilgi Modu', '#0ea5e9')}
          {getToolButton('edit', '✏️', 'Düzenleme Modu', '#10b981')}
          {getToolButton('delete', '🗑️', 'Silme Modu', '#dc2626')}
        </div>

        {/* Active Tool Info */}
        {activeTool !== 'none' && !isCollapsed && (
          <div style={{
            padding: '12px',
            backgroundColor: '#fef3c7',
            border: '1px solid #fbbf24',
            borderRadius: '8px',
            fontSize: '0.85rem',
            color: '#92400e'
          }}>
            <strong>Aktif Araç:</strong> {
              activeTool === 'draw-point' ? 'Nokta Çizimi' :
              activeTool === 'draw-line' ? 'Çizgi Çizimi' :
              activeTool === 'draw-polygon' ? 'Poligon Çizimi' :
              activeTool === 'intersect' ? 'Kesişim Kontrolü' :
              activeTool === 'info' ? 'Bilgi Modu' :
              activeTool === 'edit' ? 'Düzenleme Modu' :
              activeTool === 'delete' ? 'Silme Modu' : ''
            }
            <br />
            <small>Devre dışı bırakmak için tekrar tıklayın</small>
          </div>
        )}
      </div>
    </div>
  );
};

export default Toolbar;
