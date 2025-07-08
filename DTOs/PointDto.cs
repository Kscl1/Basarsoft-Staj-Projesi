using System.ComponentModel.DataAnnotations;

namespace Basarsoft_Staj.DTOs
{
    public class PointDto
    {
        public string Name { get; set; } = string.Empty;
        public string WKT { get; set; } = string.Empty; // "POINT(39.9334 32.8597)"
    }
}