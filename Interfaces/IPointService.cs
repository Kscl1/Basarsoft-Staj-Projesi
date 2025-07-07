using Basarsoft_Staj.Models;

namespace Basarsoft_Staj.Interfaces
{
    public interface IPointService
    {
        ApiResponse<List<Point>> GetAllPoints();
        ApiResponse<Point> GetPointById(int id);
        ApiResponse<Point> AddPoint(PointDto pointDto);
        ApiResponse<Point> UpdatePoint(int id, PointDto pointDto);
        ApiResponse<bool> DeletePoint(int id);
    }
}