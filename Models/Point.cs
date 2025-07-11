using System.ComponentModel.DataAnnotations;

namespace Basarsoft_Staj.Models
{
    public class Point : BaseEntity
    {
        [Required(ErrorMessage = "Nokta adı boş olamaz")]
        [StringLength(100, ErrorMessage = "Nokta adı 100 karakterden uzun olamaz")]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "WKT bilgisi boş olamaz")]
        public string WKT { get; set; } = string.Empty;

        // Geometry alanı, NetTopologySuite ile uyumlu
        public NetTopologySuite.Geometries.Geometry? Geometry { get; set; }
    }
}