// js/modules/cursos.js
import { DB } from '../db.js';

document.addEventListener('DOMContentLoaded', async () => {
    await cargarProfesores();
    await mostrarCursos();
});

window.cargarProfesores = async function() {
    const select = document.getElementById('select-profe-asignar');
    if(!select) return;
    const usuarios = await DB.get('usuarios');
    const profesores = usuarios.filter(u => u.rol === 'Profesor' || u.rol === 'Administrador' || u.rol === 'Propietario');
    
    select.innerHTML = '<option value="">Seleccione al Profesor</option>';
    profesores.forEach(p => {
        select.innerHTML += `<option value="${p.nombre}">${p.nombre}</option>`;
    });
}

window.guardarNuevoCurso = async function() {
    const materia = document.getElementById('nombre-materia').value;
    const profe = document.getElementById('select-profe-asignar').value;
    const dia = document.getElementById('dia-clase').value;
    const hora = document.getElementById('hora-clase').value;

    if (!materia || !profe) return alert("Completa los campos");

    const nuevoCurso = {
        id: Date.now().toString(),
        materia,
        profesor: profe,
        horario: `${dia} (${hora})`
    };

    await DB.save('cursos_grupos', nuevoCurso);
    alert("✅ Curso creado en la nube");
    location.reload();
}

window.mostrarCursos = async function() {
    const tabla = document.getElementById('lista-cursos-creados');
    if(!tabla) return;
    const cursos = await DB.get('cursos_grupos');
    tabla.innerHTML = "";
    cursos.forEach(c => {
        tabla.innerHTML += `<tr>
            <td>${c.materia}</td>
            <td>${c.profesor}</td>
            <td>${c.horario}</td>
            <td><button onclick="eliminarCurso('${c.id}')" style="background:red;color:white;border:none;padding:5px;cursor:pointer;">Eliminar</button></td>
        </tr>`;
    });
}

window.eliminarCurso = async function(id) {
    if(confirm("¿Borrar curso de la nube?")) {
        await DB.delete('cursos_grupos', id);
        location.reload();
    }
}