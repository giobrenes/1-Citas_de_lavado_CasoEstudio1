using System;
using Microsoft.AspNetCore.Mvc;
using _2_Citas_de_lavado_BLL.Dtos;
using _2_Citas_de_lavado_BLL.Servicios.Interfaces;

namespace _1_Citas_de_lavado_CasoEstudio1.Controllers
{
    public class VehiculosController : Controller
    {
        private readonly IVehiculoServicio _srv;
        public VehiculosController(IVehiculoServicio srv) => _srv = srv;

        public IActionResult Index() => View();

        [HttpGet] public IActionResult Listar() => Json(new { data = _srv.Listar() });
        [HttpGet] public IActionResult ListarPorCliente(Guid clienteId) => Json(new { data = _srv.ListarPorCliente(clienteId) });
        [HttpPost] public IActionResult Crear([FromBody] VehiculoDto dto) => Json(_srv.Crear(dto));
        [HttpPost] public IActionResult Editar([FromBody] VehiculoDto dto) => Json(_srv.Editar(dto));
        [HttpPost] public IActionResult Eliminar([FromBody] string id) => Json(_srv.Eliminar(Guid.Parse(id)));
    }
}
