// js/db.js

// Funciones para manejar los datos en LocalStorage
const DB = {
    save: (key, data) => {
        localStorage.setItem(`fundavista_${key}`, JSON.stringify(data));
    },
    get: (key) => {
        const data = localStorage.getItem(`fundavista_${key}`);
        return data ? JSON.parse(data) : [];
    },
    // Inicializar datos por defecto si no existen
    init: () => {
        if (!localStorage.getItem('fundavista_usuarios')) {
            const adminDefault = [
                { id: 1, user: 'admin', pass: '1234', rol: 'Administrador', nombre: 'Admin General' }
            ];
            DB.save('usuarios', adminDefault);
        }
    }
};

DB.init(); // Ejecutar al cargar
// AGREGAR AL FINAL DE js/db.js
// Esto crea un administrador por defecto si la lista de usuarios está vacía
(function inicializarAdmin() {
    const usuarios = DB.get('usuarios');
    if (usuarios.length === 0) {
        const adminMaestro = [
            { id: 1, nombre: 'Administrador', user: 'admin', pass: 'admin123', rol: 'Administrador' }
        ];
        DB.save('usuarios', adminMaestro);
        console.log("Usuario admin creado por defecto: admin / admin123");
    }
})();
// Función para aplicar el nombre de la institución en cualquier página
(function aplicarNombreInstitucion() {
    document.addEventListener('DOMContentLoaded', () => {
        const config = JSON.parse(localStorage.getItem('fundavista_config'));
        if (config) {
            // Cambiar nombre
            const tituloSidebar = document.getElementById('nombre-inst-sidebar');
            if (tituloSidebar) tituloSidebar.innerText = config.nombre;

            // AGREGAR LOGO AL SIDEBAR (Si tienes un contenedor para ello)
            // Esto es opcional, pero puedes crear un <img id="logo-sidebar"> arriba del H2 en tus HTML
            const logoSidebar = document.getElementById('logo-sidebar');
            if (logoSidebar && config.logo) {
                logoSidebar.src = config.logo;
                logoSidebar.style.display = "block";
            }

            document.title = `${config.nombre} - Sistema de Gestión`;
        }
    });
})();