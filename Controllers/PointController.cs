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
            return _pointService.GetAllPoints();
        }

        // id'ye göre nokta getir
        [HttpGet("{id}")]
        public ApiResponse<Point> GetPointById(int id)
        {
            return _pointService.GetPointById(id);
        }

        // Yeni nokta ekle
        [HttpPost]
        public ApiResponse<Point> AddPoint(Point p)
        {
            return _pointService.AddPoint(p);
        }

        // güncelleme
        [HttpPut("{id}")]
        public ApiResponse<Point> UpdatePoint(int id, [FromBody] Point updatedPoint)
        {
            return _pointService.UpdatePoint(id, updatedPoint);
        }

        // silme
        [HttpDelete("{id}")]
        public ApiResponse<bool> DeletePoint(int id)
        {
            return _pointService.DeletePoint(id);
        }
    }
}
