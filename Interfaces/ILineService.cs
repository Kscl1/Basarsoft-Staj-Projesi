using Basarsoft_Staj.DTOs;
using Basarsoft_Staj.Response;

namespace Basarsoft_Staj.Interfaces
{
    public interface ILineService
    {
        Task<ApiResponse<List<LineDto>>> GetAllLinesAsync();
        Task<ApiResponse<LineDto>> GetLineByIdAsync(int id);
        Task<ApiResponse<LineDto>> AddLineAsync(LineDto lineDto);
        Task<ApiResponse<LineDto>> UpdateLineAsync(int id, LineDto lineDto);
        Task<ApiResponse<bool>> DeleteLineAsync(int id);
    }
}
