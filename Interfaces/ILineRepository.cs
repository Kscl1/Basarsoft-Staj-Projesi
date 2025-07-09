using Basarsoft_Staj.Models;

namespace Basarsoft_Staj.Interfaces
{
    public interface ILineRepository
    {
        List<Line> GetAll();
        Line? GetById(int id);
        Line Add(Line line);
        Line? Update(int id, Line line);
        bool Delete(int id);
    }
}
