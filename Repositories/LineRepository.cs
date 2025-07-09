using Basarsoft_Staj.Models;
using Basarsoft_Staj.Interfaces;
using Npgsql;

namespace Basarsoft_Staj.Repositories
{
    public class LineRepository : BaseRepository, ILineRepository
    {
        public LineRepository(IDBConnection connectionFactory) : base(connectionFactory)
        {
        }

        public List<Line> GetAll()
        {
            var lines = new List<Line>();
            try
            {
                using var connection = CreateAndOpenConnection();
                using var command = new NpgsqlCommand("SELECT Id, Name, WKT FROM lines ORDER BY Id", connection);
                using var reader = command.ExecuteReader();
                while (reader.Read())
                {
                    lines.Add(new Line
                    {
                        Id = reader.GetInt32(0),
                        Name = reader.GetString(1),
                        WKT = reader.GetString(2)
                    });
                }
            }
            catch (Exception ex)
            {
                LogDbError("GetAll", ex);
            }
            return lines;
        }

        public Line? GetById(int id)
        {
            try
            {
                using var connection = CreateAndOpenConnection();
                using var command = new NpgsqlCommand("SELECT Id, Name, WKT FROM lines WHERE Id = @id", connection);
                command.Parameters.AddWithValue("@id", id);
                using var reader = command.ExecuteReader();
                if (reader.Read())
                {
                    return new Line
                    {
                        Id = reader.GetInt32(0),
                        Name = reader.GetString(1),
                        WKT = reader.GetString(2)
                    };
                }
            }
            catch (Exception ex)
            {
                LogDbError("GetById", ex);
            }
            return null;
        }

        public Line Add(Line line)
        {
            try
            {
                using var connection = CreateAndOpenConnection();
                using var command = new NpgsqlCommand(
                    "INSERT INTO lines (Name, WKT, Geometry) VALUES (@name, @wkt, ST_GeomFromText(@wkt, 4326)) RETURNING Id",
                    connection);
                command.Parameters.AddWithValue("@name", line.Name);
                command.Parameters.AddWithValue("@wkt", line.WKT);
                var result = command.ExecuteScalar();
                var newId = Convert.ToInt32(result);
                line.Id = newId;
                return line;
            }
            catch (Exception ex)
            {
                LogDbError("Add", ex);
                return line;
            }
        }

        public Line? Update(int id, Line line)
        {
            try
            {
                using var connection = CreateAndOpenConnection();
                using var checkCommand = new NpgsqlCommand("SELECT COUNT(*) FROM lines WHERE Id = @id", connection);
                checkCommand.Parameters.AddWithValue("@id", id);
                var exists = Convert.ToInt64(checkCommand.ExecuteScalar()) > 0;
                if (!exists) return null;
                using var updateCommand = new NpgsqlCommand(
                    "UPDATE lines SET Name = @name, WKT = @wkt, Geometry = ST_GeomFromText(@wkt, 4326) WHERE Id = @id",
                    connection);
                updateCommand.Parameters.AddWithValue("@id", id);
                updateCommand.Parameters.AddWithValue("@name", line.Name);
                updateCommand.Parameters.AddWithValue("@wkt", line.WKT);
                updateCommand.ExecuteNonQuery();
                line.Id = id;
                return line;
            }
            catch (Exception ex)
            {
                LogDbError("Update", ex);
                return null;
            }
        }

        public bool Delete(int id)
        {
            try
            {
                using var connection = CreateAndOpenConnection();
                using var command = new NpgsqlCommand("DELETE FROM lines WHERE Id = @id", connection);
                command.Parameters.AddWithValue("@id", id);
                var affectedRows = command.ExecuteNonQuery();
                return affectedRows > 0;
            }
            catch (Exception ex)
            {
                LogDbError("Delete", ex);
                return false;
            }
        }
    }
}
