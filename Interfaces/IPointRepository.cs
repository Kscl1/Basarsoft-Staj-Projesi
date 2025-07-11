using Basarsoft_Staj.Models;

namespace Basarsoft_Staj.Interfaces
{
    public interface IPointRepository : IGenericRepository<Point>
    {
        // Bu arayüz, Point entity'sine özel veritabanı işlemleri için bir genişletme noktası sağlar.
        // Şimdilik Point için özel bir operasyon olmadığından içi boştur.
        // Tüm temel CRUD işlemleri IGenericRepository<Point> üzerinden gelecektir.
    }
}