let tblC;
const urlCt = "/Citas/";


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




/* helpers fecha-local para input datetime */
function toLocalInput(dt) {
    const d = new Date(dt);
    d.setSeconds(0, 0);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
        .toISOString().slice(0, 16);
}
function minNowLocal() {
    const now = new Date();
    now.setSeconds(0, 0);
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString().slice(0, 16);
}
function updateMinFecha() { $("#Fecha").attr("min", minNowLocal()); }

/*helpers de estado */
function estadoTexto(v) {
    const map = {
        0: "Ingresada", 1: "Cancelada", 2: "Concluida",
        "0": "Ingresada", "1": "Cancelada", "2": "Concluida",
        "Ingresada": "Ingresada", "Cancelada": "Cancelada", "Concluida": "Concluida"
    };
    return map[v] ?? String(v || "");
}
function estadoNumero(v) {
    const t = estadoTexto(v).toLowerCase();
    if (t === "cancelada") return 1;
    if (t === "concluida") return 2;
    return 0; // ingresada
}
function esActiva(estado) { return estadoNumero(estado) === 0; }

/* UI helpers */
function aplicarEstiloFila(row, data) {
    if (!esActiva(data.estado)) $(row).addClass("cita-off");
    else $(row).removeClass("cita-off");
}
function actualizarFilaEnMemoria(id, cambios) {
    const dt = $("#tblCitas").DataTable();
    const data = dt.rows().data().toArray();
    const obj = data.find(x => x.id === id);
    if (!obj) return;
    Object.assign(obj, cambios);
    dt.clear().rows.add(data).draw(false);
}

$(function () {
    updateMinFecha();

    tblC = $("#tblCitas").DataTable({
        language: dtEs,
        ajax: { url: urlCt + "Listar", dataSrc: "data" },
        columns: [
            { data: "clienteNombreCompleto" },
            { data: "vehiculoPlaca" },
            { data: "fecha", render: d => new Date(d).toLocaleString() },
            { data: "estado", render: d => estadoTexto(d) },
            { data: "notas" },
            {
                data: null, orderable: false,
                render: (row) => {
                    const accionesActivas = `
            <div class="btn-group">
              <button class="btn btn-sm btn-primary btn-edit" onclick="editarC('${row.id}')">Editar</button>
              <button class="btn btn-sm btn-success" onclick="cambiarEstado('${row.id}','Concluida')">Concluir</button>
              <button class="btn btn-sm btn-secondary" onclick="cambiarEstado('${row.id}','Cancelada')">Cancelar</button>
              <button class="btn btn-sm btn-danger" onclick="eliminarC('${row.id}')">Eliminar</button>
            </div>`;
                    if (esActiva(row.estado)) return accionesActivas;

                    // En inactivas: mantener SOLO Editar + badge del estado
                    return `
            <div class="d-flex align-items-center gap-2">
              <button class="btn btn-sm btn-primary btn-edit" onclick="editarC('${row.id}')">Editar</button>
              <span class="badge bg-secondary">${estadoTexto(row.estado)}</span>
            </div>`;
                }
            }
        ],
        createdRow: aplicarEstiloFila,
        rowCallback: aplicarEstiloFila
    });

    $("#btnNueva").on("click", () => {
        limpiarC();
        cargarClientes(() => $("#ClienteId").trigger("change"));
        updateMinFecha();
        // En NUEVA: estado fijo a Ingresada
        $("#Estado").val("0").prop("disabled", true);
    });

    $("#ClienteId").on("change", function () {
        const id = $(this).val();
        if (!id) return;
        $.get(urlCt + "ListarVehiculos", { clienteId: id }, resp => {
            const s = $("#VehiculoId"); s.empty();
            (resp.data || []).forEach(v => s.append(`<option value="${v.id}">${v.placa} - ${v.marca} ${v.modelo}</option>`));
        });
    });

    $("#frmCita").on("submit", function (e) {
        e.preventDefault();
        const dto = {
            id: $("#Id").val().trim() || null,
            clienteId: $("#ClienteId").val(),
            vehiculoId: $("#VehiculoId").val(),
            fecha: $("#Fecha").val(),
            notas: $("#Notas").val(),
            estado: parseInt($("#Estado").val() || "0", 10) // enviar número (enum)
        };
        const accion = dto.id ? "Editar" : "Crear";

        $.ajax({
            url: urlCt + accion, method: "POST",
            contentType: "application/json", data: JSON.stringify(dto)
        })
            .done(res => {
                if (res.ok) {
                    Swal.fire("Éxito", res.message, "success");
                    $("#mdlCita").modal("hide");
                    $("#tblCitas").DataTable().ajax.reload(null, false);
                } else Swal.fire("Atención", res.message, "warning");
            })
            .fail(xhr => Swal.fire("Error", xhr.responseText || "Error del servidor.", "error"));
    });
});

/* helpers para cargar combos / limpiar */
function cargarClientes(cb) {
    $.get(urlCt + "ListarClientes", resp => {
        const s = $("#ClienteId"); s.empty();
        (resp.data || []).forEach(c => s.append(`<option value="${c.id}">${c.nombre} ${c.apellido}</option>`));
        if (cb) cb();
    });
}
function limpiarC() { $("#Id,#Notas").val(""); $("#ClienteId,#VehiculoId").empty(); $("#Fecha").val(""); $("#Estado").val("0"); }

/* acciones tabla */
function editarC(id) {
    const row = $("#tblCitas").DataTable().rows().data().toArray().find(x => x.id === id);
    if (!row) return;

    $("#Id").val(row.id);
    cargarClientes(() => {
        $("#ClienteId").val(row.clienteId).trigger("change");
        setTimeout(() => { $("#VehiculoId").val(row.vehiculoId); }, 150);
    });
    $("#Fecha").val(toLocalInput(row.fecha));
    $("#Notas").val(row.notas || "");
    $("#Estado").prop("disabled", false).val(String(estadoNumero(row.estado)));
    updateMinFecha();
    $("#mdlCita").modal("show");
}

function cambiarEstado(id, estadoSolicitado) {
    $.ajax({
        url: urlCt + "CambiarEstado", method: "POST",
        contentType: "application/json",
        data: JSON.stringify({ citaId: id, estado: estadoSolicitado })
    })
        .done(res => {
            if (res.ok) {
                actualizarFilaEnMemoria(id, { estado: estadoSolicitado });
                Swal.fire("Listo", `Cita ${estadoTexto(estadoSolicitado).toLowerCase()}.`, "success");
            } else Swal.fire("Atención", res.message, "warning");
        })
        .fail(xhr => Swal.fire("Error", xhr.responseText || "No se pudo cambiar el estado.", "error"));
}

function eliminarC(id) {
    Swal.fire({ title: "¿Eliminar cita?", icon: "question", showCancelButton: true }).then(r => {
        if (!r.isConfirmed) return;
        $.ajax({
            url: urlCt + "Eliminar", method: "POST",
            contentType: "application/json", data: JSON.stringify(id)
        })
            .done(res => {
                if (res.ok) { Swal.fire("Listo", res.message, "success"); $("#tblCitas").DataTable().ajax.reload(null, false); }
                else Swal.fire("Atención", res.message, "warning");
            })
            .fail(xhr => Swal.fire("Error", xhr.responseText || "No se pudo eliminar.", "error"));
    });
}
