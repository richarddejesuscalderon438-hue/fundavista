document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('fecha-consulta').valueAsDate = new Date();
});

function consultarAsistencia() {
    const fecha = document.getElementById('fecha-consulta').value;
    const tabla = document.getElementById('tabla-historial-asistencia');
    const sesion = JSON.parse(sessionStorage.getItem('sesion_activa'));
    
    const asistenciasDB = DB.get('asistencias') || [];
    const estudiantesDB = DB.get('estudiantes') || [];
    const inscripciones = DB.get('inscripciones') || [];
    const cursos = DB.get('cursos_grupos') || [];

    tabla.innerHTML = "";

    // 1. Buscar el registro de ese día
    const registroDia = asistenciasDB.find(reg => reg.fecha === fecha);

    if (!registroDia) {
        tabla.innerHTML = `<tr><td colspan="2" style="text-align:center; color:red;">No hay asistencia guardada para el día ${fecha}</td></tr>`;
        return;
    }

    // 2. Filtrar qué estudiantes mostrar
    let estudiantesAMostrar = [];
    if (sesion.rol === "Administrador") {
        estudiantesAMostrar = registroDia.asistencias;
    } else {
        // Si es profesor, solo ver sus alumnos
        const misCursosIds = cursos.filter(c => c.profesor === sesion.nombre).map(c => c.id.toString());
        const misEstudiantesIds = inscripciones.filter(ins => misCursosIds.includes(ins.cursoId)).map(ins => ins.estudianteId);
        estudiantesAMostrar = registroDia.asistencias.filter(a => misEstudiantesIds.includes(a.estudianteId));
    }

    if (estudiantesAMostrar.length === 0) {
        tabla.innerHTML = `<tr><td colspan="2" style="text-align:center;">No tienes alumnos registrados en esta fecha.</td></tr>`;
        return;
    }

    // 3. Dibujar la tabla
    estudiantesAMostrar.forEach(reg => {
        const est = estudiantesDB.find(e => e.id == reg.estudianteId);
        const nombre = est ? est.nombre : "Estudiante eliminado";
        const color = reg.estado === "Presente" ? "green" : "red";
        
        tabla.innerHTML += `
            <tr>
                <td>${nombre}</td>
                <td><strong style="color:${color}">${reg.estado}</strong></td>
            </tr>`;
    });
}