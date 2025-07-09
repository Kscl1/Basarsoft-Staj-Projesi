using Basarsoft_Staj.Models;
using Basarsoft_Staj.Interfaces;
using Npgsql;

namespace Basarsoft_Staj.Repositories
{
    public class PolygonRepository : BaseRepository, IPolygonRepository
    {
        public PolygonRepository(IDBConnection connectionFactory) : base(connectionFactory)
        {
        }

        public List<Polygon> GetAll()
        {
            var polygons = new List<Polygon>();
            try
            {
                using var connection = CreateAndOpenConnection();
                using var command = new NpgsqlCommand("SELECT Id, Name, WKT FROM polygons ORDER BY Id", connection);
                using var reader = command.ExecuteReader();
                while (reader.Read())
                {
                    polygons.Add(new Polygon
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
            return polygons;
        }

        public Polygon? GetById(int id)
        {
            try
            {
                using var connection = CreateAndOpenConnection();
                using var command = new NpgsqlCommand("SELECT Id, Name, WKT FROM polygons WHERE Id = @id", connection);
                command.Parameters.AddWithValue("@id", id);
                using var reader = command.ExecuteReader();
                if (reader.Read())
                {
                    return new Polygon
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

        public Polygon Add(Polygon polygon)
        {
            try
            {
                using var connection = CreateAndOpenConnection();
                using var command = new NpgsqlCommand(
                    "INSERT INTO polygons (Name, WKT, Geometry) VALUES (@name, @wkt, ST_GeomFromText(@wkt, 4326)) RETURNING Id",
                    connection);
                command.Parameters.AddWithValue("@name", polygon.Name);
                command.Parameters.AddWithValue("@wkt", polygon.WKT);
                var result = command.ExecuteScalar();
                var newId = Convert.ToInt32(result);
                polygon.Id = newId;
                return polygon;
            }
            catch (Exception ex)
            {
                LogDbError("Add", ex);
                return polygon;
            }
        }

        public Polygon? Update(int id, Polygon polygon)
        {
            try
            {
                using var connection = CreateAndOpenConnection();
                using var checkCommand = new NpgsqlCommand("SELECT COUNT(*) FROM polygons WHERE Id = @id", connection);
                checkCommand.Parameters.AddWithValue("@id", id);
                var exists = Convert.ToInt64(checkCommand.ExecuteScalar()) > 0;
                if (!exists) return null;
                using var updateCommand = new NpgsqlCommand(
                    "UPDATE polygons SET Name = @name, WKT = @wkt, Geometry = ST_GeomFromText(@wkt, 4326) WHERE Id = @id",
                    connection);
                updateCommand.Parameters.AddWithValue("@id", id);
                updateCommand.Parameters.AddWithValue("@name", polygon.Name);
                updateCommand.Parameters.AddWithValue("@wkt", polygon.WKT);
                updateCommand.ExecuteNonQuery();
                polygon.Id = id;
                return polygon;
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
                using var command = new NpgsqlCommand("DELETE FROM polygons WHERE Id = @id", connection);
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
