using Basarsoft_Staj.Models;
using Basarsoft_Staj.DTOs;
using Basarsoft_Staj.Response;

namespace Basarsoft_Staj.Interfaces
{
    public interface IPolygonService
    {
        Task<ApiResponse<List<PolygonDto>>> GetAllPolygonsAsync();
        Task<ApiResponse<PolygonDto>> GetPolygonByIdAsync(int id);
        Task<ApiResponse<PolygonDto>> AddPolygonAsync(PolygonDto polygonDto);
        Task<ApiResponse<PolygonDto>> UpdatePolygonAsync(int id, PolygonDto polygonDto);
        Task<ApiResponse<bool>> DeletePolygonAsync(int id);
    }
}
