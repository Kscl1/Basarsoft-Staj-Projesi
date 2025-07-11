namespace Basarsoft_Staj.Interfaces
{
    public interface IUnitOfWork : IDisposable
    {
        IPointRepository Points { get; }
        ILineRepository Lines { get; }
        IPolygonRepository Polygons { get; }
        Task<int> CompleteAsync();
    }
}