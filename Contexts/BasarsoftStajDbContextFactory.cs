using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Npgsql.EntityFrameworkCore.PostgreSQL.NetTopologySuite; // Bu satır önemli!

namespace Basarsoft_Staj.Contexts
{
    public class BasarsoftStajDbContextFactory : IDesignTimeDbContextFactory<BasarsoftStajDbContext>
    {
        public BasarsoftStajDbContext CreateDbContext(string[] args)
        {
            var optionsBuilder = new DbContextOptionsBuilder<BasarsoftStajDbContext>();
            
            // appsettings.json'dan connection string okumak için
            var configuration = new ConfigurationBuilder()
                .SetBasePath(Directory.GetCurrentDirectory())
                .AddJsonFile("appsettings.json")
                //.AddJsonFile("appsettings.Development.json", optional: true)
                .Build();

            var connectionString = configuration.GetConnectionString("DefaultConnection");
            
            optionsBuilder.UseNpgsql(connectionString, x => x.UseNetTopologySuite());

            return new BasarsoftStajDbContext(optionsBuilder.Options);
        }
    }
}