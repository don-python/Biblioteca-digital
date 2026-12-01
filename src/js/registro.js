
import { registrarUsuario } from "./auth.js";

const formulario = document.getElementById("formRegistro");
const mensaje = document.getElementById("mensajeRegistro");
const botonRegistro = formulario.querySelector('button[type="submit"]');

// Mostrar mensajes en pantalla
function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = `auth-message ${tipo}`;
}

// Mostrar u ocultar contraseñas
document.querySelectorAll(".toggle-password").forEach((boton) => {
    boton.addEventListener("click", () => {
        const campo = document.getElementById(boton.dataset.target);

        if (!campo) return;

        const mostrar = campo.type === "password";
        campo.type = mostrar ? "text" : "password";
        boton.textContent = mostrar ? "Ocultar" : "Mostrar";
        boton.setAttribute(
            "aria-label",
            mostrar ? "Ocultar contraseña" : "Mostrar contraseña"
        );
    });
});

// Registrar usuario
formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    mensaje.textContent = "";
    mensaje.className = "auth-message";

    const datos = {
        nombre: document.getElementById("nombre").value.trim(),
        apellido: document.getElementById("apellido").value.trim(),
        rut: document.getElementById("rut").value.trim(),
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value,
        confirmarPassword: document.getElementById("confirmarPassword").value
    };

    botonRegistro.disabled = true;
    botonRegistro.textContent = "Creando cuenta...";

    try {
        await registrarUsuario(datos);

        mostrarMensaje(
            "¡Cuenta creada correctamente! Revisa tu correo institucional para verificar tu cuenta antes de iniciar sesión.",
            "success"
        );

        formulario.reset();

    } catch (error) {
        console.error("Error al registrar usuario:", error);

        const mensajesError = {
            "auth/email-already-in-use": "Este correo ya tiene una cuenta registrada.",
            "auth/invalid-email": "El correo ingresado no es válido.",
            "auth/weak-password": "La contraseña no cumple los requisitos de seguridad.",
            "auth/network-request-failed": "No se pudo conectar. Revisa tu conexión a internet.",
            "permission-denied": "No se pudo guardar el perfil en la base de datos."
        };

        const texto =
            mensajesError[error.code] ||
            error.message ||
            "Ocurrió un error al crear la cuenta.";

        mostrarMensaje(texto, "error");

    } finally {
        botonRegistro.disabled = false;
        botonRegistro.textContent = "Crear cuenta";
    }
});
