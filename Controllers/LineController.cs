using Microsoft.AspNetCore.Mvc;
using Basarsoft_Staj.DTOs;
using Basarsoft_Staj.Response;
using Basarsoft_Staj.Interfaces;

namespace Basarsoft_Staj.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LineController : ControllerBase
    {
        private readonly ILineService _lineService;

        public LineController(ILineService lineService)
        {
            _lineService = lineService;
        }

        [HttpGet]
        public ApiResponse<List<LineDto>> GetAllLines()
        {
            try
            {
                return _lineService.GetAllLines();
            }
            catch (Exception ex)
            {
                return ApiResponse<List<LineDto>>.ErrorResult("Çizgiler getirilirken hata oluştu", new List<string> { ex.Message });
            }
        }

        [HttpGet("{id}")]
        public ApiResponse<LineDto> GetLineById(int id)
        {
            try
            {
                return _lineService.GetLineById(id);
            }
            catch (Exception ex)
            {
                return ApiResponse<LineDto>.ErrorResult("Çizgi getirilirken hata oluştu", new List<string> { ex.Message });
            }
        }

        [HttpPost]
        public ApiResponse<LineDto> AddLine([FromBody] LineDto lineDto)
        {
            try
            {
                return _lineService.AddLine(lineDto);
            }
            catch (Exception ex)
            {
                return ApiResponse<LineDto>.ErrorResult("Çizgi eklenirken hata oluştu", new List<string> { ex.Message });
            }
        }

        [HttpPut("{id}")]
        public ApiResponse<LineDto> UpdateLine(int id, [FromBody] LineDto lineDto)
        {
            try
            {
                return _lineService.UpdateLine(id, lineDto);
            }
            catch (Exception ex)
            {
                return ApiResponse<LineDto>.ErrorResult("Çizgi güncellenirken hata oluştu", new List<string> { ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public ApiResponse<bool> DeleteLine(int id)
        {
            try
            {
                return _lineService.DeleteLine(id);
            }
            catch (Exception ex)
            {
                return ApiResponse<bool>.ErrorResult("Çizgi silinirken hata oluştu", new List<string> { ex.Message });
            }
        }
    }
}
