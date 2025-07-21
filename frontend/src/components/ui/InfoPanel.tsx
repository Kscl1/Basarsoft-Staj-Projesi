import React from 'react';

interface InfoPanelProps {
  isIntersectMode: boolean;
  selectedFeaturesCount: number;
  intersectResult: string | null;
}

const InfoPanel: React.FC<InfoPanelProps> = ({
  isIntersectMode,
  selectedFeaturesCount,
  intersectResult,
}) => {
  // Her iki panel de gösterilmeyecekse, null döndür
  if (!isIntersectMode && !intersectResult) {
    return null;
  }

  return (
    <div style={{
      position: 'absolute',
      top: 16,
      left: 16,
      zIndex: 10, // Haritanın üzerinde olacak
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      // pointerEvents: 'none', // Genellikle gerekmez, tıklanabilir olsun
    }}>
      {/* Kesişim Modu Paneli */}
      {isIntersectMode && (
        <div style={{
          padding: '12px',
          borderRadius: '8px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          fontSize: '0.85rem',
          lineHeight: 1.4,
          border: '1px solid #bfdbfe',
          background: 'rgba(219, 234, 254, 0.85)', // Hafif opak
          color: '#1e40af',
          maxWidth: '300px', // Genişliği sınırlayabilirsiniz
        }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            🎯 Kesişim Modu
          </h3>
          <p>Kesişimini kontrol etmek istediğiniz iki geometriyi sırayla seçin.</p>
          <p style={{ marginTop: '6px', fontSize: '0.8rem' }}>
            <strong>Seçilen:</strong> {selectedFeaturesCount}/2
            {selectedFeaturesCount > 0 && (
              <span style={{ display: 'block', marginTop: '4px' }}>• Sarı ile vurgulanan geometriler seçildi</span>
            )}
          </p>
        </div>
      )}

      {/* Sonuç Paneli */}
      {intersectResult && (
        <div style={{
          padding: '12px',
          borderRadius: '8px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          fontSize: '0.85rem',
          lineHeight: 1.4,
          border: `1px solid ${intersectResult.includes('✅') ? '#bbf7d0' : '#fecaca'}`,
          background: intersectResult.includes('✅')
            ? 'rgba(220, 252, 231, 0.85)'
            : 'rgba(254, 226, 226, 0.85)',
          color: intersectResult.includes('✅') ? '#166534' : '#991b1b',
          maxWidth: '300px',
        }}>
          <h3 style={{
            fontSize: '0.95rem',
            fontWeight: 600,
            marginBottom: '5px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            {intersectResult.includes('✅') ? '✅ İşlem Başarılı' : '❌ İşlem Başarısız'}
          </h3>
          <p>{intersectResult.replace('✅ ', '').replace('❌ ', '')}</p>
        </div>
      )}
    </div>
  );
};

export default InfoPanel;