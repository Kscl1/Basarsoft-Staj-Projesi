import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { GeometryData } from '../features/geometry/types';
import GeometryListItem from './GeometryListItem';
import GeometryDeleteModal from './GeometryDeleteModal';

interface GeometryListSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  geometries: GeometryData[];
  onDeleteGeometry: (id: number) => Promise<void>;
  onSelectGeometry?: (geometry: GeometryData) => void;
}

const SIDEBAR_WIDTH = 400;

const GeometryListSidebar: React.FC<GeometryListSidebarProps> = ({
  isOpen,
  onClose,
  geometries,
  onDeleteGeometry,
  onSelectGeometry
}) => {
  const [activeItemId, setActiveItemId] = useState<number | null>(null);
  const [deleteModalGeometry, setDeleteModalGeometry] = useState<GeometryData | null>(null);
  
  // Reset active item when panel closes
  useEffect(() => {
    if (!isOpen) {
      setActiveItemId(null);
    }
  }, [isOpen]);

  // Handlers
  const handleItemClick = (itemId: number) => {
    setActiveItemId(activeItemId === itemId ? null : itemId);
  };

  const handleDelete = (geometry: GeometryData) => {
    setDeleteModalGeometry(geometry);
  };

  const confirmDelete = async () => {
    if (deleteModalGeometry && deleteModalGeometry.id) {
      try {
        await onDeleteGeometry(deleteModalGeometry.id);
        setDeleteModalGeometry(null);
        setActiveItemId(null); // Reset active item after deletion
      } catch (error) {
        console.error('Delete failed:', error);
      }
    }
  };

  const handleSelect = (geometry: GeometryData) => {
    if (onSelectGeometry) {
      onSelectGeometry(geometry);
    }
  };

  return (
    <>
      {/* Custom scrollbar styles */}
      <style>{`
        .geometry-list-scroll::-webkit-scrollbar {
          width: 4px; /* Thinner scrollbar */
        }
        .geometry-list-scroll::-webkit-scrollbar-track {
          background: transparent; /* Transparent track for cleaner look */
          border-radius: 2px;
        }
        .geometry-list-scroll::-webkit-scrollbar-thumb {
          background: #cbd5e1; /* Match toolbar scrollbar color */
          border-radius: 2px;
          transition: background 0.2s ease;
        }
        .geometry-list-scroll::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
        .geometry-item-enter {
          opacity: 0;
          transform: translateY(10px);
          transition: all 0.2s ease;
        }
        .geometry-item-enter-active {
          opacity: 1;
          transform: translateY(0);
        }
        .geometry-list-scroll {
          contain: layout style paint;
        }
      `}</style>
      
      <div
        style={{
          width: '100%',
          height: '100%', // Use full height of the container (not 100vh)
          background: '#f8fafc', // Match toolbar background
          borderRadius: '12px', // Match toolbar rounded corners
          border: '1px solid #e2e8f0', // Match toolbar border
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)', // Match toolbar shadow
          display: 'flex',
          flexDirection: 'column',
          fontFamily: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 20px 16px', // Match toolbar padding
            borderBottom: '1px solid #e2e8f0', // Match toolbar section borders
            backgroundColor: 'transparent', // Remove background for cleaner look
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h2
            style={{
              fontSize: '1.05rem', // Match toolbar section header size
              fontWeight: '600',
              color: '#475569', // Match toolbar text color
              margin: 0,
            }}
          >
            📍 Geometri Listesi ({geometries.length})
          </h2>
          <button
            onClick={onClose}
            style={{
              background: '#ffffff', // White background for button
              border: '1px solid #e2e8f0', // Match toolbar button border
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '6px', // Match toolbar button radius
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#6b7280',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)', // Subtle shadow like toolbar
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
          >
            <X size={14} />
          </button>
        </div>

        {/* Content Area - Flexbox container for proper height calculation */}
        <div style={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column',
          minHeight: 0, // Important: allows flex child to shrink below content size
          overflow: 'hidden' // Prevent parent container overflow
        }}>
          {geometries.length === 0 ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                color: '#64748b', // Match toolbar text color
                padding: '40px 20px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📍</div>
              <h3 style={{ 
                fontSize: '1rem', // Slightly smaller for consistency
                fontWeight: '500', 
                margin: '0 0 8px 0',
                color: '#475569' // Match toolbar section header color
              }}>
                Henüz geometri yok
              </h3>
              <p style={{ 
                fontSize: '0.875rem', // Smaller text
                margin: 0,
                color: '#64748b' // Muted color
              }}>
                Haritaya geometri ekleyerek başlayın
              </p>
            </div>
          ) : (
            <>
              {/* Scrollable List Container - Properly constrained for vertical scrolling */}
              <div
                style={{
                  flex: 1,
                  minHeight: 0, // Critical: allows scrolling in flex layout
                  overflowY: 'auto',
                  overflowX: 'hidden',
                  padding: '12px 0', // Reduced padding for compact look
                  scrollBehavior: 'smooth',
                  // Enhanced scrollbar styling
                  scrollbarWidth: 'thin',
                  scrollbarColor: '#cbd5e1 transparent', // Match toolbar scrollbar
                  // Ensure proper height calculation
                  maxHeight: '100%',
                }}
                className="geometry-list-scroll"
              >
                <div style={{ padding: '0 20px' }}> {/* Match header padding */}
                  {geometries.map((geometry) => (
                    <GeometryListItem
                      key={`${geometry.geometryType}-${geometry.id}-${geometry.name}`}
                      geometry={geometry}
                      isActive={activeItemId === geometry.id}
                      onClick={() => geometry.id && handleItemClick(geometry.id)}
                      onDelete={() => handleDelete(geometry)}
                      onSelect={() => handleSelect(geometry)}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Delete Modal */}
      {deleteModalGeometry && (
        <GeometryDeleteModal
          isOpen={true}
          geometry={deleteModalGeometry}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteModalGeometry(null)}
        />
      )}
    </>
  );
};

export { SIDEBAR_WIDTH };
export default GeometryListSidebar;
