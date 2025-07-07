using Basarsoft_Staj.Models;

namespace Basarsoft_Staj.Interfaces
{
    public interface IPointRepository
    {
        List<Point> GetAll();
        Point? GetById(int id);
        Point Add(Point point);
        Point? Update(int id, Point point);
        bool Delete(int id);
    }
}