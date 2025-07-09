using Basarsoft_Staj.Models;

namespace Basarsoft_Staj.Interfaces
{
    public interface IPolygonRepository
    {
        List<Polygon> GetAll();
        Polygon? GetById(int id);
        Polygon Add(Polygon polygon);
        Polygon? Update(int id, Polygon polygon);
        bool Delete(int id);
    }
}
