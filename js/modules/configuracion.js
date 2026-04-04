// js/modules/configuracion.js
import { DB } from '../db.js';

let logoBase64 = "";

document.addEventListener('DOMContentLoaded', async () => {
    await cargarConfiguracionActual();
});

window.previsualizarLogo = function(event) {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onload = () => {
        logoBase64 = reader.result;
        document.getElementById('img-preview').src = logoBase64;
        document.getElementById('img-preview').style.display = "block";
    };
    if (file) reader.readAsDataURL(file);
}

window.guardarConfiguracion = async function() {
    const nombre = document.getElementById('conf-nombre').value;
    const slogan = document.getElementById('conf-slogan').value;
    const telefono = document.getElementById('conf-telefono').value;

    if (!nombre) return alert("Nombre obligatorio");

    const config = {
        id: "global", // ID fijo para que siempre sea el mismo documento
        nombre, slogan, telefono,
        logo: logoBase64 || document.getElementById('img-preview').src || ""
    };

    await DB.save('config', config);
    alert("✅ Configuración global actualizada");
    location.reload();
}

async function cargarConfiguracionActual() {
    const configData = await DB.get('config');
    const config = configData.find(c => c.id === "global");
    
    if (config) {
        document.getElementById('conf-nombre').value = config.nombre || "";
        document.getElementById('conf-slogan').value = config.slogan || "";
        document.getElementById('conf-telefono').value = config.telefono || "";
        if (config.logo) {
            document.getElementById('img-preview').src = config.logo;
            document.getElementById('img-preview').style.display = "block";
        }
    }
}