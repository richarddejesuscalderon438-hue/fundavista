// js/modules/asistencia.js
import { DB } from '../db.js';

document.addEventListener('DOMContentLoaded', () => {
    const fechaInput = document.getElementById('fecha-asistencia');
    if(fechaInput) fechaInput.valueAsDate = new Date();
});

window.generarListaAsistencia = async function() {
    const sesion = JSON.parse(sessionStorage.getItem('sesion_activa'));
    const todosEstudiantes = await DB.get('estudiantes');
    const todasInscripciones = await DB.get('inscripciones');
    const tabla = document.getElementById('lista-asistencia-tabla');
    
    if(!tabla) return;
    tabla.innerHTML = "";
    let listaFinal = [];

    if (sesion.rol === "Propietario" || sesion.rol === "Administrador") {
        listaFinal = todosEstudiantes;
    } else {
        // Filtrar solo alumnos del profesor logueado
        const nombreProfe = sesion.nombre.trim().toLowerCase();
        const idsMisEstudiantes = todasInscripciones
            .filter(ins => ins.nombreProfesor && ins.nombreProfesor.trim().toLowerCase() === nombreProfe)
            .map(ins => ins.estudianteId.toString());

        listaFinal = todosEstudiantes.filter(est => idsMisEstudiantes.includes(est.id.toString()));
    }

    if (listaFinal.length === 0) {
        tabla.innerHTML = "<tr><td colspan='2' style='text-align:center; color:red; padding:20px;'>No tienes alumnos inscritos.</td></tr>";
        return;
    }

    listaFinal.forEach(est => {
        tabla.innerHTML += `
            <tr>
                <td>${est.nombre}</td>
                <td>
                    <select class="select-asistencia" data-id="${est.id}">
                        <option value="Presente">✅ Presente</option>
                        <option value="Ausente">❌ Ausente</option>
                    </select>
                </td>
            </tr>`;
    });
    document.getElementById('btn-guardar-asistencia').style.display = "block";
}

window.guardarAsistencia = async function() {
    const fecha = document.getElementById('fecha-asistencia').value;
    const selects = document.querySelectorAll('.select-asistencia');
    
    // En la nube, guardamos cada día como un documento único usando la fecha como ID
    const registro = {
        id: fecha, // La fecha será el ID para que no se duplique el mismo día
        fecha: fecha,
        asistencias: []
    };

    selects.forEach(s => {
        registro.asistencias.push({ estudianteId: s.getAttribute('data-id'), estado: s.value });
    });

    await DB.save('asistencias', registro);
    alert("✅ Asistencia guardada en la nube");
}