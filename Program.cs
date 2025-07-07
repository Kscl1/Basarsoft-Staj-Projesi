using Basarsoft_Staj.Interfaces;
using Basarsoft_Staj.Services;
using Basarsoft_Staj.Repositories;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddSingleton<IDBConnection, PostgreSqlConnection>();

// repository
builder.Services.AddScoped<IPointRepository, PointRepository>();

// service
builder.Services.AddScoped<IPointService, PointService>();
builder.Services.AddScoped<IGeometryService, GeometryService>();

builder.Services.AddControllers();

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
