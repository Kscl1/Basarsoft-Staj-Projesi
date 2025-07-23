import React, { useCallback, useEffect, useRef } from 'react';
import type { Type as GeometryType } from 'ol/geom/Geometry';
import type { GeometryModalProps } from '../../types';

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
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(2px)',
      }}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        ref={modalRef}
        style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          width: '90%',
          maxWidth: '420px',
          maxHeight: '90vh',
          overflow: 'hidden',
          animation: 'modalOpen 0.3s ease-out forwards',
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
            padding: '20px 24px',
            background: 'linear-gradient(120deg, #4f46e5, #7c3aed)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <span>{getTypeIcon(geometryType)}</span>
          <h2 id="modal-title" style={{ fontSize: '1.25rem', fontWeight: 600 }}>
            Yeni {getTypeText(geometryType)} Ekle
          </h2>
        </div>
        <div style={{ padding: '24px' }}>
          <div style={{ marginBottom: '20px' }}>
            <label htmlFor="geometry-name" style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#334155', fontSize: '0.95rem' }}>
              İsim *
            </label>
            <input
              ref={nameInputRef}
              type="text"
              id="geometry-name"
              className="form-control"
              placeholder="Geometri için bir isim girin"
              value={name}
              onChange={handleNameChange}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: `1px solid ${isNameError ? '#e11d48' : '#cbd5e1'}`, // Hata varsa kırmızı border
                borderRadius: '8px',
                boxSizing: 'border-box',
                fontSize: '1rem',
                transition: 'border-color 0.2s, box-shadow 0.2s',
              }}
              onFocus={(e) => {
                e.target.style.outline = 'none';
                e.target.style.borderColor = '#818cf8';
                e.target.style.boxShadow = '0 0 0 3px rgba(129, 140, 248, 0.2)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = isNameError ? '#e11d48' : '#cbd5e1';
                e.target.style.boxShadow = 'none';
              }}
            />
            {isNameError && (
              <div style={{ color: '#e11d48', fontSize: '0.85rem', marginTop: '6px' }}>
                Lütfen bir isim girin.
              </div>
            )}
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label htmlFor="geometry-description" style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#334155', fontSize: '0.95rem' }}>
              Açıklama
            </label>
            <textarea
              id="geometry-description"
              className="form-control"
              placeholder="Bu geometri hakkında ek bilgiler..."
              value={description}
              onChange={handleDescriptionChange}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                boxSizing: 'border-box',
                fontSize: '1rem',
                transition: 'border-color 0.2s, box-shadow 0.2s',
                minHeight: '100px',
                resize: 'vertical',
              }}
              onFocus={(e) => {
                e.target.style.outline = 'none';
                e.target.style.borderColor = '#818cf8';
                e.target.style.boxShadow = '0 0 0 3px rgba(129, 140, 248, 0.2)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#cbd5e1';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
        </div>
        <div style={{ padding: '16px 24px 24px 24px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button
            className="btn btn-secondary"
            onClick={onClose}
            style={{
              padding: '10px 20px',
              backgroundColor: '#e2e8f0',
              color: '#475569',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontSize: '0.95rem',
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#cbd5e1'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#e2e8f0'}
          >
            İptal
          </button>
          <button
            className="btn btn-primary"
            onClick={onSave}
            style={{
              padding: '10px 20px',
              background: 'linear-gradient(to right, #4f46e5, #7c3aed)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontSize: '0.95rem',
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'linear-gradient(to right, #4338ca, #6d28d9)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'linear-gradient(to right, #4f46e5, #7c3aed)'}
          >
            Ekle
          </button>
        </div>
      </div>
    </div>
  );
};

export default GeometryModal;