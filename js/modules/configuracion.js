let logoBase64 = ""; // Variable para guardar la imagen temporalmente

document.addEventListener('DOMContentLoaded', () => {
    cargarConfiguracionActual();
});

// Función para ver la imagen antes de guardar
function previsualizarLogo(event) {
    const file = event.target.files[0];
    const reader = new FileReader();

    reader.onload = function() {
        logoBase64 = reader.result; // Aquí está la imagen convertida en texto
        const preview = document.getElementById('img-preview');
        preview.src = logoBase64;
        preview.style.display = "block";
    };

    if (file) {
        reader.readAsDataURL(file);
    }
}

function guardarConfiguracion() {
    const nombre = document.getElementById('conf-nombre').value;
    const slogan = document.getElementById('conf-slogan').value;
    const telefono = document.getElementById('conf-telefono').value;

    if (!nombre) return alert("El nombre es obligatorio");

    // Traemos la config vieja para no borrar el logo si no se subió uno nuevo
    const configVieja = DB.get('config');

    const config = {
        nombre: nombre,
        slogan: slogan,
        telefono: telefono,
        logo: logoBase64 || (configVieja && configVieja.logo) || "" // Si no hay nuevo logo, deja el viejo
    };

    DB.save('config', config);
    alert("✅ Configuración y Logo guardados con éxito.");
    location.reload();
}

function cargarConfiguracionActual() {
    const config = DB.get('config');
    
    if (config && !Array.isArray(config)) {
        document.getElementById('conf-nombre').value = config.nombre || "";
        document.getElementById('conf-slogan').value = config.slogan || "";
        document.getElementById('conf-telefono').value = config.telefono || "";
        
        if (config.logo) {
            const preview = document.getElementById('img-preview');
            preview.src = config.logo;
            preview.style.display = "block";
        }
    }
}