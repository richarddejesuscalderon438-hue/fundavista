// js/modules/usuarios.js
import { DB } from '../db.js';

document.addEventListener('DOMContentLoaded', async () => {
    await mostrarUsuarios();
});

window.registrarUsuario = async function() {
    const nombre = document.getElementById('nombre-usuario').value;
    const user = document.getElementById('user-login').value;
    const pass = document.getElementById('pass-usuario').value;
    const rol = document.getElementById('rol-usuario').value;

    if (!nombre || !user || !pass) return alert("Complete todos los campos");

    // Verificar si el usuario ya existe en la nube
    const usuarios = await DB.get('usuarios');
    if (usuarios.some(u => u.user === user)) {
        return alert("Este nombre de usuario ya existe. Elige otro.");
    }

    const nuevoUsuario = {
        id: Date.now().toString(),
        nombre: nombre,
        user: user,
        pass: pass,
        rol: rol
    };

    const exito = await DB.save('usuarios', nuevoUsuario);
    
    if (exito) {
        alert("✅ Usuario creado en la nube correctamente");
        location.reload();
    } else {
        alert("Error al conectar con Google Cloud");
    }
}

window.mostrarUsuarios = async function() {
    const tabla = document.getElementById('lista-usuarios');
    if(!tabla) return;
    
    const usuarios = await DB.get('usuarios');
    tabla.innerHTML = "";

    usuarios.forEach(u => {
        // No permitimos borrar al dueño principal desde aquí por seguridad
        const botonEliminar = u.rol === 'Propietario' ? '' : 
            `<button onclick="eliminarUsuario('${u.id}')" style="background:red; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">Eliminar</button>`;

        tabla.innerHTML += `
            <tr>
                <td>${u.nombre}</td>
                <td>${u.user}</td>
                <td><strong>${u.rol}</strong></td>
                <td>${botonEliminar}</td>
            </tr>`;
    });
}

window.eliminarUsuario = async function(id) {
    if(confirm("¿Seguro que desea eliminar este usuario de la nube?")) {
        await DB.delete('usuarios', id);
        location.reload();
    }
}