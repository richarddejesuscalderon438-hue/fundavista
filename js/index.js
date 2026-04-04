// js/index.js
import { DB } from './db.js';

window.iniciarSesion = async function() {
    const u = document.getElementById('user').value;
    const p = document.getElementById('pass').value;
    
    // Mostramos un mensaje de "Cargando" mientras Google responde
    const btn = document.querySelector('button');
    btn.innerText = "Conectando...";
    btn.disabled = true;

    const usuarios = await DB.get('usuarios');
    const encontrado = usuarios.find(user => user.user === u && user.pass === p);

    if (encontrado) {
        sessionStorage.setItem('sesion_activa', JSON.stringify(encontrado));
        window.location.href = (encontrado.rol === "Profesor") ? 'pages/asistencia.html' : 'pages/dashboard.html';
    } else {
        alert("Usuario o contraseña incorrectos");
        btn.innerText = "Acceder al Sistema";
        btn.disabled = false;
    }
};