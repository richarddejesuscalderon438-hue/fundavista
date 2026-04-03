function aplicarPermisos() {
    const sesion = JSON.parse(sessionStorage.getItem('sesion_activa'));
    if (!sesion) {
        window.location.href = '../index.html';
        return;
    }

    const rol = sesion.rol;

    // Lógica de visibilidad
    if (rol === 'Profesor') {
        // El profesor no debe ver Pagos ni Morosos
        if (document.getElementById('menu-pagos')) document.getElementById('menu-pagos').style.display = 'none';
        if (document.getElementById('menu-morosos')) document.getElementById('menu-morosos').style.display = 'none';
    }

    if (rol === 'Cajera') {
        // La cajera no debe ver Asistencia
        if (document.getElementById('menu-asistencia')) document.getElementById('menu-asistencia').style.display = 'none';
    }
}

// Ejecutar cada vez que cargue una página
document.addEventListener('DOMContentLoaded', aplicarPermisos);

function logout() {
    sessionStorage.clear();
    window.location.href = '../index.html';
}