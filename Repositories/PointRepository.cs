using Basarsoft_Staj.Interfaces;
using Basarsoft_Staj.Models;
using Npgsql;

namespace Basarsoft_Staj.Repositories
{
public class PointRepository : BaseRepository, IPointRepository
    {
        //private const int WGS84_SRID = 4326;

        public PointRepository(IDBConnection connectionFactory) : base(connectionFactory)
        {

        }

        public List<Point> GetAll()
        {
            var points = new List<Point>();
            try
            {
                using var connection = CreateAndOpenConnection();
                using var command = new NpgsqlCommand("SELECT Id, Name, WKT FROM Points ORDER BY Id", connection);
                using var reader = command.ExecuteReader();
                while (reader.Read())
                {
                    points.Add(new Point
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
            return points;
        }

        public Point? GetById(int id)
        {
            try
            {
                using var connection = CreateAndOpenConnection();
                using var command = new NpgsqlCommand("SELECT Id, Name, WKT FROM Points WHERE Id = @id", connection);
                command.Parameters.AddWithValue("@id", id);
                using var reader = command.ExecuteReader();
                if (reader.Read())
                {
                    return new Point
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

        public Point Add(Point point)
        {
            try
            {
                using var connection = CreateAndOpenConnection();
                using var command = new NpgsqlCommand(
                    "INSERT INTO Points (Name, WKT, Geometry) VALUES (@name, @wkt, ST_GeomFromText(@wkt, 4326)) RETURNING Id",
                    connection);
                command.Parameters.AddWithValue("@name", point.Name);
                command.Parameters.AddWithValue("@wkt", point.WKT);
                var result = command.ExecuteScalar();
                var newId = Convert.ToInt32(result);
                point.Id = newId;
                return point;
            }
            catch (Exception ex)
            {
                LogDbError("Add", ex);
                return point; // veya null dönebilirsin
            }
        }

        public Point? Update(int id, Point point)
        {
            try
            {
                using var connection = CreateAndOpenConnection();
                // var mı yok mu
                using var checkCommand = new NpgsqlCommand("SELECT COUNT(*) FROM Points WHERE Id = @id", connection);
                checkCommand.Parameters.AddWithValue("@id", id);
                var exists = Convert.ToInt64(checkCommand.ExecuteScalar()) > 0;
                if (!exists) return null;
                using var updateCommand = new NpgsqlCommand(
                    "UPDATE Points SET Name = @name, WKT = @wkt, Geometry = ST_GeomFromText(@wkt, 4326) WHERE Id = @id",
                    connection);
                updateCommand.Parameters.AddWithValue("@id", id);
                updateCommand.Parameters.AddWithValue("@name", point.Name);
                updateCommand.Parameters.AddWithValue("@wkt", point.WKT);
                updateCommand.ExecuteNonQuery();
                point.Id = id;
                return point;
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
                using var command = new NpgsqlCommand("DELETE FROM Points WHERE Id = @id", connection);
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