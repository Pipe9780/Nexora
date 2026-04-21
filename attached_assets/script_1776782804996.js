const tasaDolar = 4000;

let registros = JSON.parse(localStorage.getItem("registros")) || [];

let editandoIndex = null;

actualizarPantalla();

document.getElementById("guardarBtn").addEventListener("click", function () {

    let fecha = document.getElementById("fecha").value;
    let horaInicio = document.getElementById("horaInicio").value;
    let horaFin = document.getElementById("horaFin").value;
    let ganancia = parseFloat(document.getElementById("ganancia").value);
    let moneda = document.getElementById("moneda").value;

    if (!fecha || !horaInicio || !horaFin || !ganancia) {
        alert("Completa todos los campos");
        return;
    }

    let nuevoRegistro = {
        fecha,
        inicio: horaInicio,
        fin: horaFin,
        dinero: ganancia,
        moneda
    };

    if (editandoIndex === null) {

        registros.push(nuevoRegistro);

    } else {

        registros[editandoIndex] = nuevoRegistro;

        editandoIndex = null;

        document.getElementById("guardarBtn").textContent = "Guardar Registro";

    }

    guardarEnMemoria();
    actualizarPantalla();
    limpiarCampos();

});

function guardarEnMemoria() {

    localStorage.setItem("registros", JSON.stringify(registros));

}

function eliminarRegistro(index) {

    let confirmarBorrado = confirm("¿Seguro que deseas eliminar este registro?");

    if (!confirmarBorrado) {
        return;
    }

    registros.splice(index, 1);

    guardarEnMemoria();

    actualizarPantalla();

}

function editarRegistro(index) {

    let registro = registros[index];

    document.getElementById("fecha").value = registro.fecha;
    document.getElementById("horaInicio").value = registro.inicio;
    document.getElementById("horaFin").value = registro.fin;
    document.getElementById("ganancia").value = registro.dinero;
    document.getElementById("moneda").value = registro.moneda;

    editandoIndex = index;

    document.getElementById("guardarBtn").textContent = "Actualizar Registro";

}

function actualizarPantalla() {

    let historial = document.getElementById("historial");
    historial.innerHTML = "";

    let hoy = new Date();

    let diaHoy = hoy.getDate();
    let mesHoy = hoy.getMonth();
    let añoHoy = hoy.getFullYear();

    let totalHoyUSD = 0;
    let totalHoyCOP = 0;

    let totalSemanaUSD = 0;
    let totalSemanaCOP = 0;

    let totalQuincenaUSD = 0;
    let totalQuincenaCOP = 0;

    let inicioSemana = new Date(hoy);
    inicioSemana.setDate(hoy.getDate() - hoy.getDay() + 1);

    let finSemana = new Date(inicioSemana);
    finSemana.setDate(inicioSemana.getDate() + 6);

    registros.forEach(function (registro, index) {

        let item = document.createElement("li");

        let fechaRegistro = new Date(registro.fecha + "T00:00:00");

        let diaRegistro = fechaRegistro.getDate();
        let mesRegistro = fechaRegistro.getMonth();
        let añoRegistro = fechaRegistro.getFullYear();

        let valorUSD;
        let valorCOP;

        if (registro.moneda === "USD") {
            valorUSD = registro.dinero;
            valorCOP = registro.dinero * tasaDolar;
        } else {
            valorCOP = registro.dinero;
            valorUSD = registro.dinero / tasaDolar;
        }

        item.innerHTML =
            `${registro.fecha} | ${registro.inicio}-${registro.fin} → ${registro.dinero} ${registro.moneda}
            <button class="btnEditar" onclick="editarRegistro(${index})">Editar</button>
            <button class="btnEliminar" onclick="eliminarRegistro(${index})">Eliminar</button>`;

        historial.appendChild(item);

        if (diaRegistro === diaHoy && mesRegistro === mesHoy && añoRegistro === añoHoy) {
            totalHoyUSD += valorUSD;
            totalHoyCOP += valorCOP;
        }

        if (fechaRegistro >= inicioSemana && fechaRegistro <= finSemana) {
            totalSemanaUSD += valorUSD;
            totalSemanaCOP += valorCOP;
        }

        let mismaQuincena =
            (diaHoy <= 15 && diaRegistro <= 15) ||
            (diaHoy > 15 && diaRegistro > 15);

        if (mismaQuincena && mesRegistro === mesHoy && añoRegistro === añoHoy) {
            totalQuincenaUSD += valorUSD;
            totalQuincenaCOP += valorCOP;
        }

    });

    document.getElementById("totalHoy").textContent =
        `${totalHoyUSD.toFixed(2)} USD / ${totalHoyCOP.toLocaleString()} COP`;

    document.getElementById("totalSemana").textContent =
        `${totalSemanaUSD.toFixed(2)} USD / ${totalSemanaCOP.toLocaleString()} COP`;

    document.getElementById("totalQuincena").textContent =
        `${totalQuincenaUSD.toFixed(2)} USD / ${totalQuincenaCOP.toLocaleString()} COP`;

}

function limpiarCampos() {

    document.getElementById("fecha").value = "";
    document.getElementById("horaInicio").value = "";
    document.getElementById("horaFin").value = "";
    document.getElementById("ganancia").value = "";

}