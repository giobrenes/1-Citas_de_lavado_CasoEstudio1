
let tblV;
const urlV = "/Vehiculos/";
const urlC = "/Clientes/";

// Diccionario DataTables en español
const dtEs = {
    processing: "Procesando...",
    search: "Buscar:",
    lengthMenu: "Mostrar _MENU_ registros",
    info: "Mostrando _START_ a _END_ de _TOTAL_ registros",
    infoEmpty: "Mostrando 0 a 0 de 0 registros",
    infoFiltered: "(filtrado de _MAX_ registros totales)",
    infoPostFix: "",
    loadingRecords: "Cargando...",
    zeroRecords: "No se encontraron resultados",
    emptyTable: "No hay datos disponibles en la tabla",
    paginate: {
        first: "Primero",
        previous: "Anterior",
        next: "Siguiente",
        last: "Último"
    },
    aria: {
        sortAscending: ": activar para ordenar la columna ascendente",
        sortDescending: ": activar para ordenar la columna descendente"
    }
};


// Helpers
function getVehiculoDto() {
    const idVal = $("#Id").val().trim();
    const dto = {
        placa: $("#Placa").val().trim(),
        marca: $("#Marca").val().trim(),
        modelo: $("#Modelo").val().trim(),
        anio: parseInt($("#Anio").val() || "0"),
        clienteId: $("#ClienteId").val()
    };
    // Solo enviar id si existe (edición)
    if (idVal) dto.id = idVal;
    return dto;
}

function cargarClientes() {
    $.get(urlC + "Listar", (resp) => {
        const s = $("#ClienteId");
        s.empty();
        (resp.data || []).forEach(c =>
            s.append(`<option value="${c.id}">${c.nombre} ${c.apellido} (${c.identificacion})</option>`)
        );
    });
}

function limpiarV() {
    $("#Id").val("");
    $("#Placa").val("");
    $("#Marca").val("");
    $("#Modelo").val("");
    $("#Anio").val("");
    $("#ClienteId").empty();
}

$(function () {
    // DataTable
    tblV = $("#tblVehiculos").DataTable({
        language: dtEs,
        ajax: { url: urlV + "Listar", dataSrc: "data" },
        columns: [
            { data: "placa" },
            { data: "marca" },
            { data: "modelo" },
            { data: "anio" },
            { data: "clienteNombreCompleto" },
            {
                data: "id",
                render: (id) => `
          <button class="btn btn-sm btn-warning me-1" onclick="editarV('${id}')">Editar</button>
          <button class="btn btn-sm btn-danger" onclick="eliminarV('${id}')">Eliminar</button>`
            }
        ]
    });

    // Botón Nuevo
    $("#btnNuevo").on("click", () => { limpiarV(); cargarClientes(); });

    // Submit del formulario (crear/editar)
    $("#frmVehiculo").on("submit", function (e) {
        e.preventDefault();
        const dto = getVehiculoDto();

        // Validaciones rápidas del lado cliente
        if (!dto.placa) return Swal.fire("Atención", "La placa es obligatoria.", "warning");
        if (!dto.marca) return Swal.fire("Atención", "La marca es obligatoria.", "warning");
        if (!dto.modelo) return Swal.fire("Atención", "El modelo es obligatorio.", "warning");
        if (!dto.anio || dto.anio < 1950 || dto.anio > 2100)
            return Swal.fire("Atención", "El año debe estar entre 1950 y 2100.", "warning");
        if (!dto.clienteId)
            return Swal.fire("Atención", "Debe seleccionar un cliente.", "warning");

        const accion = dto.id ? "Editar" : "Crear";
        const $btn = $(this).find("button[type='submit']");
        $btn.prop("disabled", true);

        $.ajax({
            url: urlV + accion,
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify(dto)
        })
            .done((res) => {
                if (res.ok) {
                    Swal.fire("Éxito", res.message, "success");
                    $("#mdlVehiculo").modal("hide");
                    tblV.ajax.reload();
                } else {
                    const detalle = (res.errors && res.errors.length) ? "<br>" + res.errors.join("<br>") : "";
                    Swal.fire("Atención", (res.message || "Validación") + detalle, "warning");
                }
            })
            .fail((xhr) => {
                const msg = xhr.responseText || "Error de red o del servidor.";
                Swal.fire("Error", msg, "error");
            })
            .always(() => $btn.prop("disabled", false));
    });
});

// Funciones globales para botones de la tabla
function editarV(id) {
    const row = $("#tblVehiculos").DataTable().rows().data().toArray().find(x => x.id === id);
    if (!row) return;
    $("#Id").val(row.id);
    $("#Placa").val(row.placa);
    $("#Marca").val(row.marca);
    $("#Modelo").val(row.modelo);
    $("#Anio").val(row.anio);
    cargarClientes();
    // Espera breve para que se carguen los options y luego selecciona el cliente actual
    setTimeout(() => $("#ClienteId").val(row.clienteId), 150);
    $("#mdlVehiculo").modal("show");
}

function eliminarV(id) {
    Swal.fire({ title: "¿Eliminar vehículo?", icon: "question", showCancelButton: true })
        .then(r => {
            if (!r.isConfirmed) return;
            $.ajax({
                url: urlV + "Eliminar",
                method: "POST",
                contentType: "application/json",
                data: JSON.stringify(id)
            })
                .done((res) => {
                    if (res.ok) { Swal.fire("Listo", res.message, "success"); tblV.ajax.reload(); }
                    else { Swal.fire("Atención", res.message, "warning"); }
                })
                .fail((xhr) => {
                    const msg = xhr.responseText || "Error de red o del servidor.";
                    Swal.fire("Error", msg, "error");
                });
        });
}
