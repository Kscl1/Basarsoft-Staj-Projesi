using Basarsoft_Staj.Contexts;
using Basarsoft_Staj.Interfaces;
using Basarsoft_Staj.Models;

namespace Basarsoft_Staj.Repositories
{
    public class LineRepository : GenericRepository<Line>, ILineRepository
    {
        public LineRepository(BasarsoftStajDbContext context) : base(context)
        {
        }
    }
}
