using System;
using Microsoft.AspNetCore.Mvc;
using _2_Citas_de_lavado_BLL.Dtos;
using _2_Citas_de_lavado_BLL.Servicios.Interfaces;
using _3_Citas_de_lavado_DAL.Entidades;

namespace _1_Citas_de_lavado_CasoEstudio1.Controllers
{
    public class CitasController : Controller
    {
        private readonly ICitaServicio _srv;
        private readonly IClienteServicio _cliSrv;
        private readonly IVehiculoServicio _vehSrv;

        public CitasController(ICitaServicio srv, IClienteServicio cliSrv, IVehiculoServicio vehSrv)
        {
            _srv = srv; _cliSrv = cliSrv; _vehSrv = vehSrv;
        }

        public IActionResult Index() => View();

        [HttpGet] public IActionResult Listar() => Json(new { data = _srv.Listar() });
        [HttpGet] public IActionResult ListarClientes() => Json(new { data = _cliSrv.Listar() });
        [HttpGet] public IActionResult ListarVehiculos(Guid clienteId) => Json(new { data = _vehSrv.ListarPorCliente(clienteId) });

        [HttpPost] public IActionResult Crear([FromBody] CitaDto dto) => Json(_srv.Crear(dto));
        [HttpPost] public IActionResult Editar([FromBody] CitaDto dto) => Json(_srv.Editar(dto));   // <- NUEVO

        public record CambiarEstadoReq(Guid CitaId, string Estado);

        [HttpPost]
        public IActionResult CambiarEstado([FromBody] CambiarEstadoReq req)
        {
            if (!Enum.TryParse<EstadoCita>(req.Estado, true, out var estado))
                return Json(CustomResponse<CitaDto>.Fail("Estado inválido."));
            return Json(_srv.CambiarEstado(req.CitaId, estado));
        }

        [HttpPost] public IActionResult Eliminar([FromBody] string id) => Json(_srv.Eliminar(Guid.Parse(id)));
    }
}
