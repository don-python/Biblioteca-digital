
import {
    iniciarSesion,
    recuperarPassword,
    cerrarSesion
} from "./auth.js";

import { db } from "./firebase-config.js";

import {
    doc,
    getDoc
} from "firebase/firestore";

// ========================================
// ELEMENTOS DEL FORMULARIO
// ========================================

const formulario = document.getElementById("formLogin");
const campoEmail = document.getElementById("email");
const campoPassword = document.getElementById("password");
const mensaje = document.getElementById("mensajeLogin");
const botonLogin = formulario.querySelector('button[type="submit"]');

// ========================================
// MOSTRAR MENSAJES
// ========================================

function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = `auth-message ${tipo}`;
}

// ========================================
// MOSTRAR / OCULTAR CONTRASEÑA
// ========================================

const botonPassword = document.getElementById("togglePassword");

botonPassword.addEventListener("click", () => {
    const mostrar = campoPassword.type === "password";

    campoPassword.type = mostrar ? "text" : "password";
    botonPassword.textContent = mostrar ? "Ocultar" : "Mostrar";

    botonPassword.setAttribute(
        "aria-label",
        mostrar ? "Ocultar contraseña" : "Mostrar contraseña"
    );
});

// ========================================
// INICIAR SESIÓN
// ========================================

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    mensaje.textContent = "";

    const email = campoEmail.value.trim();
    const password = campoPassword.value;

    botonLogin.disabled = true;
    botonLogin.textContent = "Ingresando...";

    try {
        // Autenticar usuario con Firebase
        const usuario = await iniciarSesion(email, password);

        // Consultar perfil del usuario en Firestore
        const referenciaUsuario = doc(db, "usuarios", usuario.uid);
        const documentoUsuario = await getDoc(referenciaUsuario);

        if (!documentoUsuario.exists()) {
            await cerrarSesion();

            throw new Error(
                "No encontramos tu perfil. Contacta al administrador."
            );
        }

        const datosUsuario = documentoUsuario.data();

        // Comprobar estado de la cuenta
        if (datosUsuario.estado !== "activo") {
            await cerrarSesion();

            throw new Error(
                "Tu cuenta no se encuentra activa. Contacta al administrador."
            );
        }

        // Determinar destino según el rol
        const destinos = {
            estudiante: "/src/pages/estudiante.html",
            bibliotecario: "/src/pages/bibliotecario.html",
            admin: "/src/pages/administrador.html"
        };

        const destino = destinos[datosUsuario.rol];

        if (!destino) {
            await cerrarSesion();

            throw new Error(
                "Tu cuenta no tiene un rol válido asignado."
            );
        }

        // Redireccionar a la página principal
        window.location.href = "/index.html";

    } catch (error) {
        console.error("Error al iniciar sesión:", error);

        const mensajesError = {
            "auth/invalid-credential":
                "El correo o la contraseña son incorrectos.",

            "auth/user-not-found":
                "No existe una cuenta asociada a este correo.",

            "auth/wrong-password":
                "La contraseña ingresada es incorrecta.",

            "auth/invalid-email":
                "El correo ingresado no es válido.",

            "auth/too-many-requests":
                "Demasiados intentos. Inténtalo más tarde.",

            "auth/network-request-failed":
                "No se pudo conectar. Revisa tu conexión a internet."
        };

        mostrarMensaje(
            mensajesError[error.code] ||
            error.message ||
            "Ocurrió un error al iniciar sesión.",
            "error"
        );

    } finally {
        botonLogin.disabled = false;
        botonLogin.textContent = "Iniciar sesión";
    }
});

// ========================================
// RECUPERAR CONTRASEÑA
// ========================================

const enlaceRecuperar = document.getElementById("recuperarPassword");

enlaceRecuperar.addEventListener("click", async (evento) => {
    evento.preventDefault();

    const email = campoEmail.value.trim();

    if (!email) {
        mostrarMensaje(
            "Primero ingresa tu correo electrónico.",
            "error"
        );

        campoEmail.focus();
        return;
    }

    enlaceRecuperar.style.pointerEvents = "none";

    try {
        await recuperarPassword(email);

        mostrarMensaje(
            "Te enviamos un correo con las instrucciones para recuperar tu contraseña.",
            "success"
        );

    } catch (error) {
        console.error("Error al recuperar contraseña:", error);

        mostrarMensaje(
            error.message || "No se pudo enviar el correo de recuperación.",
            "error"
        );

    } finally {
        enlaceRecuperar.style.pointerEvents = "auto";
    }
});
