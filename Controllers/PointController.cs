using Microsoft.AspNetCore.Mvc;
using Basarsoft_Staj.Models;
using Basarsoft_Staj.Response;
using Basarsoft_Staj.DTOs;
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
        public ApiResponse<List<PointDto>> GetAllPoint()
        {
            try
            {
                return _pointService.GetAllPoints();
            }
            catch (Exception ex)
            {
                return ApiResponse<List<PointDto>>.ErrorResult("Noktalar getirilirken hata oluştu", new List<string> { ex.Message });
            }
        }

        // id'ye göre nokta getir
        [HttpGet("{id}")]
        public ApiResponse<PointDto> GetPointById(int id)
        {
            try
            {
                return _pointService.GetPointById(id);
            }
            catch (Exception ex)
            {
                return ApiResponse<PointDto>.ErrorResult("Nokta getirilirken hata oluştu", new List<string> { ex.Message });
            }
        }

        // yeni nokta ekle
        [HttpPost]
        public ApiResponse<PointDto> AddPoint([FromBody] PointDto PointDto)
        {
            try
            {
                return _pointService.AddPoint(PointDto);
            }
            catch (Exception ex)
            {
                return ApiResponse<PointDto>.ErrorResult("Nokta eklenirken hata oluştu", new List<string> { ex.Message });
            }
        }

        // güncelleme
        [HttpPut("{id}")]
        public ApiResponse<PointDto> UpdatePoint(int id, [FromBody] PointDto PointDto)
        {
            try
            {
                return _pointService.UpdatePoint(id, PointDto);
            }
            catch (Exception ex)
            {
                return ApiResponse<PointDto>.ErrorResult("Nokta güncellenirken hata oluştu", new List<string> { ex.Message });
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
