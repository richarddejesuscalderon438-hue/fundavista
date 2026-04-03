// js/auth.js

function aplicarSeguridad() {
    const sesionJSON = sessionStorage.getItem('sesion_activa');
    const path = window.location.pathname;
    const paginaActual = path.split("/").pop().replace(".html", "");

    // 1. Si no hay sesión, al login
    if (!sesionJSON) {
        if (paginaActual !== "index" && paginaActual !== "") {
            window.location.href = "../index.html";
        }
        return;
    }

    const usuario = JSON.parse(sesionJSON);
    const rol = usuario.rol;

    // --- PERMISOS ---
    const permisos = {
        "Propietario": ["dashboard", "estudiantes", "inscripciones", "pagos", "asistencia", "historial-asistencia", "notas", "morosos", "reportes", "usuarios", "configuracion", "cursos"],
        "Administrador": ["dashboard", "estudiantes", "inscripciones", "pagos", "asistencia", "historial-asistencia", "notas", "morosos", "reportes", "cursos"],
        "Profesor": ["asistencia", "historial-asistencia", "notas"],
        "Recepción": ["dashboard", "estudiantes", "inscripciones", "pagos", "morosos", "cursos"],
        "Cajera": ["dashboard", "pagos", "morosos"]
    };

    const misPermisos = permisos[rol] || [];
    const todosLosIds = ["dashboard", "estudiantes", "inscripciones", "pagos", "asistencia", "historial-asistencia", "notas", "morosos", "reportes", "usuarios", "configuracion", "cursos"];

    // 2. Ocultar botones del menú
    todosLosIds.forEach(id => {
        const elemento = document.getElementById(`nav-${id}`);
        if (elemento) {
            elemento.style.display = misPermisos.includes(id) ? "block" : "none";
        }
    });

    // 3. BLOQUEO DE ACCESO POR URL
    // Si la página es dashboard, permitir a todos los que la tengan en su lista
    if (paginaActual !== "index" && paginaActual !== "") {
        if (!misPermisos.includes(paginaActual)) {
            alert("Acceso Restringido");
            // Redirección de emergencia según el rol
            if (rol === "Profesor") {
                window.location.href = "asistencia.html";
            } else {
                // Si el admin o dueño se pierden, mandarlos a una página que sí tengan
                window.location.href = misPermisos.includes("dashboard") ? "dashboard.html" : "asistencia.html";
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', aplicarSeguridad);

function logout() {
    sessionStorage.clear();
    window.location.href = "../index.html";
}