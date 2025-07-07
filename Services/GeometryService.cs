using Basarsoft_Staj.Interfaces;
using NetTopologySuite.IO;
using NetTopologySuite.Geometries;

namespace Basarsoft_Staj.Services
{
    public class GeometryService : IGeometryService
    {
        private readonly WKTReader _wktReader;
        
        public GeometryService()
        {
            _wktReader = new WKTReader();
        }
        
        public bool IsValidWKT(string wkt)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(wkt))
                    return false;
                    
                var geometry = _wktReader.Read(wkt);
                return geometry != null && geometry.IsValid;
            }
            catch
            {
                return false;
            }
        }
        
        public string NormalizeWKT(string wkt)
        {
            try
            {
                var geometry = _wktReader.Read(wkt);
                var writer = new WKTWriter();
                return writer.Write(geometry);
            }
            catch
            {
                return wkt; 
            }
        }
    }
}