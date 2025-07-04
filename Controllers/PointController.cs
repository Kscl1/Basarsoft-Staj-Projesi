using Basarsoft_Staj.Models;
using Microsoft.AspNetCore.Mvc;
using Basarsoft_Staj.Interfaces;

namespace Basarsoft_Staj.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PointController : ControllerBase
    {
        private readonly IPointService _pointService;

        public PointController(IPointService pointService)
        {
            _pointService = pointService;
        }

        // tüm noktaları listele
        [HttpGet]
        public ApiResponse<List<Point>> GetAllPoint()
        {
            try
            {
                return _pointService.GetAllPoints();
            }
            catch (Exception ex)
            {
                return ApiResponse<List<Point>>.ErrorResult("Noktalar getirilirken hata oluştu", new List<string> { ex.Message });
            }
        }

        // id'ye göre nokta getir
        [HttpGet("{id}")]
        public ApiResponse<Point> GetPointById(int id)
        {
            try
            {
                return _pointService.GetPointById(id);
            }
            catch (Exception ex)
            {
                return ApiResponse<Point>.ErrorResult("Nokta getirilirken hata oluştu", new List<string> { ex.Message });
            }
        }

        // Yeni nokta ekle
        [HttpPost]
        public ApiResponse<Point> AddPoint(Point p)
        {
            try
            {
                // Data Annotations validation kontrolü
                if (!ModelState.IsValid)
                {
                    var errors = ModelState.Values
                        .SelectMany(v => v.Errors)
                        .Select(e => e.ErrorMessage)
                        .ToList();
                    
                    return ApiResponse<Point>.ErrorResult("Validation hatası", errors);
                }

                return _pointService.AddPoint(p);
            }
            catch (Exception ex)
            {
                return ApiResponse<Point>.ErrorResult("Nokta eklenirken hata oluştu", new List<string> { ex.Message });
            }
        }

        // güncelleme
        [HttpPut("{id}")]
        public ApiResponse<Point> UpdatePoint(int id, [FromBody] Point updatedPoint)
        {
            try
            {
                // Data Annotations validation kontrolü
                if (!ModelState.IsValid)
                {
                    var errors = ModelState.Values
                        .SelectMany(v => v.Errors)
                        .Select(e => e.ErrorMessage)
                        .ToList();
                    
                    return ApiResponse<Point>.ErrorResult("Validation hatası", errors);
                }

                return _pointService.UpdatePoint(id, updatedPoint);
            }
            catch (Exception ex)
            {
                return ApiResponse<Point>.ErrorResult("Nokta güncellenirken hata oluştu", new List<string> { ex.Message });
            }
        }

        // silme
        [HttpDelete("{id}")]
        public ApiResponse<bool> DeletePoint(int id)
        {
            try
            {
                return _pointService.DeletePoint(id);
            }
            catch (Exception ex)
            {
                return ApiResponse<bool>.ErrorResult("Nokta silinirken hata oluştu", new List<string> { ex.Message });
            }
        }
    }
}
