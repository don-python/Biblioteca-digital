
import { app, auth, db } from "./firebase-config.js";

import { onAuthStateChanged } from "firebase/auth";

import {
    doc,
    getDoc
} from "firebase/firestore";

import { cerrarSesion } from "./auth.js";

// ========================================
// ELEMENTOS DEL MENÚ
// ========================================

const botonSesion = document.getElementById("botonSesion");
const opcionesUsuario = document.getElementById("opcionesUsuario");
const enlaceMiPanel = document.getElementById("enlaceMiPanel");
const botonCerrarSesion = document.getElementById("botonCerrarSesion");

let usuarioAutenticado = false;

// ========================================
// ABRIR Y CERRAR MENÚ
// ========================================

if (botonSesion && opcionesUsuario) {

    botonSesion.addEventListener("click", () => {

        // Si no hay sesión, ir al login
        if (!usuarioAutenticado) {
            window.location.href = "/src/pages/login.html";
            return;
        }

        // Mostrar u ocultar menú
        opcionesUsuario.hidden = !opcionesUsuario.hidden;

        botonSesion.setAttribute(
            "aria-expanded",
            String(!opcionesUsuario.hidden)
        );
    });

    // Cerrar menú al hacer clic fuera
    document.addEventListener("click", (evento) => {

        if (
            !evento.target.closest(".user-menu") &&
            !opcionesUsuario.hidden
        ) {
            opcionesUsuario.hidden = true;
            botonSesion.setAttribute("aria-expanded", "false");
        }

    });
}

// ========================================
// COMPROBAR SESIÓN
// ========================================

onAuthStateChanged(auth, async (usuario) => {

    usuarioAutenticado = !!usuario;

    if (!botonSesion || !opcionesUsuario) return;

    // Si no hay sesión iniciada
    if (!usuario) {

        botonSesion.textContent = "Iniciar sesión";

        opcionesUsuario.hidden = true;

        botonSesion.setAttribute("aria-expanded", "false");

        return;
    }

    let nombreUsuario = usuario.displayName || "";
    let destino = "/index.html";

    try {

        const referenciaUsuario = doc(db, "usuarios", usuario.uid);
        const documentoUsuario = await getDoc(referenciaUsuario);

        if (documentoUsuario.exists()) {

            const datos = documentoUsuario.data();

            if (!nombreUsuario) {
                nombreUsuario = [
                    datos.nombre,
                    datos.apellido
                ].filter(Boolean).join(" ");
            }

            const destinos = {
                estudiante: "/src/pages/estudiante.html",
                bibliotecario: "/src/pages/bibliotecario.html",
                admin: "/src/pages/administrador.html"
            };

            destino = destinos[datos.rol] || "/index.html";
        }

        // Mostrar nombre del usuario
        botonSesion.textContent = nombreUsuario.trim() || "Mi cuenta";

        // Configurar acceso al panel
        enlaceMiPanel.href = destino;

    } catch (error) {

        console.error("Error al consultar el perfil:", error);

        botonSesion.textContent = nombreUsuario.trim() || "Mi cuenta";
        enlaceMiPanel.href = "/index.html";
    }

});

// ========================================
// CERRAR SESIÓN
// ========================================

if (botonCerrarSesion) {

    botonCerrarSesion.addEventListener("click", async () => {

        botonCerrarSesion.disabled = true;
        botonCerrarSesion.textContent = "Cerrando sesión...";

        try {

            await cerrarSesion();

            window.location.href = "/index.html";

        } catch (error) {

            console.error("Error al cerrar sesión:", error);

            alert("No se pudo cerrar la sesión. Inténtalo nuevamente.");

            botonCerrarSesion.disabled = false;
            botonCerrarSesion.textContent = "Cerrar sesión";
        }

    });
}

console.log("Biblioteca Digital INACAP");
console.log("Firebase inicializado:", !!app);
