document.addEventListener('DOMContentLoaded', () => {
    cargarDatosInscripcion();
    mostrarInscripciones();
});

function cargarDatosInscripcion() {
    const est = document.getElementById('select-estudiante-ins');
    const cur = document.getElementById('select-curso-ins');
    const estudiantes = DB.get('estudiantes') || [];
    const cursos = DB.get('cursos_grupos') || [];

    est.innerHTML = '<option value="">Seleccionar Estudiante...</option>';
    estudiantes.forEach(e => { est.innerHTML += `<option value="${e.id}">${e.nombre}</option>`; });

    cur.innerHTML = '<option value="">Seleccionar Curso y Profesor...</option>';
    cursos.forEach(c => { cur.innerHTML += `<option value="${c.id}">${c.materia} - Prof. ${c.profesor}</option>`; });
}

function registrarInscripcionReal() {
    const idEst = document.getElementById('select-estudiante-ins').value;
    const idCur = document.getElementById('select-curso-ins').value;

    if (!idEst || !idCur) return alert("Seleccione estudiante y curso");

    const inscripciones = DB.get('inscripciones') || [];
    const estObj = DB.get('estudiantes').find(e => e.id == idEst);
    const curObj = DB.get('cursos_grupos').find(c => c.id == idCur);

    // GUARDAMOS TODA LA INFORMACIÓN CLAVE
    inscripciones.push({
        id: Date.now(),
        estudianteId: idEst.toString(),
        nombreEstudiante: estObj.nombre,
        cursoId: idCur.toString(),
        nombreCurso: curObj.materia,
        nombreProfesor: curObj.profesor, // ESTO ES LO QUE EL MAESTRO BUSCARÁ
        fecha: new Date().toLocaleDateString()
    });

    DB.save('inscripciones', inscripciones);
    alert("✅ Inscrito con éxito");
    location.reload();
}

function mostrarInscripciones() {
    const tabla = document.getElementById('lista-inscripciones');
    const inscripciones = DB.get('inscripciones') || [];
    tabla.innerHTML = "";
    inscripciones.forEach(ins => {
        tabla.innerHTML += `<tr>
            <td>${ins.nombreEstudiante}</td>
            <td>${ins.nombreCurso} (Prof. ${ins.nombreProfesor})</td>
            <td>${ins.fecha}</td>
            <td><button onclick="eliminarInscripcion(${ins.id})" style="background:red; color:white; border:none; padding:5px; border-radius:3px; cursor:pointer;">Eliminar</button></td>
        </tr>`;
    });
}

function eliminarInscripcion(id) {
    if(confirm("¿Borrar?")) {
        let ins = DB.get('inscripciones').filter(i => i.id !== id);
        DB.save('inscripciones', ins);
        location.reload();
    }
}