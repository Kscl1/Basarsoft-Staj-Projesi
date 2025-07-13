using Basarsoft_Staj.Interfaces;
using Basarsoft_Staj.Utilities;
using NetTopologySuite.IO;
using NetTopologySuite.Geometries;

namespace Basarsoft_Staj.Services
{
    public class GeometryService : IGeometryService
    {
        private readonly WKTReader _wktReader;
        private readonly WKTWriter _wktWriter;
        private readonly ILogger<GeometryService> _logger;

        public GeometryService(ILogger<GeometryService> logger)
        {
            _logger = logger;
            _wktReader = new WKTReader();
            _wktWriter = new WKTWriter();
        }

        public bool IsValidWKT(string wkt)
        {
            return WktValidationHelper.ExecuteWktOperation(
                wkt,
                "doğrulaması",
                (w) =>
                {
                    var geometry = _wktReader.Read(w);
                    var isValid = geometry != null && geometry.IsValid;
                    
                    if (!isValid)
                    {
                        _logger?.LogWarning("WKT doğrulaması başarısız oldu: Geometri geçersiz - {WKT}", w);
                    }
                    
                    return isValid;
                },
                false,
                _logger
            );
        }

        public string NormalizeWKT(string wkt)
        {
            if (!WktValidationHelper.ValidateWktInput(wkt, "normalizasyonu", _logger))
                return wkt;
            

            return WktValidationHelper.ExecuteWktOperation(
                wkt,
                "normalizasyonu",
                (w) =>
                {
                    var geometry = _wktReader.Read(w);
                    if (geometry == null)
                    {
                        _logger?.LogWarning("WKT normalizasyonu başarısız oldu: Geometri ayrıştırılamadı - {WKT}", w);
                        return w;
                    }

                    var normalizedWkt = _wktWriter.Write(geometry);
                    _logger?.LogDebug("WKT normalizasyonu: {OriginalWKT} -> {NormalizedWKT}", w, normalizedWkt);
                    
                    return normalizedWkt;
                },
                wkt, // Hata durumunda orijinal WKT'yi döndür
                _logger
            );
        }

       
        public Geometry? ParseWKT(string wkt)
        {
            return WktValidationHelper.ExecuteWktOperation(
                wkt,
                "ayrıştırma",
                (w) =>
                {
                    if (!IsValidWKT(w))
                    {
                        _logger?.LogWarning("WKT ayrıştırma başarısız oldu: Geometri geçersiz - {WKT}", w);
                        return null;
                    }
                    return _wktReader.Read(w);
                },
                (Geometry?)null,
                _logger
            );
        }

        public double? GetArea(string wkt)
        {
            if (!WktValidationHelper.ValidateWktInput(wkt, "alan hesaplama", _logger))
                return null;
            

            if (!WktValidationHelper.IsGeometryType(wkt, "POLYGON", "MULTIPOLYGON"))
            {
                _logger?.LogWarning("WKT alan hesaplama başarısız oldu: Geometri bir polygon değil - {WKT}", wkt);
                return null;
            }

            return WktValidationHelper.ExecuteWktOperation(
                wkt,
                "alan hesaplama",
                (w) => ParseWKT(w)?.Area,
                (double?)null,
                _logger
            );
        }

        public double? GetLength(string wkt)
        {
            if (!WktValidationHelper.ValidateWktInput(wkt, "uzunluk hesaplama", _logger))
            {
                return null;
            }

            if (!WktValidationHelper.IsGeometryType(wkt, "LINESTRING", "MULTILINESTRING"))
            {
                _logger?.LogWarning("WKT uzunluk hesaplama başarısız oldu: Geometri bir çizgi değil - {WKT}", wkt);
                return null;
            }

            return WktValidationHelper.ExecuteWktOperation(
                wkt,
                "uzunluk hesaplama",
                (w) => ParseWKT(w)?.Length,
                (double?)null,
                _logger
            );
        }
    }
}