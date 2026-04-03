// js/modules/morosos.js

document.addEventListener('DOMContentLoaded', () => {
    const nombresMeses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    const fechaHoy = new Date();
    
    // Mostramos el mes actual según el sistema (en tu caso dirá Abril 2026)
    const tituloMes = document.getElementById('mes-actual-texto');
    if(tituloMes) {
        tituloMes.innerText = `Listado de Morosos: ${nombresMeses[fechaHoy.getMonth()]} ${fechaHoy.getFullYear()}`;
    }
    
    generarListaMorosos();
});

function generarListaMorosos() {
    const estudiantes = DB.get('estudiantes') || [];
    const pagos = DB.get('pagos') || [];
    const inscripciones = DB.get('inscripciones') || [];
    const tabla = document.getElementById('lista-morosos');
    
    if(!tabla) return;
    tabla.innerHTML = "";

    const fechaHoy = new Date();
    const mesHoy = fechaHoy.getMonth();
    const anioHoy = fechaHoy.getFullYear();

    // Filtramos estudiantes que NO tienen pago este mes
    const morosos = estudiantes.filter(est => {
        const tienePagoEsteMes = pagos.some(p => {
            const fp = new Date(p.fecha);
            return p.estudianteId.toString() === est.id.toString() && 
                   fp.getMonth() === mesHoy && 
                   fp.getFullYear() === anioHoy;
        });
        return !tienePagoEsteMes;
    });

    if (morosos.length === 0) {
        tabla.innerHTML = "<tr><td colspan='4' style='text-align:center; padding:20px;'>✅ Todos los estudiantes están al día este mes.</td></tr>";
        return;
    }

    morosos.forEach(m => {
        // Buscamos el nombre del curso en las inscripciones para que no salga vacío
        const inscripcion = inscripciones.find(ins => ins.estudianteId.toString() === m.id.toString());
        const nombreCurso = inscripcion ? inscripcion.nombreCurso : "Sin Inscripción";

        tabla.innerHTML += `
            <tr>
                <td>${m.nombre}</td>
                <td>${m.cedula}</td>
                <td>${nombreCurso}</td>
                <td><span style="color:red; font-weight:bold;">⚠️ Pendiente de Pago</span></td>
            </tr>`;
    });
}