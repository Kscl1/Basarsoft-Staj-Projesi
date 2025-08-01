import React, { useCallback, useEffect, useRef } from 'react';
import type { Type as GeometryType } from 'ol/geom/Geometry';
import type { GeometryModalProps } from '../types';

const GeometryModal: React.FC<GeometryModalProps> = ({
  isOpen,
  geometryType,
  name,
  description,
  isNameError,
  onNameChange,
  onDescriptionChange,
  onClose,
  onSave,
}) => {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Focus name input when modal opens
  useEffect(() => {
    if (isOpen && nameInputRef.current) {
      // Small delay to ensure modal is fully rendered
      const timeoutId = setTimeout(() => {
        nameInputRef.current?.focus();
      }, 100);
      
      return () => clearTimeout(timeoutId);
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Handle form submission with Enter key
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && event.ctrlKey) {
      event.preventDefault();
      onSave();
    }
  }, [onSave]);

  // Handle overlay click
  const handleOverlayClick = useCallback((event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }, [onClose]);

  // Prevent content click from bubbling
  const handleContentClick = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
  }, []);

  // Input change handlers with validation
  const handleNameChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    onNameChange(value);
  }, [onNameChange]);

  const handleDescriptionChange = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = event.target.value;
    onDescriptionChange(value);
  }, [onDescriptionChange]);

  if (!isOpen || !geometryType) {
    return null;
  }

  const getTypeText = (type: GeometryType) => {
    switch (type) {
      case 'Point': return 'Nokta';
      case 'LineString': return 'Çizgi';
      case 'Polygon': return 'Poligon';
      default: return 'Geometri';
    }
  };

  const getTypeIcon = (type: GeometryType) => {
    switch (type) {
      case 'Point': return '📍';
      case 'LineString': return '📏';
      case 'Polygon': return '⬜';
      default: return '🔍';
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.5)', // Consistent backdrop
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
        overflow: 'hidden' // Clean backdrop without blur
      }}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        ref={modalRef}
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
          width: '90vw',
          maxWidth: '600px',
          overflow: 'hidden',
          animation: 'modalOpen 0.3s ease-out forwards',
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif"
        }}
        onClick={handleContentClick}
        onKeyDown={handleKeyDown}
      >
        <style>
          {`
            @keyframes modalOpen {
              from {
                opacity: 0;
                transform: scale(0.9);
              }
              to {
                opacity: 1;
                transform: scale(1);
              }
            }
          `}
        </style>
        
        <div
          style={{
            background: '#3b82f6',
            color: 'white',
            padding: '16px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            borderTopLeftRadius: '8px',
            borderTopRightRadius: '8px',
          }}
        >
          <div
            style={{
              width: '24px',
              height: '24px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
            }}
          >
            {getTypeIcon(geometryType)}
          </div>
          <h2 id="modal-title" style={{ 
            fontSize: '1.1rem', 
            fontWeight: 600,
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            Yeni {getTypeText(geometryType)} Ekle
          </h2>
        </div>
        
        <div style={{ padding: '24px' }}>
          <form>
            <div style={{ marginBottom: '16px' }}>
              <label 
                htmlFor="geometry-name" 
                style={{ 
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  color: '#334155',
                  marginBottom: '6px',
                  display: 'block'
                }}
              >
                İsim <span style={{ color: '#ff4d4d' }}>*</span>
              </label>
              <input
                ref={nameInputRef}
                type="text"
                id="geometry-name"
                placeholder="Geometri için bir isim girin"
                value={name}
                onChange={handleNameChange}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: `1px solid ${isNameError ? '#ff4d4d' : '#cbd5e1'}`,
                  borderRadius: '6px',
                  fontSize: '0.9rem',
                  outline: 'none',
                  transition: 'all 0.2s ease',
                  boxSizing: 'border-box',
                  backgroundColor: '#f8fafc',
                  color: '#1f2937'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#3b82f6';
                  e.target.style.boxShadow = '0 0 0 2px rgba(59, 130, 246, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = isNameError ? '#ff4d4d' : '#cbd5e1';
                  e.target.style.boxShadow = 'none';
                }}
              />
              {isNameError && (
                <div style={{ 
                  color: '#ff4d4d', 
                  fontSize: '0.85rem', 
                  marginTop: '6px' 
                }}>
                  Lütfen bir isim girin.
                </div>
              )}
            </div>
            
            <div style={{ marginBottom: '16px' }}>
              <label 
                htmlFor="geometry-description" 
                style={{ 
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  color: '#334155',
                  marginBottom: '6px',
                  display: 'block'
                }}
              >
                Açıklama
              </label>
              <textarea
                id="geometry-description"
                placeholder="Bu geometri hakkında ek bilgiler..."
                value={description}
                onChange={handleDescriptionChange}
                style={{
                  width: '100%',
                  minHeight: '100px',
                  padding: '12px 16px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  fontSize: '0.9rem',
                  resize: 'vertical',
                  outline: 'none',
                  transition: 'all 0.2s ease',
                  boxSizing: 'border-box',
                  backgroundColor: '#f8fafc',
                  color: '#1f2937'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#3b82f6';
                  e.target.style.boxShadow = '0 0 0 2px rgba(59, 130, 246, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#cbd5e1';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px'
            }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: '12px 16px',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  borderRadius: '8px',
                  backgroundColor: '#ffffff',
                  color: '#475569',
                  border: '1px solid #cbd5e1'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f5f9';
                  e.currentTarget.style.borderColor = '#94a3b8';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#ffffff';
                  e.currentTarget.style.borderColor = '#cbd5e1';
                }}
              >
                İptal
              </button>
              <button
                type="submit"
                onClick={onSave}
                style={{
                  padding: '12px 16px',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  borderRadius: '8px',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: '1px solid #3b82f6'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#2563eb';
                  e.currentTarget.style.borderColor = '#1d4ed8';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#3b82f6';
                  e.currentTarget.style.borderColor = '#3b82f6';
                }}
              >
                Ekle
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default GeometryModal;
