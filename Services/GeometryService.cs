using Basarsoft_Staj.Interfaces;
using NetTopologySuite.IO;
using NetTopologySuite.Geometries;

namespace Basarsoft_Staj.Services
{
    public class GeometryService : IGeometryService
    {
        private static readonly WKTReader _wktReader = new WKTReader();
        private static readonly WKTWriter _wktWriter = new WKTWriter();

        private readonly ILogger<GeometryService> _logger;

        public GeometryService(ILogger<GeometryService> logger)
        {
            _logger = logger;
        }

        public bool IsValidWKT(string wkt)
        {
            if (string.IsNullOrWhiteSpace(wkt))
                return false;
            try
            {
                var geometry = _wktReader.Read(wkt);
                return geometry != null && geometry.IsValid;
            }
            catch (Exception ex)
            {
                _logger?.LogWarning(ex, "Geçersiz WKT: {WKT}", wkt);
                return false;
            }
        }

        public string NormalizeWKT(string wkt)
        {
            if (string.IsNullOrWhiteSpace(wkt))
                return wkt;
            try
            {
                var geometry = _wktReader.Read(wkt);
                return _wktWriter.Write(geometry);
            }
            catch (Exception ex)
            {
                _logger?.LogWarning(ex, "NormalizeWKT hatası: {WKT}", wkt);
                return wkt;
            }
        }
    }
}