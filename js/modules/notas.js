function cargarEstudiantesNotas() {
    const evaluacion = document.getElementById('nombre-evaluacion').value;
    if (!evaluacion) return alert("Escribe el nombre de la evaluación");

    const sesion = JSON.parse(sessionStorage.getItem('sesion_activa'));
    const todosEstudiantes = DB.get('estudiantes') || [];
    const todasInscripciones = DB.get('inscripciones') || [];
    const tabla = document.getElementById('lista-notas-tabla');
    
    tabla.innerHTML = "";
    let listaFinal = [];

    if (sesion.rol === "Administrador") {
        listaFinal = todosEstudiantes;
    } else {
        const nombreProfeLogueado = sesion.nombre.trim().toLowerCase();
        const idsMisEstudiantes = todasInscripciones
            .filter(ins => ins.nombreProfesor && ins.nombreProfesor.trim().toLowerCase() === nombreProfeLogueado)
            .map(ins => ins.estudianteId.toString());

        listaFinal = todosEstudiantes.filter(est => idsMisEstudiantes.includes(est.id.toString()));
    }

    if (listaFinal.length === 0) {
        tabla.innerHTML = "<tr><td colspan='2' style='text-align:center; padding:20px;'>No tienes alumnos asignados.</td></tr>";
        return;
    }

    listaFinal.forEach(est => {
        tabla.innerHTML += `
            <tr>
                <td>${est.nombre}</td>
                <td><input type="number" class="input-nota" data-id="${est.id}" style="width:60px"></td>
            </tr>`;
    });
    document.getElementById('btn-guardar-notas').style.display = "block";
}

function guardarNotas() {
    const evaluacion = document.getElementById('nombre-evaluacion').value;
    const inputs = document.querySelectorAll('.input-nota');
    let todasNotas = DB.get('notas') || [];

    const registroNotas = {
        id: Date.now(),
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

    todasNotas.push(registroNotas);
    DB.save('notas', todasNotas);
    alert("✅ Calificaciones guardadas");
    location.reload();
}