using Npgsql;
using Basarsoft_Staj.Interfaces;

namespace Basarsoft_Staj.Repositories
{
    public abstract class BaseRepository
    {
        protected readonly IDBConnection _connectionFactory;

        protected BaseRepository(IDBConnection connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        protected NpgsqlConnection CreateAndOpenConnection()
        {
            var connection = _connectionFactory.CreateConnection();
            connection.Open();
            return connection;
        }

        protected void LogDbError(string method, Exception ex)
        {
            Console.WriteLine($"[{method}] DB Error: {ex.Message}");
        }
    }
}
