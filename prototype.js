(function () {
    var DEFAULTS = {
        sede: "San Isidro",
        fecha: "2026-11-20",
        horario: "17:00–18:00",
        personas: "4 personas",
        tipo: "Cubículo grupal",
        equipamiento: "Con enchufes",
        cubiculo: "Cubículo 07"
    };

    // Referencia provisional: valores originales de los listados de disponibilidad.
    // No se crean copias de estos espacios para las demás sedes de los filtros.
    var ESPACIOS = {
        "cubiculo-07": {
        espacioId: "cubiculo-07", cubiculo: "Cubículo 07", sede: "San Isidro",
        piso: "Piso 1", pabellon: "Pabellón B", capacidad: 4,
        tipo: "Cubículo grupal", equipamiento: "Con enchufes", caracteristicas: "Enchufes · Conexión wifi"
        },
        "cubiculo-09": {
        espacioId: "cubiculo-09", cubiculo: "Cubículo 09", sede: "San Isidro",
        piso: "Piso 2", pabellon: "Pabellón B", capacidad: 4,
        tipo: "Cubículo grupal", equipamiento: "Con enchufes", caracteristicas: "Enchufes · Conexión wifi"
        },
        "cubiculo-03": {
        espacioId: "cubiculo-03", cubiculo: "Cubículo 03", sede: "San Isidro",
        piso: "Piso 1", pabellon: "Pabellón B", capacidad: 4,
        tipo: "No especificado", equipamiento: "No especificado", caracteristicas: "No especificadas"
        },
        "sala-grupal-02": {
        espacioId: "sala-grupal-02", cubiculo: "Sala grupal 02", sede: "San Isidro",
        piso: "Piso 2", pabellon: "", capacidad: 6,
        tipo: "Sala grupal", equipamiento: "Con enchufes", caracteristicas: "Mesa grupal · Sillas · Enchufes"
        }
    };

    function getEspacio(id) {
        if (Object.prototype.hasOwnProperty.call(ESPACIOS, id)) return ESPACIOS[id];
        // Compatibilidad con las selecciones guardadas antes de añadir identificadores.
        for (var key in ESPACIOS) {
        if (ESPACIOS[key].cubiculo === id) return ESPACIOS[key];
        }
        return ESPACIOS["cubiculo-07"];
    }

    var MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

    function loadState() {
        try {
        var saved = JSON.parse(sessionStorage.getItem("miupc_filtros") || "{}");
        return Object.assign({}, DEFAULTS, saved);
        } catch (e) {
        return Object.assign({}, DEFAULTS);
        }
    }

    function saveState(state) {
        try {
        sessionStorage.setItem("miupc_filtros", JSON.stringify(state));
        } catch (e) {}
    }

    function saveReserva(reserva) {
        try {
        sessionStorage.setItem("miupc_reserva", JSON.stringify(reserva));
        } catch (e) {}
    }

    function loadReserva() {
        try {
        var saved = JSON.parse(sessionStorage.getItem("miupc_reserva") || "null");
        if (saved) {
            var changed = false;
            // Completar una reserva anterior una sola vez, sin usar los filtros actuales.
            if (!saved.espacioId) {
            saved = Object.assign({}, saved, getEspacio(saved.cubiculo));
            changed = true;
            }
            if (!saved.estado) {
            saved.estado = "reservada";
            changed = true;
            }
            if (changed) saveReserva(saved);
            return saved;
        }
        } catch (e) {}
        // La reserva de demostración no depende de los filtros de búsqueda.
        var demo = Object.assign({}, DEFAULTS, getEspacio("cubiculo-07"), { estado: "reservada" });
        saveReserva(demo);
        return demo;
    }

    function formatFecha(isoDate) {
        if (!isoDate || isoDate.indexOf("-") === -1) {
        return { corta: "20 nov", larga: "20 nov 2026" };
        }
        var parts = isoDate.split("-");
        var year = parts[0];
        var monthIndex = parseInt(parts[1], 10) - 1;
        var day = parseInt(parts[2], 10);
        var mes = MESES[monthIndex] || "nov";
        return {
        corta: day + " " + mes,
        larga: day + " " + mes + " " + year
        };
    }

    function getViewData(data) {
        var fechas = formatFecha(data.fecha);
        var mensajes = {
        reservada: "Tu espacio está reservado.",
        activa: "Tu reserva está activa.",
        cancelada: "Tu reserva está cancelada."
        };
        return Object.assign({}, data, {
        fechaCorta: fechas.corta,
        fechaTexto: fechas.larga,
        capacidadTexto: data.capacidad + " personas",
        estadoTexto: data.estado ? data.estado.charAt(0).toUpperCase() + data.estado.slice(1) : "",
        estadoDescripcion: mensajes[data.estado],
        pabellonPiso: (data.pabellon ? data.pabellon + " · " : "") + data.piso,
        ubicacion: "Biblioteca (" + data.sede + ") · " + (data.pabellon ? data.pabellon + " · " : "") + data.piso
        });
    }

    function renderState(state) {
        var data = document.body.getAttribute("data-state") === "reserva" ? reserva : state;
        var viewData = getViewData(data);

        var bindings = document.querySelectorAll("[data-bind]");
        for (var i = 0; i < bindings.length; i++) {
        var scope = bindings[i].closest("[data-espacio]");
        var bindingData = viewData;
        if (scope) {
            var id = scope.getAttribute("data-espacio");
            var espacio = getEspacio(id === "seleccion" ? state.espacioId || state.cubiculo : id);
            bindingData = getViewData(id === "reserva" ? reserva : Object.assign({}, state, espacio));
        }
        var key = bindings[i].getAttribute("data-bind");
        if (bindingData[key]) {
            bindings[i].textContent = bindingData[key];
        }
        }

        var inputs = document.querySelectorAll("[data-filter]");
        for (var j = 0; j < inputs.length; j++) {
        var filterKey = inputs[j].getAttribute("data-filter");
        var inputState = inputs[j].closest("[data-editar-filtros]") && filtrosTemporales ? filtrosTemporales : state;
        if (inputState[filterKey] !== undefined) {
            inputs[j].value = inputState[filterKey];
        }
        }

        // Reutilizar las tarjetas y acciones según el estado de la única reserva.
        var elements = document.querySelectorAll("[data-estados]");
        for (var k = 0; k < elements.length; k++) {
        var estados = elements[k].getAttribute("data-estados").split(" ");
        if (estados.indexOf(reserva.estado) !== -1) {
            elements[k].classList.remove("is-hidden");
        } else {
            elements[k].classList.add("is-hidden");
        }
        }
    }

    var state = loadState();
    var reserva = loadReserva();
    var filtrosTemporales = null;
    var modalPendiente = null;
    renderState(state);

    // Escuchar cambios en selects e inputs de filtros
    var filterInputs = document.querySelectorAll("[data-filter]");
    for (var k = 0; k < filterInputs.length; k++) {
        filterInputs[k].addEventListener("change", function () {
        var key = this.getAttribute("data-filter");
        if (this.closest("[data-editar-filtros]")) {
            if (!filtrosTemporales) filtrosTemporales = Object.assign({}, state);
            filtrosTemporales[key] = this.value;
        } else {
            state[key] = this.value;
            saveState(state);
        }
        renderState(state);
        });
    }

    // Cambio entre secciones dentro de las páginas multi-pantalla
    var panels = document.querySelectorAll(".wireframe-panel");
    var triggers = document.querySelectorAll("[data-show], [data-espacio-id], [data-modal]");

    function changeEstado(estado) {
        var puedeActivar = estado === "activa" && reserva.estado === "reservada";
        var puedeCancelar = estado === "cancelada" && (reserva.estado === "reservada" || reserva.estado === "activa");
        if (!puedeActivar && !puedeCancelar) return false;
        reserva.estado = estado;
        saveReserva(reserva);
        renderState(state);
        return true;
    }

    function focusPanel() {
        var title = document.querySelector(".wireframe-panel:not(.is-hidden) .screen-title");
        if (title) {
        title.setAttribute("tabindex", "-1");
        title.focus({ preventScroll: true });
        }
    }

    function openModal(id, opener) {
        var element = document.getElementById(id);
        if (!element || !window.bootstrap || modalPendiente) return;
        reserva = loadReserva();
        var action = element.getAttribute("data-confirmacion");
        if ((action === "activa" && reserva.estado !== "reservada") ||
            (action === "cancelada" && reserva.estado !== "reservada" && reserva.estado !== "activa")) {
        showPanel("screen-w07");
        return;
        }
        var button = element.querySelector("[data-modal-confirmar]");
        button.disabled = false;
        modalPendiente = {
        element: element,
        instance: bootstrap.Modal.getOrCreateInstance(element),
        opener: opener,
        action: action,
        original: JSON.stringify(reserva),
        datos: Object.assign({}, state, getEspacio(state.espacioId || state.cubiculo), { estado: "reservada" }),
        confirmado: false,
        destino: null
        };
        renderState(state);
        modalPendiente.instance.show(opener);
    }

    var modals = document.querySelectorAll("[data-confirmacion]");
    for (var n = 0; n < modals.length; n++) {
        modals[n].addEventListener("shown.bs.modal", function () {
        // La opción de desistir recibe el foco inicial, incluida la cancelación destructiva.
        this.querySelector("[data-modal-volver]").focus();
        });
        modals[n].addEventListener("hidden.bs.modal", function () {
        if (!modalPendiente || modalPendiente.element !== this) return;
        var pending = modalPendiente;
        modalPendiente = null;
        if (pending.destino) {
            showPanel(pending.destino);
            focusPanel();
        } else if (pending.opener && pending.opener.getClientRects().length) {
            pending.opener.focus({ preventScroll: true });
        } else {
            focusPanel();
        }
        });
        modals[n].querySelector("[data-modal-confirmar]").addEventListener("click", function () {
        if (!modalPendiente || modalPendiente.element !== this.closest(".modal") || modalPendiente.confirmado) return;
        var pending = modalPendiente;
        pending.confirmado = true;
        this.disabled = true;
        // No actuar sobre una reserva que haya cambiado mientras el modal estaba abierto.
        reserva = loadReserva();
        if (pending.action !== "nueva" && JSON.stringify(reserva) !== pending.original) {
            renderState(state);
            pending.destino = "screen-w07";
        } else if (pending.action === "nueva") {
            reserva = pending.datos;
            saveReserva(reserva);
            renderState(state);
            pending.destino = "screen-w06";
        } else {
            pending.destino = changeEstado(pending.action) ? (pending.action === "cancelada" ? "screen-w11" : "screen-w13") : "screen-w07";
        }
        pending.instance.hide();
        });
    }

    function showPanel(targetId, opener) {
        // Navegar a una confirmación nunca cambia el estado de la reserva.
        if ((targetId === "screen-w11" && reserva.estado !== "cancelada") ||
            (targetId === "screen-w13" && reserva.estado !== "activa") ||
            (targetId === "screen-w10" && reserva.estado === "cancelada") ||
            (targetId === "screen-w12" && reserva.estado !== "reservada") ||
            (targetId === "screen-w06" && reserva.estado !== "reservada")) {
        targetId = "screen-w07";
        }
        // W10 y W12 conservan sus identificadores, ahora como modales sobre el panel actual.
        if (targetId === "screen-w10" || targetId === "screen-w12") {
        openModal(targetId, opener);
        return;
        }
        var target = document.getElementById(targetId);
        if (!target || !target.classList.contains("wireframe-panel")) {
        for (var i = 0; i < panels.length; i++) {
            if (!panels[i].classList.contains("is-hidden")) return;
        }
        target = panels[0];
        if (!target) return;
        }
        // W20 edita una copia; salir del panel descarta lo que no se haya aplicado.
        if (target.hasAttribute("data-editar-filtros")) {
        filtrosTemporales = Object.assign({}, state);
        renderState(state);
        } else if (filtrosTemporales) {
        filtrosTemporales = null;
        renderState(state);
        }
        for (var i = 0; i < panels.length; i++) {
        panels[i].classList.add("is-hidden");
        }
        target.classList.remove("is-hidden");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    for (var m = 0; m < triggers.length; m++) {
        triggers[m].addEventListener("click", function () {
        if (this.hasAttribute("data-modal")) {
            openModal(this.getAttribute("data-modal"), this);
            return;
        }
        if (this.hasAttribute("data-aplicar-filtros")) {
            if (!filtrosTemporales) return;
            state = Object.assign({}, filtrosTemporales);
            saveState(state);
            filtrosTemporales = null;
            renderState(state);
        }
        var espacioId = this.getAttribute("data-espacio-id");
        if (espacioId) {
            var espacio = getEspacio(espacioId);
            state.espacioId = espacio.espacioId;
            state.cubiculo = espacio.cubiculo;
            var horario = this.getAttribute("data-horario");
            if (horario) state.horario = horario;
            saveState(state);
            renderState(state);
        }
        if (this.hasAttribute("data-show")) showPanel(this.getAttribute("data-show"), this);
        });
    }

    var params = new URLSearchParams(window.location.search);
    var initialScreen = params.get("pantalla");
    if (initialScreen) {
        showPanel("screen-" + initialScreen);
    }

    // Al volver desde el historial, no recuperar una edición pendiente de W20.
    window.addEventListener("pageshow", function (event) {
        if (!event.persisted) return;
        var editPanel = document.getElementById("screen-w20");
        if (!editPanel) return;
        state = loadState();
        filtrosTemporales = editPanel.classList.contains("is-hidden") ? null : Object.assign({}, state);
        renderState(state);
    });

    var zoomBtn = document.getElementById("btn-ampliar-croquis");
    var croquisBox = document.getElementById("croquis-container");
    if (zoomBtn && croquisBox) {
        zoomBtn.addEventListener("click", function () {
        croquisBox.classList.toggle("ampliado");
        });
    }
})();
