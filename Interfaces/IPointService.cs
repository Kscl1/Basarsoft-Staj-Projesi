using Basarsoft_Staj.Models;
using Basarsoft_Staj.DTOs;
using Basarsoft_Staj.Response;

namespace Basarsoft_Staj.Interfaces
{
    public interface IPointService
    {
        ApiResponse<List<PointDto>> GetAllPoints();
        ApiResponse<PointDto> GetPointById(int id);
        ApiResponse<PointDto> AddPoint(PointDto PointDto);
        ApiResponse<PointDto> UpdatePoint(int id, PointDto PointDto);
        ApiResponse<bool> DeletePoint(int id);
    }
}