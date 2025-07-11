using System.ComponentModel.DataAnnotations;

namespace Basarsoft_Staj.Models
{
    public class Polygon : BaseEntity
    {
        [Required(ErrorMessage = "Polygon adı boş olamaz")]
        [StringLength(100, ErrorMessage = "Polygon adı 100 karakterden uzun olamaz")]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "WKT bilgisi boş olamaz")]
        public string WKT { get; set; } = string.Empty; // "POLYGON((30 10, 40 40, 20 40, 10 20, 30 10))"

        // Geometry alanı, NetTopologySuite ile uyumlu
        public NetTopologySuite.Geometries.Geometry? Geometry { get; set; }
    }
}
