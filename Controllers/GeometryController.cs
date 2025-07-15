using Microsoft.AspNetCore.Mvc;
using Basarsoft_Staj.Interfaces;
using Basarsoft_Staj.DTOs;
using Basarsoft_Staj.Response;

namespace Basarsoft_Staj.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GeometryController : ControllerBase
    {
        private readonly IGeometryService _geometryService;

        public GeometryController(IGeometryService geometryService)
        {
            _geometryService = geometryService;
        }

        [HttpPost("Intersects")]
        public IActionResult Intersects([FromBody] IntersectsRequestDto request)
        {
            // Model validation kontrolü
            if (!ModelState.IsValid)
            {
                return BadRequest(ApiResponse<bool>.ErrorResult("Geçersiz girdi parametreleri."));
            }

            // Null check
            if (request == null)
            {
                return BadRequest(ApiResponse<bool>.ErrorResult("İstek verisi boş olamaz."));
            }

            try
            {
                var geometry1 = _geometryService.ParseWKT(request.Geometry1WKT);
                var geometry2 = _geometryService.ParseWKT(request.Geometry2WKT);

                if (geometry1 == null || geometry2 == null)
                {
                    return BadRequest(ApiResponse<bool>.ErrorResult("Geçersiz WKT formatı."));
                }

                bool intersects = geometry1.Intersects(geometry2);

                return Ok(ApiResponse<bool>.SuccessResult(intersects, "Kesişim kontrolü başarıyla tamamlandı."));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<bool>.ErrorResult($"Bir hata oluştu: {ex.Message}"));
            }
        }
    }
}