using Basarsoft_Staj.DTOs;
using Basarsoft_Staj.Response;

namespace Basarsoft_Staj.Interfaces
{
    public interface ILineService
    {
        ApiResponse<List<LineDto>> GetAllLines();
        ApiResponse<LineDto> GetLineById(int id);
        ApiResponse<LineDto> AddLine(LineDto lineDto);
        ApiResponse<LineDto> UpdateLine(int id, LineDto lineDto);
        ApiResponse<bool> DeleteLine(int id);
    }
}
