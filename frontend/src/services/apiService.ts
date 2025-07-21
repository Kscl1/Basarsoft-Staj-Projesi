import axios from 'axios';

const API_BASE_URL = 'http://localhost:5262/api'; // Backend API'sinin adresi

// Veri çekme fonksiyonları
export const fetchPoints = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/Point`);
    return response.data.data;
  } catch (error) {
    console.error("Noktalar çekilirken hata oluştu:", error);
    return [];
  }
};

export const fetchLines = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/Line`);
    return response.data.data;
  } catch (error) {
    console.error("Çizgiler çekilirken hata oluştu:", error);
    return [];
  }
};

export const fetchPolygons = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/Polygon`);
    return response.data.data;
  } catch (error) {
    console.error("Poligonlar çekilirken hata oluştu:", error);
    return [];
  }
};

// Veri ekleme fonksiyonları
export const addPoint = async (pointData: { name: string, wkt: string, description?: string }) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/Point`, pointData);
    return response.data.data;
  } catch (error) {
    console.error("Nokta eklenirken hata oluştu:", error);
    throw error;
  }
};

export const addLine = async (lineData: { name: string, wkt: string, description?: string }) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/Line`, lineData);
    return response.data.data;
  } catch (error) {
    console.error("Çizgi eklenirken hata oluştu:", error);
    throw error;
  }
};

export const addPolygon = async (polygonData: { name: string, wkt: string, description?: string }) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/Polygon`, polygonData);
    return response.data.data;
  } catch (error) {
    console.error("Poligon eklenirken hata oluştu:", error);
    throw error;
  }
};

// Veri güncelleme fonksiyonları
export const updatePoint = async (id: number, pointData: { name: string, wkt: string, description?: string }) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/Point/${id}`, pointData);
    return response.data.data;
  } catch (error) {
    console.error("Nokta güncellenirken hata oluştu:", error);
    throw error;
  }
};

export const updateLine = async (id: number, lineData: { name: string, wkt: string, description?: string }) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/Line/${id}`, lineData);
    return response.data.data;
  } catch (error) {
    console.error("Çizgi güncellenirken hata oluştu:", error);
    throw error;
  }
};

export const updatePolygon = async (id: number, polygonData: { name: string, wkt: string, description?: string }) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/Polygon/${id}`, polygonData);
    return response.data.data;
  } catch (error) {
    console.error("Poligon güncellenirken hata oluştu:", error);
    throw error;
  }
};

// Mekansal sorgu fonksiyonları
export const intersectsGeometry = async (geometry1WKT: string, geometry2WKT: string) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/Geometry/Intersects`, {
      geometry1WKT,
      geometry2WKT,
    });
    return response.data.data; // true/false değeri dönecek
  } catch (error) {
    console.error("Kesişim kontrolü yapılırken hata oluştu:", error);
    throw error;
  }
};