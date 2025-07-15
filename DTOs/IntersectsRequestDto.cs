using System.ComponentModel.DataAnnotations;

namespace Basarsoft_Staj.DTOs
{
    public class IntersectsRequestDto
    {
        [Required(ErrorMessage = "İlk WKT boş olamaz.")]
        public string Geometry1WKT { get; set; } = string.Empty;

        [Required(ErrorMessage = "İkinci WKT boş olamaz.")]
        public string Geometry2WKT { get; set; } = string.Empty;
    }
}