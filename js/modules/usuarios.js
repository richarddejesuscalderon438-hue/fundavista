document.addEventListener('DOMContentLoaded', () => {
    mostrarUsuarios();
});

function registrarUsuario() {
    const nombre = document.getElementById('nombre-usuario').value;
    const user = document.getElementById('user-login').value;
    const pass = document.getElementById('pass-usuario').value;
    const rol = document.getElementById('rol-usuario').value;

    if (!nombre || !user || !pass) return alert("Complete todos los campos");

    let usuarios = DB.get('usuarios');

    // Evitar que se repita el nombre de usuario
    if (usuarios.some(u => u.user === user)) {
        return alert("Este nombre de usuario ya existe. Elige otro.");
    }

    const nuevoUsuario = {
        id: Date.now(),
        nombre: nombre,
        user: user,
        pass: pass,
        rol: rol
    };

    usuarios.push(nuevoUsuario);
    DB.save('usuarios', usuarios);
    
    alert("Usuario creado correctamente");
    limpiarFormularioUsuarios();
    mostrarUsuarios();
}

function mostrarUsuarios() {
    const tabla = document.getElementById('lista-usuarios');
    const usuarios = DB.get('usuarios');
    tabla.innerHTML = "";

    usuarios.forEach(u => {
        // No permitir borrar al admin principal por error (opcional)
        const botonEliminar = u.user === 'admin' ? '' : `<button onclick="eliminarUsuario(${u.id})" style="background:red; color:white; border:none; padding:5px; border-radius:3px; cursor:pointer;">Eliminar</button>`;

        tabla.innerHTML += `
            <tr>
                <td>${u.nombre}</td>
                <td>${u.user}</td>
                <td><strong>${u.rol}</strong></td>
                <td>${botonEliminar}</td>
            </tr>
        `;
    });
}

function eliminarUsuario(id) {
    if(confirm("¿Seguro que desea eliminar este usuario?")) {
        let usuarios = DB.get('usuarios');
        usuarios = usuarios.filter(u => u.id !== id);
        DB.save('usuarios', usuarios);
        mostrarUsuarios();
    }
}

function limpiarFormularioUsuarios() {
    document.getElementById('nombre-usuario').value = "";
    document.getElementById('user-login').value = "";
    document.getElementById('pass-usuario').value = "";
}