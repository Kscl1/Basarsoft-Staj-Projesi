using Basarsoft_Staj.Contexts;
using Basarsoft_Staj.Interfaces;

namespace Basarsoft_Staj.Repositories
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly BasarsoftStajDbContext _context;
        public IPointRepository Points { get; private set; }
        public ILineRepository Lines { get; private set; }
        public IPolygonRepository Polygons { get; private set; }

        public UnitOfWork(BasarsoftStajDbContext context)
        {
            _context = context;
            Points = new PointRepository(_context);
            Lines = new LineRepository(_context);
            Polygons = new PolygonRepository(_context);
        }

        public async Task<int> CompleteAsync()
        {
            return await _context.SaveChangesAsync();
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}