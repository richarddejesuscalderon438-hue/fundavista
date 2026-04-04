// js/modules/notas.js
import { DB } from '../db.js';

window.cargarEstudiantesNotas = async function() {
    const evaluacion = document.getElementById('nombre-evaluacion').value;
    if (!evaluacion) return alert("Escribe el nombre de la evaluación");

    const sesion = JSON.parse(sessionStorage.getItem('sesion_activa'));
    const todosEstudiantes = await DB.get('estudiantes');
    const todasInscripciones = await DB.get('inscripciones');
    const tabla = document.getElementById('lista-notas-tabla');
    
    if(!tabla) return;
    tabla.innerHTML = "";
    let listaFinal = [];

    if (sesion.rol === "Propietario" || sesion.rol === "Administrador") {
        listaFinal = todosEstudiantes;
    } else {
        const nombreProfe = sesion.nombre.trim().toLowerCase();
        const idsMisEstudiantes = todasInscripciones
            .filter(ins => ins.nombreProfesor && ins.nombreProfesor.trim().toLowerCase() === nombreProfe)
            .map(ins => ins.estudianteId.toString());

        listaFinal = todosEstudiantes.filter(est => idsMisEstudiantes.includes(est.id.toString()));
    }

    if (listaFinal.length === 0) {
        tabla.innerHTML = "<tr><td colspan='2' style='text-align:center; padding:20px;'>Sin alumnos asignados.</td></tr>";
        return;
    }

    listaFinal.forEach(est => {
        tabla.innerHTML += `
            <tr>
                <td>${est.nombre}</td>
                <td><input type="number" class="input-nota" data-id="${est.id}" placeholder="0" style="width:60px"></td>
            </tr>`;
    });
    document.getElementById('btn-guardar-notas').style.display = "block";
}

window.guardarNotas = async function() {
    const evaluacion = document.getElementById('nombre-evaluacion').value;
    const inputs = document.querySelectorAll('.input-nota');
    
    const registroNotas = {
        id: Date.now().toString(),
        evaluacion: evaluacion,
        fecha: new Date().toLocaleDateString(),
        detalles: []
    };

    inputs.forEach(input => {
        registroNotas.detalles.push({
            estudianteId: input.getAttribute('data-id'),
            nota: input.value || 0
        });
    });

    await DB.save('notas', registroNotas);
    alert("✅ Notas guardadas en la nube");
    location.reload();
}