using System.ComponentModel.DataAnnotations;

namespace Basarsoft_Staj.Models
{
    public class Point
    {
        public int Id { get; set; }
        
        [Required(ErrorMessage = "Nokta ad? bo? olamaz")]
        [StringLength(100, ErrorMessage = "Nokta ad? 100 karakterden uzun olamaz")]
        public string Name { get; set; } = string.Empty;
        
        [Range(-180, 180, ErrorMessage = "PointX -180 ile +180 aras?nda olmal?d?r (Boylam de?eri)")]
        public double PointX { get; set; }
        
        [Range(-90, 90, ErrorMessage = "PointY -90 ile +90 aras?nda olmal?d?r (Enlem de?eri)")]
        public double PointY { get; set; }
    }
}