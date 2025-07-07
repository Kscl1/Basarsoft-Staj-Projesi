namespace Basarsoft_Staj.Interfaces
{
    public interface IGeometryService
    {
        bool IsValidWKT(string wkt);
        string NormalizeWKT(string wkt);
    }
}