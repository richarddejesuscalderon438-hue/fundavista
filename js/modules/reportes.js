// js/modules/reportes.js

document.addEventListener('DOMContentLoaded', () => {
    console.log("Cargando reportes actualizados...");
    generarReporteFinanciero();
    generarReporteCursos();
    generarReporteAcademico();
});

// 1. REPORTE DE INGRESOS
function generarReporteFinanciero() {
    const tabla = document.getElementById('tabla-reporte-financiero');
    if (!tabla) return;
    tabla.innerHTML = "";

    const pagos = DB.get('pagos') || [];
    const resumen = {};

    pagos.forEach(pago => {
        const concepto = pago.concepto || "Otros";
        if (!resumen[concepto]) resumen[concepto] = { total: 0, cant: 0 };
        resumen[concepto].total += parseFloat(pago.monto || 0);
        resumen[concepto].cant += 1;
    });

    if (Object.keys(resumen).length === 0) {
        tabla.innerHTML = "<tr><td colspan='3' style='text-align:center;'>No hay pagos registrados</td></tr>";
        return;
    }

    for (const concepto in resumen) {
        tabla.innerHTML += `
            <tr>
                <td>${concepto}</td>
                <td>$${resumen[concepto].total.toLocaleString()}</td>
                <td>${resumen[concepto].cant} pagos</td>
            </tr>`;
    }
}

// 2. REPORTE DE CURSOS (Aquí corregimos el 'undefined')
function generarReporteCursos() {
    const tabla = document.getElementById('tabla-reporte-cursos');
    if (!tabla) return;
    tabla.innerHTML = "";

    const inscripciones = DB.get('inscripciones') || [];
    const resumenCursos = {};

    inscripciones.forEach(ins => {
        // CORRECCIÓN: Ahora buscamos 'nombreCurso' que es el campo nuevo
        const nombreDelCurso = ins.nombreCurso || ins.curso || "Sin curso asignado";
        
        if (!resumenCursos[nombreDelCurso]) {
            resumenCursos[nombreDelCurso] = 0;
        }
        resumenCursos[nombreDelCurso] += 1;
    });

    if (Object.keys(resumenCursos).length === 0) {
        tabla.innerHTML = "<tr><td colspan='2' style='text-align:center;'>No hay inscripciones registradas</td></tr>";
        return;
    }

    for (const curso in resumenCursos) {
        tabla.innerHTML += `
            <tr>
                <td>${curso}</td>
                <td>${resumenCursos[curso]} estudiantes</td>
            </tr>`;
    }
}

// 3. REPORTE ACADÉMICO (PROMEDIOS)
function generarReporteAcademico() {
    const tabla = document.getElementById('tabla-reporte-notas');
    if (!tabla) return;
    tabla.innerHTML = "";

    const estudiantes = DB.get('estudiantes') || [];
    const todasNotas = DB.get('notas') || [];

    if (estudiantes.length === 0) {
        tabla.innerHTML = "<tr><td colspan='5' style='text-align:center;'>No hay estudiantes registrados</td></tr>";
        return;
    }

    estudiantes.forEach(est => {
        let suma = 0;
        let cuenta = 0;

        todasNotas.forEach(examen => {
            const notaObj = examen.detalles.find(d => d.estudianteId == est.id.toString());
            if (notaObj && notaObj.nota !== "") {
                suma += parseFloat(notaObj.nota);
                cuenta++;
            }
        });

        const promedio = cuenta > 0 ? (suma / cuenta).toFixed(2) : "0.00";
        const color = (parseFloat(promedio) < 70 && cuenta > 0) ? 'red' : 'inherit';
        const estatus = cuenta === 0 ? 'Sin evaluar' : (promedio < 70 ? '⚠️ Riesgo' : '✅ Bien');

        tabla.innerHTML += `
            <tr style="color: ${color}">
                <td>${est.nombre}</td>
                <td>${cuenta}</td>
                <td><strong>${promedio}</strong></td>
                <td>${estatus}</td>
                <td>
                    <button onclick="verBoletin(${est.id})" style="background:#3498db; color:white; border:none; padding:5px 10px; border-radius:3px; cursor:pointer;">Ver Boletín</button>
                </td>
            </tr>`;
    });
}

function verBoletin(id) {
    window.open(`boletin.html?id=${id}`, '_blank', 'width=800,height=900');
}
// Esta función convierte la tabla de reportes en un archivo Excel real
function exportarExcel() {
    // 1. Creamos el libro de Excel
    const wb = XLSX.utils.book_new();
    
    // 2. Buscamos la tabla de finanzas en tu página de reportes
    const tablaFinanzas = document.getElementById("tabla-reporte-financiero");
    
    if(!tablaFinanzas) {
        return alert("No hay datos en la tabla para exportar.");
    }

    // 3. Convertimos esa tabla de HTML a una hoja de Excel
    const ws = XLSX.utils.table_to_sheet(tablaFinanzas);
    
    // 4. Agregamos la hoja al libro y le ponemos nombre
    XLSX.utils.book_append_sheet(wb, ws, "Finanzas Fundavista");
    
    // 5. Descargamos el archivo en tu PC
    XLSX.writeFile(wb, "Reporte_Fundavista_Finanzas.xlsx");
}