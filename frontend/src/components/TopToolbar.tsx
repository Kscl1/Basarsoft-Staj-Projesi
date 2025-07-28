import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import type { TopToolbarProps } from '../types/components';

const TopToolbar: React.FC<TopToolbarProps> = ({
  isCollapsed: externalCollapsed,
  onToggleCollapse,
  geometryFilters,
  onFiltersChange,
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

  // Filter handling functions
  const handleAllFilter = () => {
    const newShowAll = !geometryFilters.showAll;
    onFiltersChange({
      showAll: newShowAll,
      showPoint: newShowAll,
      showLineString: newShowAll,
      showPolygon: newShowAll
    });
  };

  const handleSpecificFilter = (filterType: 'showPoint' | 'showLineString' | 'showPolygon') => {
    const newFilters = {
      ...geometryFilters,
      [filterType]: !geometryFilters[filterType],
      showAll: false
    };
    
    // If all individual filters are selected, set showAll to true
    if (newFilters.showPoint && newFilters.showLineString && newFilters.showPolygon) {
      newFilters.showAll = true;
    }
    
    onFiltersChange(newFilters);
  };

  const getToolbarButton = (
    icon: React.ReactNode,
    label: string,
    onClick?: () => void,
    isActive?: boolean,
    disabled?: boolean,
    variant?: 'default' | 'compact' | 'filter' | 'filter-item' | 'filter-main' | 'action'
  ) => {
    const isFilterMain = variant === 'filter-main';
    const isFilterItem = variant === 'filter-item';
    const isAction = variant === 'action';
    
    let buttonStyle = {};
    
    if (isFilterMain) {
      buttonStyle = {
        padding: '7px 12px',
        backgroundColor: isActive ? '#dbeafe' : '#f8fafc',
        color: isActive ? '#1d4ed8' : '#334155',
        border: `1px solid ${isActive ? '#93c5fd' : '#cbd5e1'}`,
        borderRadius: '4px',
        fontSize: '0.8rem',
        fontWeight: '500'
      };
    } else if (isFilterItem || isAction) {
      buttonStyle = {
        padding: '7px 12px',
        backgroundColor: isActive ? '#dbeafe' : '#f8fafc',
        color: isActive ? '#1d4ed8' : '#334155',
        border: `1px solid ${isActive ? '#93c5fd' : '#cbd5e1'}`,
        borderRadius: '4px',
        fontSize: '0.8rem',
        fontWeight: '500'
      };
    } else {
      buttonStyle = {
        padding: '7px 12px',
        backgroundColor: '#f8fafc',
        color: '#334155',
        border: '1px solid #cbd5e1',
        borderRadius: '4px',
        fontSize: '0.8rem',
        fontWeight: '500'
      };
    }
    
    return (
      <button
        onClick={onClick}
        disabled={disabled}
        title={label}
        style={{
          ...buttonStyle,
          cursor: disabled ? 'not-allowed' : 'pointer',
          transition: 'all 0.15s ease',
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          opacity: disabled ? 0.5 : 1,
          flexShrink: 0,
          whiteSpace: 'nowrap'
        }}
        onMouseOver={(e) => {
          if (!disabled) {
            e.currentTarget.style.backgroundColor = '#f1f5f9';
            e.currentTarget.style.borderColor = '#94a3b8';
          }
        }}
        onMouseOut={(e) => {
          if (!disabled) {
            if (isActive && (isFilterMain || isFilterItem)) {
              e.currentTarget.style.backgroundColor = '#dbeafe';
              e.currentTarget.style.borderColor = '#93c5fd';
            } else {
              e.currentTarget.style.backgroundColor = '#f8fafc';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }
          }
        }}
      >
        {icon}
        <span>{label}</span>
      </button>
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: '12px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1000,
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '6px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
        overflow: 'hidden',
        transition: 'all 0.3s ease',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}
    >
      {!isCollapsed ? (
        <div
          style={{
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            whiteSpace: 'nowrap'
          }}
        >
          {/* Filter Group */}
          <div style={{ display: 'flex', gap: '4px' }}>
            {getToolbarButton(
              <span style={{ fontSize: '14px' }}>🌐</span>,
              'Tümü',
              handleAllFilter,
              geometryFilters.showAll,
              false,
              'filter-main'
            )}
            {getToolbarButton(
              <span style={{ fontSize: '14px' }}>📍</span>,
              'Nokta',
              () => handleSpecificFilter('showPoint'),
              geometryFilters.showPoint,
              false,
              'filter-item'
            )}
            {getToolbarButton(
              <span style={{ fontSize: '14px' }}>📏</span>,
              'Çizgi',
              () => handleSpecificFilter('showLineString'),
              geometryFilters.showLineString,
              false,
              'filter-item'
            )}
            {getToolbarButton(
              <span style={{ fontSize: '14px' }}>⬜</span>,
              'Poligon',
              () => handleSpecificFilter('showPolygon'),
              geometryFilters.showPolygon,
              false,
              'filter-item'
            )}
          </div>

          {/* Separator */}
          <div
            style={{
              width: '1px',
              height: '20px',
              backgroundColor: '#cbd5e1',
              margin: '0 4px'
            }}
          />

          {/* List Toggle */}
          <div style={{ display: 'flex', gap: '4px' }}>
            {getToolbarButton(
              <span style={{ fontSize: '14px' }}>📋</span>,
              'Listeyi Aç',
              () => console.log('Toggle list panel'),
              false,
              false,
              'action'
            )}
          </div>

          {/* Collapse Button */}
          <button
            onClick={handleToggle}
            style={{
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '4px',
              borderRadius: '3px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease',
              marginLeft: '4px'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
              e.currentTarget.style.color = '#475569';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#94a3b8';
            }}
            title="Daralt"
          >
            <ChevronUp size={12} />
          </button>
        </div>
      ) : (
        /* Collapsed State */
        <div
          style={{
            padding: '6px 8px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>🌐📍📏⬜</span>
          <div
            style={{
              width: '1px',
              height: '16px',
              backgroundColor: '#e2e8f0'
            }}
          />
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>📋</span>
          
          <button
            onClick={handleToggle}
            style={{
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '2px',
              borderRadius: '3px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease',
              marginLeft: '2px'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
              e.currentTarget.style.color = '#475569';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#94a3b8';
            }}
            title="Genişlet"
          >
            <ChevronDown size={12} />
          </button>
        </div>
      )}
    </div>
  );
};

export default TopToolbar;
