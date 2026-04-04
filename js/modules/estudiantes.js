// js/modules/estudiantes.js
import { DB } from '../db.js'; // Importamos la base de datos cloud

document.addEventListener('DOMContentLoaded', async () => {
    await mostrarEstudiantes();
});

window.guardarEstudiante = async function() {
    const id = document.getElementById('estudiante-id').value;
    const nombre = document.getElementById('nombre').value;
    const cedula = document.getElementById('cedula').value;
    const telefono = document.getElementById('telefono').value;
    const curso = document.getElementById('curso').value;

    if (!nombre || !cedula) return alert("Completa los datos");

    const btn = document.getElementById('btn-guardar');
    btn.innerText = "Guardando en la nube...";
    btn.disabled = true;

    const nuevoEstudiante = {
        id: id || Date.now().toString(),
        nombre,
        cedula,
        telefono,
        curso,
        estado: 'Activo'
    };

    // GUARDAR EN LA NUBE
    await DB.save('estudiantes', nuevoEstudiante);
    
    alert("✅ Estudiante guardado en Google Cloud");
    location.reload();
}

window.mostrarEstudiantes = async function() {
    const lista = document.getElementById('lista-estudiantes');
    if(!lista) return;

    // LEER DE LA NUBE
    const estudiantes = await DB.get('estudiantes');
    lista.innerHTML = "";

    estudiantes.forEach(est => {
        lista.innerHTML += `
            <tr>
                <td>${est.cedula}</td>
                <td>${est.nombre}</td>
                <td>${est.curso || 'Sin curso'}</td>
                <td><span class="status activo">${est.estado}</span></td>
                <td>
                    <button onclick="eliminarEstudiante('${est.id}')" style="background:red; color:white; border:none; padding:5px; border-radius:4px; cursor:pointer;">Eliminar</button>
                </td>
            </tr>`;
    });
}

window.eliminarEstudiante = async function(id) {
    if (confirm("¿Eliminar de la nube?")) {
        await DB.delete('estudiantes', id);
        location.reload();
    }
}