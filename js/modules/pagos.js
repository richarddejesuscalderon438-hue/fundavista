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
    const pagos = DB.get('pagos') || [];
    const estudiantes = DB.get('estudiantes') || [];
    tabla.innerHTML = "";

    pagos.slice().reverse().forEach(p => {
        // Buscamos el teléfono del estudiante para el WhatsApp
        const est = estudiantes.find(e => e.id.toString() === p.estudianteId.toString());
        const tel = est ? est.telefono : "";

        tabla.innerHTML += `
            <tr>
                <td>${new Date(p.fecha).toLocaleDateString()}</td>
                <td>${p.estudianteNombre}</td>
                <td>${p.concepto}</td>
                <td>$${p.monto.toLocaleString()}</td>
                <td>
                    <button onclick="verRecibo(${p.id})" title="Ver Recibo" style="background:#f39c12; color:white; border:none; padding:8px; border-radius:5px; cursor:pointer;">📄</button>
                    <button onclick="enviarWhatsApp('${tel}', '${p.estudianteNombre}', '${p.monto}', '${p.concepto}')" title="Enviar WhatsApp" style="background:#25d366; color:white; border:none; padding:8px; border-radius:5px; cursor:pointer;">📲</button>
                    <button onclick="eliminarPago(${p.id})" title="Eliminar" style="background:#e74c3c; color:white; border:none; padding:8px; border-radius:5px; cursor:pointer;">🗑️</button>
                </td>
            </tr>`;
    });
}

function enviarWhatsApp(telefono, nombre, monto, concepto) {
    if(!telefono) return alert("Este estudiante no tiene teléfono registrado");
    
    // Mensaje automático profesional
    const mensaje = encodeURIComponent(`*FUNDAVISTA - Recibo de Pago*%0A%0AHola *${nombre}*, hemos recibido tu pago de *$${monto}* por concepto de *${concepto}*.%0A%0AGracias por tu puntualidad. ✅`);
    
    // Abrir WhatsApp
    window.open(`https://wa.me/${telefono}?text=${mensaje}`, '_blank');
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