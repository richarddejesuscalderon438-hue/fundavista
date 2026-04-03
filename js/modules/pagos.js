document.addEventListener('DOMContentLoaded', () => {
    cargarEstudiantesEnSelector();
    mostrarHistorialPagos();
});

function cargarEstudiantesEnSelector() {
    const select = document.getElementById('select-estudiante');
    const estudiantes = DB.get('estudiantes');
    select.innerHTML = '<option value="">Seleccione Estudiante</option>';
    estudiantes.forEach(est => {
        select.innerHTML += `<option value="${est.id}">${est.nombre}</option>`;
    });
}

function registrarPago() {
    const idEst = document.getElementById('select-estudiante').value;
    const monto = document.getElementById('monto').value;
    const concepto = document.getElementById('concepto').value;
    if (!idEst || !monto) return alert("Completa los datos");

    const pagos = DB.get('pagos');
    const estObj = DB.get('estudiantes').find(e => e.id == idEst);

    pagos.push({
        id: Date.now(),
        estudianteId: idEst,
        estudianteNombre: estObj.nombre,
        monto: parseFloat(monto),
        concepto,
        fecha: new Date().toISOString()
    });

    DB.save('pagos', pagos);
    alert("Pago registrado");
    location.reload();
}

function mostrarHistorialPagos() {
    const tabla = document.getElementById('lista-pagos');
    const pagos = DB.get('pagos');
    tabla.innerHTML = "";
    pagos.slice().reverse().forEach(p => {
        tabla.innerHTML += `
            <tr>
                <td>${new Date(p.fecha).toLocaleDateString()}</td>
                <td>${p.estudianteNombre}</td>
                <td>${p.concepto}</td>
                <td>$${p.monto.toLocaleString()}</td>
                <td>
                    <button onclick="verRecibo(${p.id})" style="background:#f39c12; color:white; border:none; padding:5px; border-radius:3px; cursor:pointer;">📄</button>
                    <button onclick="eliminarPago(${p.id})" style="background:red; color:white; border:none; padding:5px; border-radius:3px; cursor:pointer;">🗑️ Borrar</button>
                </td>
            </tr>`;
    });
}

function eliminarPago(id) {
    if(confirm("¿Seguro que deseas eliminar este pago?")) {
        let pagos = DB.get('pagos');
        pagos = pagos.filter(p => p.id !== id);
        DB.save('pagos', pagos);
        location.reload();
    }
}

function verRecibo(id) {
    window.open(`recibo.html?id=${id}`, '_blank', 'width=800,height=700');
}