using Basarsoft_Staj.DTOs;
using Basarsoft_Staj.Response;

namespace Basarsoft_Staj.Interfaces
{
    public interface IPointService
    {
        Task<ApiResponse<List<PointDto>>> GetAllPointsAsync();
        Task<ApiResponse<PointDto>> GetPointByIdAsync(int id);
        Task<ApiResponse<PointDto>> AddPointAsync(PointDto pointDto);
        Task<ApiResponse<PointDto>> UpdatePointAsync(int id, PointDto pointDto);
        Task<ApiResponse<bool>> DeletePointAsync(int id);
    }
}