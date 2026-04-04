// js/db.js
// js/db.js - EL CEREBRO EN LA NUBE
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, getDocs, doc, setDoc, deleteDoc } 
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAI7_O0DKQ_P-Rlj7ii23ZIKdhJUo1Ug-4",
  authDomain: "fundavista.firebaseapp.com",
  projectId: "fundavista",
  storageBucket: "fundavista.firebasestorage.app",
  messagingSenderId: "589177938778",
  appId: "1:589177938778:web:5ca1ed2fc113ca34d20963",
  measurementId: "G-6EX183QFQV"
};

// Inicializar la conexión
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Objeto de base de datos para todo el sistema
export const DB = {
    // GUARDAR: Ahora espera a que Google responda (async/await)
    save: async function(coleccion, objeto) {
        try {
            const idDoc = objeto.id ? objeto.id.toString() : Date.now().toString();
            await setDoc(doc(db, coleccion, idDoc), objeto);
            return true;
        } catch (e) {
            console.error("Error al guardar:", e);
            return false;
        }
    },

    // OBTENER: Trae los datos de la nube
    get: async function(coleccion) {
        try {
            const querySnapshot = await getDocs(collection(db, coleccion));
            const datos = [];
            querySnapshot.forEach((doc) => {
                datos.push(doc.data());
            });
            return datos;
        } catch (e) {
            console.error("Error al leer:", e);
            return [];
        }
    },

    // ELIMINAR
    delete: async function(coleccion, id) {
        try {
            await deleteDoc(doc(db, coleccion, id.toString()));
            return true;
        } catch (e) {
            return false;
        }
    }
};

// Crear usuario inicial si la nube está vacía
(async () => {
    const usuarios = await DB.get('usuarios');
    if (usuarios.length === 0) {
        await DB.save('usuarios', { 
            id: "1", nombre: 'Dueño', user: 'propietario', 
            pass: 'Fundavista2025*', rol: 'Propietario' 
        });
        console.log("Conectado a Firebase: Usuario inicial creado.");
    }
})();
// Función para aplicar la identidad visual en todas las páginas (Cloud)
(async function aplicarIdentidadGlobal() {
    // Esperamos un segundo para que la página cargue los elementos
    document.addEventListener('DOMContentLoaded', async () => {
        const configData = await DB.get('config');
        const config = configData.find(c => c.id === "global");
        
        if (config) {
            // Actualizar nombre en el sidebar
            const titulo = document.getElementById('nombre-inst-sidebar');
            if (titulo) titulo.innerText = config.nombre;

            // Actualizar título de la pestaña
            document.title = `${config.nombre} - Sistema de Gestión`;
        }
    });
})();