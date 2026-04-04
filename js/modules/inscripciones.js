// js/modules/inscripciones.js
import { DB } from '../db.js';

document.addEventListener('DOMContentLoaded', async () => {
    await cargarDatosInscripcion();
    await mostrarInscripciones();
});

window.cargarDatosInscripcion = async function() {
    const est = document.getElementById('select-estudiante-ins');
    const cur = document.getElementById('select-curso-ins');
    if(!est || !cur) return;

    const estudiantes = await DB.get('estudiantes');
    const cursos = await DB.get('cursos_grupos');

    est.innerHTML = '<option value="">Seleccionar Estudiante...</option>';
    estudiantes.forEach(e => { est.innerHTML += `<option value="${e.id}">${e.nombre}</option>`; });

    cur.innerHTML = '<option value="">Seleccionar Curso y Profesor...</option>';
    cursos.forEach(c => { cur.innerHTML += `<option value="${c.id}">${c.materia} - ${c.profesor}</option>`; });
}

window.registrarInscripcionReal = async function() {
    const idEst = document.getElementById('select-estudiante-ins').value;
    const idCur = document.getElementById('select-curso-ins').value;
    if (!idEst || !idCur) return alert("Selecciona ambos campos");

    const estudiantes = await DB.get('estudiantes');
    const cursos = await DB.get('cursos_grupos');

    const estObj = estudiantes.find(e => e.id.toString() === idEst.toString());
    const curObj = cursos.find(c => c.id.toString() === idCur.toString());

    const nuevaIns = {
        id: Date.now().toString(),
        estudianteId: idEst.toString(),
        nombreEstudiante: estObj.nombre,
        nombreCurso: curObj.materia,
        nombreProfesor: curObj.profesor,
        fecha: new Date().toLocaleDateString()
    };

    await DB.save('inscripciones', nuevaIns);
    alert("✅ Inscripción guardada en la nube");
    location.reload();
}

window.mostrarInscripciones = async function() {
    const tabla = document.getElementById('lista-inscripciones');
    if(!tabla) return;
    const inscripciones = await DB.get('inscripciones');
    tabla.innerHTML = "";
    inscripciones.forEach(ins => {
        tabla.innerHTML += `<tr>
            <td>${ins.nombreEstudiante}</td>
            <td>${ins.nombreCurso} (Prof. ${ins.nombreProfesor})</td>
            <td>${ins.fecha}</td>
            <td><button onclick="eliminarInscripcion('${ins.id}')" style="background:red;color:white;border:none;padding:5px;cursor:pointer;">Eliminar</button></td>
        </tr>`;
    });
}

window.eliminarInscripcion = async function(id) {
    if(confirm("¿Eliminar inscripción?")) {
        await DB.delete('inscripciones', id);
        location.reload();
    }
}