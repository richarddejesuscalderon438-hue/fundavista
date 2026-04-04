// js/db.js

const DB = {
    // Función para guardar datos
    save: function(key, data) {
        localStorage.setItem("fundavista_" + key, JSON.stringify(data));
    },

    // Función para obtener datos
    get: function(key) {
        const data = localStorage.getItem("fundavista_" + key);
        return data ? JSON.parse(data) : [];
    },

    // Función inicial para crear el usuario Propietario si no existe
    init: function() {
        const usuariosExistentes = this.get('usuarios');
        
        if (usuariosExistentes.length === 0) {
            const usuarioInicial = [
                { 
                    id: 1, 
                    nombre: 'Propietario Sistema', 
                    user: 'propietario', 
                    pass: 'Fundavista2025*', 
                    rol: 'Propietario' 
                }
            ];
            this.save('usuarios', usuarioInicial);
            console.log("Base de datos inicializada con usuario Propietario.");
        }
    }
};

// Ejecutar la inicialización al cargar el script
DB.init();