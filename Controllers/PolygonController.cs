using Microsoft.AspNetCore.Mvc;
using Basarsoft_Staj.DTOs;
using Basarsoft_Staj.Response;
using Basarsoft_Staj.Interfaces;

namespace Basarsoft_Staj.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PolygonController : ControllerBase
    {
        private readonly IPolygonService _polygonService;

        public PolygonController(IPolygonService polygonService)
        {
            _polygonService = polygonService;
        }

        [HttpGet]
        public ApiResponse<List<PolygonDto>> GetAllPolygons()
        {
            try
            {
                return _polygonService.GetAllPolygons();
            }
            catch (Exception ex)
            {
                return ApiResponse<List<PolygonDto>>.ErrorResult("Poligonlar getirilirken hata oluştu", new List<string> { ex.Message });
            }
        }

        [HttpGet("{id}")]
        public ApiResponse<PolygonDto> GetPolygonById(int id)
        {
            try
            {
                return _polygonService.GetPolygonById(id);
            }
            catch (Exception ex)
            {
                return ApiResponse<PolygonDto>.ErrorResult("Poligon getirilirken hata oluştu", new List<string> { ex.Message });
            }
        }

        [HttpPost]
        public ApiResponse<PolygonDto> AddPolygon([FromBody] PolygonDto polygonDto)
        {
            try
            {
                return _polygonService.AddPolygon(polygonDto);
            }
            catch (Exception ex)
            {
                return ApiResponse<PolygonDto>.ErrorResult("Poligon eklenirken hata oluştu", new List<string> { ex.Message });
            }
        }

        [HttpPut("{id}")]
        public ApiResponse<PolygonDto> UpdatePolygon(int id, [FromBody] PolygonDto polygonDto)
        {
            try
            {
                return _polygonService.UpdatePolygon(id, polygonDto);
            }
            catch (Exception ex)
            {
                return ApiResponse<PolygonDto>.ErrorResult("Poligon güncellenirken hata oluştu", new List<string> { ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public ApiResponse<bool> DeletePolygon(int id)
        {
            try
            {
                return _polygonService.DeletePolygon(id);
            }
            catch (Exception ex)
            {
                return ApiResponse<bool>.ErrorResult("Poligon silinirken hata oluştu", new List<string> { ex.Message });
            }
        }
    }
}
