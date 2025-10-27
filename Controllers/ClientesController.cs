using System;
using System.Linq;
using Microsoft.AspNetCore.Mvc;
using _2_Citas_de_lavado_BLL.Dtos;
using _2_Citas_de_lavado_BLL.Servicios.Interfaces;

namespace _1_Citas_de_lavado_CasoEstudio1.Controllers
{
    public class ClientesController : Controller
    {
        private readonly IClienteServicio _srv;
        public ClientesController(IClienteServicio srv) => _srv = srv;

        public IActionResult Index() => View();

        [HttpGet]
        public IActionResult Listar() => Json(new { data = _srv.Listar() });

        [HttpPost]
        public IActionResult Crear([FromBody] ClienteDto dto)
        {
            if (!ModelState.IsValid)
            {
                var errs = ModelState.Values.SelectMany(v => v.Errors)
                                            .Select(e => string.IsNullOrWhiteSpace(e.ErrorMessage) ? e.Exception?.Message : e.ErrorMessage)
                                            .Where(s => !string.IsNullOrWhiteSpace(s))
                                            .ToArray();
                return Json(CustomResponse<ClienteDto>.Fail("Datos inválidos", errs));
            }
            return Json(_srv.Crear(dto));
        }

        [HttpPost]
        public IActionResult Editar([FromBody] ClienteDto dto)
        {
            if (!ModelState.IsValid)
            {
                var errs = ModelState.Values.SelectMany(v => v.Errors)
                                            .Select(e => string.IsNullOrWhiteSpace(e.ErrorMessage) ? e.Exception?.Message : e.ErrorMessage)
                                            .Where(s => !string.IsNullOrWhiteSpace(s))
                                            .ToArray();
                return Json(CustomResponse<ClienteDto>.Fail("Datos inválidos", errs));
            }
            return Json(_srv.Editar(dto));
        }

        [HttpPost]
        public IActionResult Eliminar([FromBody] string id)
            => Json(_srv.Eliminar(Guid.Parse(id)));
    }
}
