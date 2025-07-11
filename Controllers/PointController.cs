using Microsoft.AspNetCore.Mvc;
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

        [HttpGet]
        public async Task<IActionResult> GetAllPoints()
        {
            var response = await _pointService.GetAllPointsAsync();
            return Ok(response);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetPointById(int id)
        {
            var response = await _pointService.GetPointByIdAsync(id);
            if (!response.Success)
            {
                return NotFound(response);
            }
            return Ok(response);
        }

        [HttpPost]
        public async Task<IActionResult> AddPoint([FromBody] PointDto pointDto)
        {
            var response = await _pointService.AddPointAsync(pointDto);
            if (!response.Success)
            {
                return BadRequest(response);
            }
            return CreatedAtAction(nameof(GetPointById), new { id = response.Data.Id }, response);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdatePoint(int id, [FromBody] PointDto pointDto)
        {
            var response = await _pointService.UpdatePointAsync(id, pointDto);
            if (!response.Success)
            {
                return NotFound(response);
            }
            return Ok(response);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePoint(int id)
        {
            var response = await _pointService.DeletePointAsync(id);
            if (!response.Success)
            {
                return NotFound(response);
            }
            return Ok(response);
        }
    }
}
