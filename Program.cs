using Basarsoft_Staj.Interfaces;
using Basarsoft_Staj.Mappings;
using Basarsoft_Staj.Repositories;
using Basarsoft_Staj.Services;
using Basarsoft_Staj.Validators;
using FluentValidation;
using FluentValidation.AspNetCore;
using Basarsoft_Staj.Contexts;
using Microsoft.EntityFrameworkCore;
var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

// FluentValidation
builder.Services.AddFluentValidationAutoValidation()
    .AddFluentValidationClientsideAdapters();
builder.Services.AddValidatorsFromAssemblyContaining<PointDtoValidator>();
builder.Services.AddValidatorsFromAssemblyContaining<LineDtoValidator>();
builder.Services.AddValidatorsFromAssemblyContaining<PolygonDtoValidator>();

// AutoMapper
builder.Services.AddAutoMapper(typeof(MappingProfile));

// PostgreSQL connection
// repository
builder.Services.AddScoped(typeof(IGenericRepository<>), typeof(GenericRepository<>));
builder.Services.AddScoped<IPointRepository, PointRepository>();
builder.Services.AddScoped<ILineRepository, LineRepository>();
builder.Services.AddScoped<IPolygonRepository, PolygonRepository>();

// service
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
builder.Services.AddScoped<IPointService, PointService>();
builder.Services.AddScoped<ILineService, LineService>();
builder.Services.AddScoped<IPolygonService, PolygonService>();
builder.Services.AddScoped<IGeometryService, GeometryService>();

// Entity Framework Core DbContext
builder.Services.AddDbContext<BasarsoftStajDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("DefaultConnection"),
        x => x.UseNetTopologySuite()
    )
);

builder.Services.AddControllers();

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS yapılandırması
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173") // Vite dev server portu
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// app.UseHttpsRedirection(); // Geçici olarak yorum satırı yapıldı

app.UseRouting();

// CORS middleware'ini etkinleştir
app.UseCors("AllowFrontend");

app.UseAuthorization();

app.MapControllers(); // Endpoint routing'i etkinleştirir

app.Run();
