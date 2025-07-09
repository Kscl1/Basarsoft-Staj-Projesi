using NetTopologySuite.Geometries;
namespace Basarsoft_Staj.Interfaces
{
    public interface IGeometryService
    {
        /// <summary>
        /// WKT string'inin geçerli bir geometri olup olmadığını kontrol eder
        /// </summary>
        /// <param name="wkt">Well-Known Text string'i</param>
        /// <returns>WKT geçerli ise true, değilse false döner</returns>
        bool IsValidWKT(string wkt);
        
        /// <summary>
        /// WKT string'ini standart formata dönüştürür
        /// </summary>
        /// <param name="wkt">Normalize edilecek WKT string'i</param>
        /// <returns>Normalize edilmiş WKT string'i veya hata durumunda orijinal string</returns>
        string NormalizeWKT(string wkt);
        
        /// <summary>
        /// WKT string'ini NetTopologySuite Geometry nesnesine çevirir
        /// </summary>
        /// <param name="wkt">Well-Known Text string'i</param>
        /// <returns>Geometry nesnesi veya hata durumunda null</returns>
        Geometry? ParseWKT(string wkt);
        
        /// <summary>
        /// WKT'den geometrinin alanını hesaplar (polygon'lar için)
        /// </summary>
        /// <param name="wkt">Well-Known Text string'i</param>
        /// <returns>Alan değeri veya hesaplama hatası durumunda null</returns>
        double? GetArea(string wkt);
        
        /// <summary>
        /// WKT'den geometrinin uzunluğunu hesaplar (line'lar için)
        /// </summary>
        /// <param name="wkt">Well-Known Text string'i</param>
        /// <returns>Uzunluk değeri veya hesaplama hatası durumunda null</returns>
        double? GetLength(string wkt);
    }
}   