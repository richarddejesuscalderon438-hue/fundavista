// js/modules/morosos.js
import { DB } from '../db.js';

document.addEventListener('DOMContentLoaded', async () => {
    const nombresMeses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    const fechaHoy = new Date();
    document.getElementById('mes-actual-texto').innerText = `Morosos de: ${nombresMeses[fechaHoy.getMonth()]} ${fechaHoy.getFullYear()}`;
    await generarListaMorosos();
});

async function generarListaMorosos() {
    const estudiantes = await DB.get('estudiantes');
    const pagos = await DB.get('pagos');
    const inscripciones = await DB.get('inscripciones');
    const tabla = document.getElementById('lista-morosos');
    
    if(!tabla) return;
    tabla.innerHTML = "<tr><td colspan='4' style='text-align:center;'>Analizando deudas en la nube...</td></tr>";

    const fechaHoy = new Date();
    const mesHoy = fechaHoy.getMonth();
    const anioHoy = fechaHoy.getFullYear();

    const morosos = estudiantes.filter(est => {
        const tienePago = pagos.some(p => {
            const fp = new Date(p.fecha);
            return p.estudianteId.toString() === est.id.toString() && fp.getMonth() === mesHoy && fp.getFullYear() === anioHoy;
        });
        return !tienePago;
    });

    tabla.innerHTML = "";
    if (morosos.length === 0) {
        tabla.innerHTML = "<tr><td colspan='4' style='text-align:center;'>✅ Todos están al día este mes.</td></tr>";
        return;
    }

    morosos.forEach(m => {
        const ins = inscripciones.find(i => i.estudianteId.toString() === m.id.toString());
        const curso = ins ? ins.nombreCurso : "Sin inscripción";
        tabla.innerHTML += `
            <tr>
                <td>${m.nombre}</td>
                <td>${m.cedula}</td>
                <td>${curso}</td>
                <td><span style="color:#ef4444; font-weight:bold;">⚠️ Pendiente</span></td>
            </tr>`;
    });
}