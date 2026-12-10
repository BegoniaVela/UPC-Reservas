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

    function renderState(state) {
        var fechas = formatFecha(state.fecha);
        var viewData = Object.assign({}, state, {
        fechaCorta: fechas.corta,
        fechaTexto: fechas.larga
        });

        var bindings = document.querySelectorAll("[data-bind]");
        for (var i = 0; i < bindings.length; i++) {
        var key = bindings[i].getAttribute("data-bind");
        if (viewData[key]) {
            bindings[i].textContent = viewData[key];
        }
        }

        var inputs = document.querySelectorAll("[data-filter]");
        for (var j = 0; j < inputs.length; j++) {
        var filterKey = inputs[j].getAttribute("data-filter");
        if (state[filterKey]) {
            inputs[j].value = state[filterKey];
        }
        }
    }

    var state = loadState();
    renderState(state);

    // Escuchar cambios en selects e inputs de filtros
    var filterInputs = document.querySelectorAll("[data-filter]");
    for (var k = 0; k < filterInputs.length; k++) {
        filterInputs[k].addEventListener("change", function () {
        var key = this.getAttribute("data-filter");
        state[key] = this.value;
        saveState(state);
        renderState(state);
        });
    }

    // Cambio entre secciones dentro de las páginas multi-pantalla
    var panels = document.querySelectorAll(".wireframe-panel");
    var triggers = document.querySelectorAll("[data-show]");

    function showPanel(targetId) {
        if (!targetId) return;
        for (var i = 0; i < panels.length; i++) {
        panels[i].classList.add("is-hidden");
        }
        var target = document.getElementById(targetId);
        if (target) {
        target.classList.remove("is-hidden");
        window.scrollTo({ top: 0, behavior: "smooth" });
        }
    }

    for (var m = 0; m < triggers.length; m++) {
        triggers[m].addEventListener("click", function () {
        var cubiculo = this.getAttribute("data-cubiculo");
        if (cubiculo) {
            state.cubiculo = cubiculo;
            saveState(state);
            renderState(state);
        }
        showPanel(this.getAttribute("data-show"));
        });
    }

    var params = new URLSearchParams(window.location.search);
    var initialScreen = params.get("pantalla");
    if (initialScreen) {
        showPanel("screen-" + initialScreen);
    }

    var zoomBtn = document.getElementById("btn-ampliar-croquis");
    var croquisBox = document.getElementById("croquis-container");
    if (zoomBtn && croquisBox) {
        zoomBtn.addEventListener("click", function () {
        croquisBox.classList.toggle("ampliado");
        });
    }
})();