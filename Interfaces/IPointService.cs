using Basarsoft_Staj.Models;

namespace Basarsoft_Staj.Interfaces
{
    public interface IPointService
    {
        ApiResponse<List<Point>> GetAllPoints();
        ApiResponse<Point> GetPointById(int id);
        ApiResponse<Point> AddPoint(Point point);
        ApiResponse<Point> UpdatePoint(int id, Point updatedPoint);
        ApiResponse<bool> DeletePoint(int id);
    }
}