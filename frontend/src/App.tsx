import { useEffect } from 'react';
import './App.css';
import MapComponent from './MapComponent';
import { fetchPoints, fetchLines, fetchPolygons } from './apiService';

function App() {
  useEffect(() => {
    const getSpatialData = async () => {
      const points = await fetchPoints();
      console.log('Noktalar:', points);

      const lines = await fetchLines();
      console.log('Çizgiler:', lines);

      const polygons = await fetchPolygons();
      console.log('Poligonlar:', polygons);
    };

    getSpatialData();
  }, []);

  return (
    <div className="App">
      <h1>Basarsoft Staj Projesi - Harita</h1>
      <MapComponent center={[0, 0]} zoom={2} />
    </div>
  );
}

export default App;
