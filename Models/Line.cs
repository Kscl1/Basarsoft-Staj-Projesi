using System.ComponentModel.DataAnnotations;

namespace Basarsoft_Staj.Models
{
    public class Line : BaseEntity
    {
        [Required(ErrorMessage = "Çizgi adı boş olamaz")]
        [StringLength(100, ErrorMessage = "Çizgi adı 100 karakterden uzun olamaz")]

        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "WKT bilgisi boş olamaz")]
        public string WKT { get; set; } = string.Empty; // "LINESTRING(30 10, 10 30, 40 40)"

        // Geometry alanı, NetTopologySuite ile uyumlu
        public NetTopologySuite.Geometries.Geometry? Geometry { get; set; }
    }
}
