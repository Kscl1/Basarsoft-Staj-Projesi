import React, { ReactNode } from 'react';

interface AppLayoutProps {
  toolbar: ReactNode;
  mapView: ReactNode;
  infoPanel?: ReactNode; // Opsiyonel
  modal?: ReactNode; // Opsiyonel
  children?: ReactNode;
  rightSidebar?: ReactNode; // New prop for right sidebar
  rightSidebarWidth?: number; // Width of the right sidebar when open
}

const AppLayout: React.FC<AppLayoutProps> = ({
  toolbar,
  mapView,
  infoPanel,
  modal,
  rightSidebar,
  rightSidebarWidth = 0,
}) => {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100vh', // Full viewport height
      fontFamily: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif",
      backgroundColor: '#f0f2f5'
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(90deg, #4f46e5, #7c3aed)',
        color: 'white',
        padding: '15px 25px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)'
      }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
          🌍 Başarsoft Staj Projesi
        </h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              padding: '6px 14px',
              borderRadius: '6px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              backdropFilter: 'blur(4px)'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'}
          >
            ⚙️ Ayarlar
          </button>
          <button 
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              padding: '6px 14px',
              borderRadius: '6px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              backdropFilter: 'blur(4px)'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'}
          >
            👤 Profil
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{
        display: 'flex',
        flex: 1,
        padding: '20px',
        gap: '20px',
        overflow: 'hidden'
      }}>
        {/* Injected Toolbar */}
        {toolbar}

        {/* Map Area Container */}
        <div style={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '20px',
          marginRight: rightSidebarWidth > 0 ? `${rightSidebarWidth}px` : '0px',
          transition: 'margin-right 0.3s ease'
        }}>
          {/* Map Wrapper - Relative positioning for absolute children (InfoPanel) */}
          <div style={{
            position: 'relative', // *** Important for absolute positioning of InfoPanel ***
            flex: 1,
            background: '#e2e8f0',
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
          }}>
            {/* Injected MapView */}
            {mapView}
            
            {/* Injected InfoPanel - Positioned absolutely inside the map wrapper */}
            {infoPanel}
          </div>
        </div>

        {/* Right Sidebar */}
        {rightSidebar && (
          <div style={{
            position: 'fixed',
            top: '100px', // Account for header height + margin
            right: '20px', // Right margin
            width: `${rightSidebarWidth - 40}px`, // Account for left and right margins
            height: 'calc(100vh - 120px)', // Account for header + top/bottom margins
            zIndex: 1000,
            transition: 'transform 0.3s ease',
            transform: rightSidebarWidth > 0 ? 'translateX(0)' : 'translateX(100%)'
          }}>
            {rightSidebar}
          </div>
        )}
      </div>

      {/* Injected Modal - Rendered at the root level of the layout */}
      {modal}


    </div>
  );
};

export default AppLayout;