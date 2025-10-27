let tbl;
const urlBase = "/Clientes/";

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


//Helpers de cédula //
function soloDigitos(s) { return (s || "").replace(/\D/g, ""); }
function formatearCedula(digs) {
    const v = soloDigitos(digs).slice(0, 9);
    if (v.length <= 1) return v;
    if (v.length <= 5) return `${v[0]}-${v.slice(1)}`;
    return `${v[0]}-${v.slice(1, 5)}-${v.slice(5)}`;
}
function cedulaCompleta9d(s) { return soloDigitos(s).length === 9; }

$(function () {
    // cédula en máscara
    tbl = $("#tblClientes").DataTable({
        language: dtEs,
        ajax: { url: urlBase + "Listar", dataSrc: "data" },
        columns: [
            {
                data: "identificacion",
                render: (x) => formatearCedula(String(x || ""))
            },
            { data: "nombre" },
            { data: "apellido" },
            { data: "edad" },
            {
                data: "id",
                render: (id) => `
          <button class="btn btn-sm btn-warning me-1" onclick="editar('${id}')">Editar</button>
          <button class="btn btn-sm btn-danger" onclick="eliminarCliente('${id}')">Eliminar</button>`
            }
        ]
    });

    // Máscara en tiempo real
    $("#Identificacion").on("input", function () {
        const pos = this.selectionStart;
        const antes = this.value;
        const form = formatearCedula(antes);
        this.value = form;

        // ajuste simple del caret (opcional)
        const delta = form.length - antes.length;
        this.setSelectionRange(pos + delta, pos + delta);
    });

    $("#btnNuevo").on("click", limpiar);

    $("#frmCliente").on("submit", function (e) {
        e.preventDefault();

        const dto = getDto();
        const accion = dto.id ? "Editar" : "Crear";

        // ⬇️ Validaciones personalizadas (sin burbujas del navegador)
        const edad = parseInt($("#Edad").val() || "0", 10);
        if (!edad) {
            Swal.fire("Atención", "Debe indicar la edad.", "warning");
            $("#Edad").focus();
            return;
        }
        if (edad < 18) {
            Swal.fire("Atención", "No se pueden registrar menores de edad.", "warning");
            $("#Edad").focus();
            return;
        }

        const $btn = $(this).find("button[type='submit']");
        $btn.prop("disabled", true);

        $.ajax({
            url: urlBase + accion,
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify(dto)
        })
            .done((res) => {
                if (res.ok) {
                    Swal.fire("Éxito", res.message || "Operación exitosa", "success");
                    $("#mdlCliente").modal("hide");
                    tbl.ajax.reload();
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

function getDto() {
    const idVal = $("#Id").val().trim();
    const dto = {
        // enviamos SIEMPRE 9 dígitos puros al backend
        identificacion: soloDigitos($("#Identificacion").val()),
        nombre: $("#Nombre").val().trim(),
        apellido: $("#Apellido").val().trim(),
        edad: parseInt($("#Edad").val() || "0")
    };
    if (idVal) dto.id = idVal; // solo en edición
    return dto;
}

function limpiar() {
    $("#Id").val("");
    $("#Identificacion").val("");
    $("#Nombre").val("");
    $("#Apellido").val("");
    $("#Edad").val("");
}

function editar(id) {
    const row = tbl.rows().data().toArray().find(x => x.id === id);
    if (!row) return;
    $("#Id").val(row.id);
    $("#Identificacion").val(formatearCedula(String(row.identificacion || "")));
    $("#Nombre").val(row.nombre);
    $("#Apellido").val(row.apellido);
    $("#Edad").val(row.edad);
    $("#mdlCliente").modal("show");
}

function eliminarCliente(id) {
    Swal.fire({ title: "¿Eliminar?", icon: "question", showCancelButton: true })
        .then(r => {
            if (!r.isConfirmed) return;
            $.ajax({
                url: urlBase + "Eliminar",
                method: "POST",
                contentType: "application/json",
                data: JSON.stringify(id)
            })
                .done(res => {
                    if (res.ok) { Swal.fire("Listo", res.message, "success"); tbl.ajax.reload(); }
                    else { Swal.fire("Atención", res.message, "warning"); }
                })
                .fail((xhr) => {
                    const msg = xhr.responseText || "Error de red o del servidor.";
                    Swal.fire("Error", msg, "error");
                });
        });
}
