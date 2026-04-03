document.addEventListener('DOMContentLoaded', () => {
    cargarProfesores();
    mostrarCursos();
});

function cargarProfesores() {
    const select = document.getElementById('select-profe-asignar');
    const usuarios = DB.get('usuarios');
    const profesores = usuarios.filter(u => u.rol === 'Profesor');
    select.innerHTML = '<option value="">Seleccione al Profesor</option>';
    profesores.forEach(p => { select.innerHTML += `<option value="${p.nombre}">${p.nombre}</option>`; });
}

function guardarNuevoCurso() {
    const materia = document.getElementById('nombre-materia').value;
    const profe = document.getElementById('select-profe-asignar').value;
    const dia = document.getElementById('dia-clase').value;
    const hora = document.getElementById('hora-clase').value;

    if (!materia || !profe) return alert("Completa los campos");

    const cursos = DB.get('cursos_grupos');
    cursos.push({ id: Date.now(), materia, profesor: profe, horario: `${dia} (${hora})` });
    DB.save('cursos_grupos', cursos);
    location.reload();
}

function mostrarCursos() {
    const tabla = document.getElementById('lista-cursos-creados');
    const cursos = DB.get('cursos_grupos');
    tabla.innerHTML = "";
    cursos.forEach(c => {
        tabla.innerHTML += `<tr><td>${c.materia}</td><td>${c.profesor}</td><td>${c.horario}</td>
        <td><button onclick="eliminarCurso(${c.id})" style="background:red;color:white;border:none;padding:5px;cursor:pointer;">Eliminar</button></td></tr>`;
    });
}

function eliminarCurso(id) {
    if(confirm("¿Borrar?")) {
        let cursos = DB.get('cursos_grupos');
        cursos = cursos.filter(c => c.id !== id);
        DB.save('cursos_grupos', cursos);
        location.reload();
    }
}