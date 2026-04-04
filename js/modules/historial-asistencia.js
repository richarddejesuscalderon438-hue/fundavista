// js/modules/historial-asistencia.js
import { DB } from '../db.js';

document.addEventListener('DOMContentLoaded', () => {
    const fechaInput = document.getElementById('fecha-consulta');
    if(fechaInput) fechaInput.valueAsDate = new Date();
});

window.consultarAsistencia = async function() {
    const fecha = document.getElementById('fecha-consulta').value;
    const tabla = document.getElementById('tabla-historial-asistencia');
    const sesion = JSON.parse(sessionStorage.getItem('sesion_activa'));
    
    if(!tabla) return;
    tabla.innerHTML = "<tr><td colspan='2' style='text-align:center;'>Buscando en la nube...</td></tr>";

    // 1. Traer datos de Google Cloud
    const asistenciasDB = await DB.get('asistencias');
    const estudiantesDB = await DB.get('estudiantes');
    const todasInscripciones = await DB.get('inscripciones');

    // 2. Buscar el registro de ese día exacto
    const registroDia = asistenciasDB.find(reg => reg.fecha === fecha);

    if (!registroDia) {
        tabla.innerHTML = `<tr><td colspan='2' style='text-align:center; color:red; padding:20px;'>
            No hay registros para la fecha: ${fecha}
        </td></tr>`;
        return;
    }

    tabla.innerHTML = "";
    let listaAMostrar = [];

    // 3. Lógica de Filtrado por Rol
    if (sesion.rol === "Propietario" || sesion.rol === "Administrador") {
        listaAMostrar = registroDia.asistencias;
    } else {
        // Si es profesor, buscar sus alumnos inscritos
        const nombreProfe = sesion.nombre.trim().toLowerCase();
        const idsMisEstudiantes = todasInscripciones
            .filter(ins => ins.nombreProfesor && ins.nombreProfesor.trim().toLowerCase() === nombreProfe)
            .map(ins => ins.estudianteId.toString());

        listaAMostrar = registroDia.asistencias.filter(a => idsMisEstudiantes.includes(a.estudianteId.toString()));
    }

    if (listaAMostrar.length === 0) {
        tabla.innerHTML = "<tr><td colspan='2' style='text-align:center;'>No tienes alumnos registrados en esta fecha.</td></tr>";
        return;
    }

    // 4. Dibujar la tabla final
    listaAMostrar.forEach(reg => {
        const est = estudiantesDB.find(e => e.id.toString() === reg.estudianteId.toString());
        const nombre = est ? est.nombre : "Estudiante no encontrado";
        const color = reg.estado === "Presente" ? "#10b981" : "#ef4444";
        
        tabla.innerHTML += `
            <tr>
                <td>${nombre}</td>
                <td><strong style="color:${color}">${reg.estado}</strong></td>
            </tr>`;
    });
}