using Npgsql;

namespace Basarsoft_Staj.Interfaces
{
    public interface IDBConnection
    {
        NpgsqlConnection CreateConnection();
    }
}