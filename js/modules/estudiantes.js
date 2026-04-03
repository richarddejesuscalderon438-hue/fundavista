// Cargar estudiantes al abrir la página
document.addEventListener('DOMContentLoaded', () => {
    mostrarEstudiantes();
});

function guardarEstudiante() {
    const id = document.getElementById('estudiante-id').value;
    const nombre = document.getElementById('nombre').value;
    const cedula = document.getElementById('cedula').value;
    const curso = document.getElementById('curso').value;

    if (!nombre || !cedula || !curso) return alert("Completa todos los campos");

    let estudiantes = DB.get('estudiantes');

    if (id) {
        // Editar estudiante existente
        estudiantes = estudiantes.map(est => 
            est.id == id ? { ...est, nombre, cedula, curso } : est
        );
    } else {
        // Nuevo estudiante
        const nuevoEstudiante = {
            id: Date.now(), // Genera un ID único basado en el tiempo
            nombre,
            cedula,
            curso,
            fechaIngreso: new Date().toLocaleDateString(),
            estado: 'Activo'
        };
        estudiantes.push(nuevoEstudiante);
    }

    DB.save('estudiantes', estudiantes);
    limpiarFormulario();
    mostrarEstudiantes();
}

function mostrarEstudiantes(filtro = "") {
    const lista = document.getElementById('lista-estudiantes');
    const estudiantes = DB.get('estudiantes');
    lista.innerHTML = "";

    estudiantes.filter(est => 
        est.nombre.toLowerCase().includes(filtro.toLowerCase()) || 
        est.cedula.includes(filtro)
    ).forEach(est => {
        lista.innerHTML += `
            <tr>
                <td>${est.cedula}</td>
                <td>${est.nombre}</td>
                <td>${est.curso}</td>
                <td><span class="status ${est.estado.toLowerCase()}">${est.estado}</span></td>
                <td>
                    <button class="btn-edit" onclick="cargarDatos(${est.id})">✏️</button>
                    <button class="btn-delete" onclick="eliminarEstudiante(${est.id})">🗑️</button>
                </td>
            </tr>
        `;
    });
}

function eliminarEstudiante(id) {
    if (confirm("¿Seguro que deseas eliminar este estudiante?")) {
        let estudiantes = DB.get('estudiantes');
        estudiantes = estudiantes.filter(est => est.id !== id);
        DB.save('estudiantes', estudiantes);
        mostrarEstudiantes();
    }
}

function cargarDatos(id) {
    const estudiantes = DB.get('estudiantes');
    const est = estudiantes.find(e => e.id === id);
    
    document.getElementById('estudiante-id').value = est.id;
    document.getElementById('nombre').value = est.nombre;
    document.getElementById('cedula').value = est.cedula;
    document.getElementById('curso').value = est.curso;
    document.getElementById('btn-guardar').innerText = "Actualizar Estudiante";
}

function limpiarFormulario() {
    document.getElementById('estudiante-id').value = "";
    document.getElementById('nombre').value = "";
    document.getElementById('cedula').value = "";
    document.getElementById('curso').value = "";
    document.getElementById('btn-guardar').innerText = "Registrar Estudiante";
}

function buscarEstudiante() {
    const texto = document.getElementById('search').value;
    mostrarEstudiantes(texto);
}