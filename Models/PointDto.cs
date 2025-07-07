using System.ComponentModel.DataAnnotations;

namespace Basarsoft_Staj.Models
{
    public class PointDto
    {
        [Required(ErrorMessage = "Nokta adı boş olamaz")]
        public string Name { get; set; } = string.Empty;
        
        [Required(ErrorMessage = "WKT bilgisi boş olamaz")]
        public string WKT { get; set; } = string.Empty; // "POINT(39.9334 32.8597)"
    }
}