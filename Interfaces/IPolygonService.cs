using Basarsoft_Staj.Models;
using Basarsoft_Staj.DTOs;
using Basarsoft_Staj.Response;

namespace Basarsoft_Staj.Interfaces
{
    public interface IPolygonService
    {
        ApiResponse<List<PolygonDto>> GetAllPolygons();
        ApiResponse<PolygonDto> GetPolygonById(int id);
        ApiResponse<PolygonDto> AddPolygon(PolygonDto polygonDto);
        ApiResponse<PolygonDto> UpdatePolygon(int id, PolygonDto polygonDto);
        ApiResponse<bool> DeletePolygon(int id);
    }
}
