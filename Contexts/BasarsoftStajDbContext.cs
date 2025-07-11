using Microsoft.EntityFrameworkCore;
using Basarsoft_Staj.Models;

namespace Basarsoft_Staj.Contexts
{
    public class BasarsoftStajDbContext : DbContext
    {
        public BasarsoftStajDbContext(DbContextOptions<BasarsoftStajDbContext> options)
            : base(options)
        {
        }

        public DbSet<Point> Points { get; set; }
        public DbSet<Line> Lines { get; set; }
        public DbSet<Polygon> Polygons { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Point entity konfigürasyonu
            modelBuilder.Entity<Point>(entity =>
            {
                entity.Property(p => p.Name).IsRequired().HasMaxLength(100);
                entity.Property(p => p.WKT).IsRequired();
                entity.Property(p => p.WKT).IsRequired();
            });

            // Line entity konfigürasyonu
            modelBuilder.Entity<Line>(entity =>
            {
                entity.Property(l => l.Name).IsRequired().HasMaxLength(100);
                entity.Property(l => l.WKT).IsRequired();
            });

            // Polygon entity konfigürasyonu
            modelBuilder.Entity<Models.Polygon>(entity =>
            {
                entity.Property(p => p.Name).IsRequired().HasMaxLength(100);
                entity.Property(p => p.WKT).IsRequired();
            });
        }
    }
}