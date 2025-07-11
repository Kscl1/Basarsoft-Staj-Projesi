
using Basarsoft_Staj.Contexts;
using Basarsoft_Staj.Interfaces;
using Basarsoft_Staj.Models;

namespace Basarsoft_Staj.Repositories
{
    public class PolygonRepository : GenericRepository<Polygon>, IPolygonRepository
    {
        public PolygonRepository(BasarsoftStajDbContext context) : base(context)
        {
        }
    }
}
