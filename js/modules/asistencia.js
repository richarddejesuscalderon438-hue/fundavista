document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('fecha-asistencia').valueAsDate = new Date();
});

function generarListaAsistencia() {
    const sesion = JSON.parse(sessionStorage.getItem('sesion_activa'));
    const todosEstudiantes = DB.get('estudiantes') || [];
    const todasInscripciones = DB.get('inscripciones') || [];
    const tabla = document.getElementById('lista-asistencia-tabla');
    
    tabla.innerHTML = "";
    let listaFinal = [];

    if (sesion.rol === "Administrador") {
        listaFinal = todosEstudiantes;
    } else {
        // LÓGICA MAESTRA: Buscamos estudiantes que tengan inscrito el nombre de este profesor
        const nombreProfeLogueado = sesion.nombre.trim().toLowerCase();
        
        const idsMisEstudiantes = todasInscripciones
            .filter(ins => ins.nombreProfesor && ins.nombreProfesor.trim().toLowerCase() === nombreProfeLogueado)
            .map(ins => ins.estudianteId.toString());

        listaFinal = todosEstudiantes.filter(est => idsMisEstudiantes.includes(est.id.toString()));
    }

    if (listaFinal.length === 0) {
        tabla.innerHTML = "<tr><td colspan='2' style='text-align:center; color:red; padding:20px;'>⚠️ No tienes alumnos inscritos en tus cursos.</td></tr>";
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

function guardarAsistencia() {
    const fecha = document.getElementById('fecha-asistencia').value;
    const selects = document.querySelectorAll('.select-asistencia');
    let dbAsis = DB.get('asistencias') || [];

    const registro = { fecha, asistencias: [] };
    selects.forEach(s => {
        registro.asistencias.push({ estudianteId: s.getAttribute('data-id'), estado: s.value });
    });

    dbAsis = dbAsis.filter(a => a.fecha !== fecha);
    dbAsis.push(registro);
    DB.save('asistencias', dbAsis);
    alert("✅ Asistencia Guardada");
}