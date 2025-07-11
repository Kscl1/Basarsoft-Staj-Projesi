using Basarsoft_Staj.Contexts;
using Basarsoft_Staj.Interfaces;
using Basarsoft_Staj.Models;

namespace Basarsoft_Staj.Repositories
{
    public class PointRepository : GenericRepository<Point>, IPointRepository
    {
        public PointRepository(BasarsoftStajDbContext context) : base(context)
        {
        }

        // Point'e özel metodlar gelecekte buraya eklenebilir.
        // Örneğin:
        // public async Task<IEnumerable<Point>> GetPointsInBoundingBoxAsync(BoundingBox box)
        // {
        //     // ... EF Core ile özel sorgu
        // }
    }
}
