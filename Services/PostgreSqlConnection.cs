using Basarsoft_Staj.Interfaces;
using Npgsql;

namespace Basarsoft_Staj.Services
{
    public class PostgreSqlConnection : IDBConnection
    {
        private readonly string _connectionString;

        public PostgreSqlConnection(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection") 
                ?? throw new ArgumentNullException(nameof(configuration));
        }

        public NpgsqlConnection CreateConnection()
        {
            return new NpgsqlConnection(_connectionString);
        }
    }
}