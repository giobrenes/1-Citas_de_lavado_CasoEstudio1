using _2_Citas_de_lavado_BLL.Mapeos;
using _2_Citas_de_lavado_BLL.Servicios.Implementaciones;
using _2_Citas_de_lavado_BLL.Servicios.Interfaces;
using _3_Citas_de_lavado_DAL.Data;
using _3_Citas_de_lavado_DAL.Repositorios.Implementaciones;
using _3_Citas_de_lavado_DAL.Repositorios.Interfaces;
using Microsoft.Extensions.DependencyInjection;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllersWithViews();

// Registro de AutoMapper (compatibilidad total)
builder.Services.AddAutoMapper(cfg =>
{
    cfg.AddProfile<MappingProfile>();
});

// In-memory data
builder.Services.AddSingleton<InMemoryDataContext>();

// DAL repos
builder.Services.AddScoped<IClienteRepositorio, ClienteRepositorioMemoria>();
builder.Services.AddScoped<IVehiculoRepositorio, VehiculoRepositorioMemoria>();
builder.Services.AddScoped<ICitaRepositorio, CitaRepositorioMemoria>();

// BLL servicios
builder.Services.AddScoped<IClienteServicio, ClienteServicio>();
builder.Services.AddScoped<IVehiculoServicio, VehiculoServicio>();
builder.Services.AddScoped<ICitaServicio, CitaServicio>();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
}
app.UseStaticFiles();
app.UseRouting();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Clientes}/{action=Index}/{id?}");

app.Run();
