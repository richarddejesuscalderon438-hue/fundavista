// js/modules/pagos.js
import { DB } from '../db.js';

document.addEventListener('DOMContentLoaded', async () => {
    await cargarEstudiantesEnSelector();
    await mostrarHistorialPagos();
});

window.cargarEstudiantesEnSelector = async function() {
    const select = document.getElementById('select-estudiante');
    if (!select) return;

    // Traemos estudiantes de la nube
    const estudiantes = await DB.get('estudiantes');
    
    select.innerHTML = '<option value="">Seleccione Estudiante</option>';
    estudiantes.forEach(est => {
        select.innerHTML += `<option value="${est.id}">${est.nombre}</option>`;
    });
}

window.registrarPago = async function() {
    const idEst = document.getElementById('select-estudiante').value;
    const monto = document.getElementById('monto').value;
    const concepto = document.getElementById('concepto').value;

    if (!idEst || !monto) return alert("Completa los datos");

    const estudiantes = await DB.get('estudiantes');
    const estObj = estudiantes.find(e => e.id.toString() === idEst.toString());

    const nuevoPago = {
        id: Date.now().toString(),
        estudianteId: idEst,
        estudianteNombre: estObj.nombre,
        monto: parseFloat(monto),
        concepto,
        fecha: new Date().toISOString()
    };

    // GUARDAR EN LA NUBE
    await DB.save('pagos', nuevoPago);
    alert("✅ Pago registrado en la nube");
    location.reload();
}

window.mostrarHistorialPagos = async function() {
    const tabla = document.getElementById('lista-pagos');
    if (!tabla) return;

    const pagos = await DB.get('pagos');
    const estudiantes = await DB.get('estudiantes');
    
    tabla.innerHTML = "";

    // Ordenar por fecha (más reciente primero)
    pagos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    pagos.forEach(p => {
        const est = estudiantes.find(e => e.id.toString() === p.estudianteId.toString());
        const tel = est ? est.telefono : "";

        tabla.innerHTML += `
            <tr>
                <td>${new Date(p.fecha).toLocaleDateString()}</td>
                <td>${p.estudianteNombre}</td>
                <td>${p.concepto}</td>
                <td>$${p.monto.toLocaleString()}</td>
                <td>
                    <button onclick="verRecibo('${p.id}')" title="Ver Recibo" style="background:#f39c12; color:white; border:none; padding:8px; border-radius:5px; cursor:pointer;">📄</button>
                    <button onclick="enviarWhatsApp('${tel}', '${p.estudianteNombre}', '${p.monto}', '${p.concepto}')" title="WhatsApp" style="background:#25d366; color:white; border:none; padding:8px; border-radius:5px; cursor:pointer;">📲</button>
                    <button onclick="eliminarPago('${p.id}')" title="Eliminar" style="background:#e74c3c; color:white; border:none; padding:8px; border-radius:5px; cursor:pointer;">🗑️</button>
                </td>
            </tr>`;
    });
}

window.eliminarPago = async function(id) {
    if (confirm("¿Eliminar este registro de la nube?")) {
        await DB.delete('pagos', id);
        location.reload();
    }
}

window.verRecibo = function(id) {
    window.open(`recibo.html?id=${id}`, '_blank', 'width=800,height=700');
}

window.enviarWhatsApp = function(telefono, nombre, monto, concepto) {
    if(!telefono) return alert("Sin teléfono registrado");
    const mensaje = encodeURIComponent(`*FUNDAVISTA*%0A%0AHola *${nombre}*, recibimos tu pago de *$${monto}* por *${concepto}*. ✅`);
    window.open(`https://wa.me/${telefono}?text=${mensaje}`, '_blank');
}