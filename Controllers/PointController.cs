using Basarsoft_Staj.Models;
using Microsoft.AspNetCore.Mvc;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace Basarsoft_Staj.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PointController : ControllerBase
    {
        private static readonly List<Point> pointList = new List<Point>();
        private static int nextId = 1;

        // Tüm noktaları listele
        [HttpGet]
        public ApiResponse<List<Point>> GetAllPoint()
        {
            if (pointList.Count == 0)
            {
                return ApiResponse<List<Point>>.SuccessResult(pointList, "Henüz hiç nokta eklenmemiş");
            }
            return ApiResponse<List<Point>>.SuccessResult(pointList, "Tüm noktalar başarıyla getirildi");
        }

        // id'ye göre nokta getir
        [HttpGet("{id}")]
        public ApiResponse<Point> GetPointById(int id)
        {
            var point = pointList.FirstOrDefault(p => p.Id == id);
            if (point == null)
            {
                return ApiResponse<Point>.ErrorResult($"ID {id} ile nokta bulunamadı");
            }
            return ApiResponse<Point>.SuccessResult(point, "Nokta başarıyla getirildi");
        }

        // Yeni nokta ekle
        [HttpPost]
        public ApiResponse<Point> AddPoint(Point p)
        {
            if (p == null)
            {
                return ApiResponse<Point>.ErrorResult("Nokta bilgisi boş olamaz");
            }

            if (string.IsNullOrWhiteSpace(p.Name))
            {
                return ApiResponse<Point>.ErrorResult("Nokta adı boş olamaz");
            }

            // id ataması
            p.Id = nextId++;
            pointList.Add(p);

            return ApiResponse<Point>.SuccessResult(p, "Nokta başarıyla eklendi");
        }

        // güncelleme
        [HttpPut("{id}")]
        public ApiResponse<Point> UpdatePoint(int id, [FromBody] Point updatedPoint)
        {
            var existingPoint = pointList.FirstOrDefault(p => p.Id == id);
            if (existingPoint == null)
            {
                return ApiResponse<Point>.ErrorResult($"ID {id} ile nokta bulunamadı");
            }

            if (updatedPoint == null)
            {
                return ApiResponse<Point>.ErrorResult("Güncellenecek nokta bilgisi boş olamaz");
            }

            if (string.IsNullOrWhiteSpace(updatedPoint.Name))
            {
                return ApiResponse<Point>.ErrorResult("Nokta adı boş olamaz");
            }

            // id koru, kalanı güncelle
            existingPoint.PointX = updatedPoint.PointX;
            existingPoint.PointY = updatedPoint.PointY;
            existingPoint.Name = updatedPoint.Name;

            return ApiResponse<Point>.SuccessResult(existingPoint, "Nokta başarıyla güncellendi");
        }

        // silme
        [HttpDelete("{id}")]
        public ApiResponse<bool> DeletePoint(int id)
        {
            var point = pointList.FirstOrDefault(p => p.Id == id);
            if (point == null)
            {
                return ApiResponse<bool>.ErrorResult($"ID {id} ile nokta bulunamadı");
            }

            pointList.Remove(point);
            return ApiResponse<bool>.SuccessResult(true, "Nokta başarıyla silindi");
        }
    }
}
