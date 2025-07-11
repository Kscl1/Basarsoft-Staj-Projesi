using Basarsoft_Staj.Models;

namespace Basarsoft_Staj.Interfaces
{
    public interface ILineRepository : IGenericRepository<Line>
    {
        // Line entity'sine özel veritabanı işlemleri için bir genişletme noktası.
    }
}
