// js/modules/reportes.js
import { DB } from '../db.js';

document.addEventListener('DOMContentLoaded', async () => {
    console.log("Generando reportes desde la nube...");
    await actualizarReportes();
});

async function actualizarReportes() {
    const pagos = await DB.get('pagos');
    const inscripciones = await DB.get('inscripciones');
    const estudiantes = await DB.get('estudiantes');
    const notas = await DB.get('notas');

    // 1. REPORTE FINANCIERO
    const tablaFinanzas = document.getElementById('tabla-reporte-financiero');
    if (tablaFinanzas) {
        tablaFinanzas.innerHTML = "";
        const resumen = {};
        pagos.forEach(p => {
            const concepto = p.concepto || "Otros";
            if (!resumen[concepto]) resumen[concepto] = { total: 0, cant: 0 };
            resumen[concepto].total += parseFloat(p.monto || 0);
            resumen[concepto].cant += 1;
        });
        for (let c in resumen) {
            tablaFinanzas.innerHTML += `<tr><td>${c}</td><td>$${resumen[c].total.toLocaleString()}</td><td>${resumen[c].cant} pagos</td></tr>`;
        }
    }

    // 2. REPORTE DE CURSOS
    const tablaCursos = document.getElementById('tabla-reporte-cursos');
    if (tablaCursos) {
        tablaCursos.innerHTML = "";
        const resumenC = {};
        inscripciones.forEach(ins => {
            const nombreC = ins.nombreCurso || "Sin curso";
            resumenC[nombreC] = (resumenC[nombreC] || 0) + 1;
        });
        for (let curso in resumenC) {
            tablaCursos.innerHTML += `<tr><td>${curso}</td><td>${resumenC[curso]} estudiantes</td></tr>`;
        }
    }

    // 3. REPORTE ACADÉMICO
    const tablaNotas = document.getElementById('tabla-reporte-notas');
    if (tablaNotas) {
        tablaNotas.innerHTML = "";
        estudiantes.forEach(est => {
            let suma = 0, cuenta = 0;
            notas.forEach(ex => {
                const notaObj = ex.detalles.find(d => d.estudianteId.toString() === est.id.toString());
                if (notaObj && notaObj.nota !== "") {
                    suma += parseFloat(notaObj.nota);
                    cuenta++;
                }
            });
            const promedio = cuenta > 0 ? (suma / cuenta).toFixed(2) : "0.00";
            const color = promedio < 70 && cuenta > 0 ? 'red' : 'inherit';
            tablaNotas.innerHTML += `
                <tr style="color: ${color}">
                    <td>${est.nombre}</td>
                    <td>${cuenta}</td>
                    <td><strong>${promedio}</strong></td>
                    <td>${cuenta === 0 ? 'Sin evaluar' : (promedio < 70 ? '⚠️ Riesgo' : '✅ Bien')}</td>
                    <td><button onclick="verBoletin('${est.id}')" style="background:#3498db; color:white; border:none; padding:5px 10px; border-radius:3px; cursor:pointer;">Boletín</button></td>
                </tr>`;
        });
    }
}

// Funciones Globales
window.verBoletin = (id) => window.open(`boletin.html?id=${id}`, '_blank', 'width=800,height=900');

window.exportarExcel = () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.table_to_sheet(document.getElementById("tabla-reporte-financiero"));
    XLSX.utils.book_append_sheet(wb, ws, "Finanzas");
    XLSX.writeFile(wb, "Reporte_Fundavista.xlsx");
};