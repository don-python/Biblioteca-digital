
import { auth, db } from "./firebase-config.js";

import { onAuthStateChanged } from "firebase/auth";

import {
    collection,
    getDocs,
    doc,
    getDoc,
    updateDoc
} from "firebase/firestore";

// ========================================
// ELEMENTOS HTML
// ========================================

const tablaUsuarios = document.getElementById("tablaUsuarios");

const buscarUsuario = document.getElementById("buscarUsuario");
const filtroRol = document.getElementById("filtroRol");
const filtroEstado = document.getElementById("filtroEstado");

const totalUsuarios = document.getElementById("totalUsuarios");
const totalEstudiantes = document.getElementById("totalEstudiantes");
const totalBibliotecarios = document.getElementById("totalBibliotecarios");
const totalAdministradores = document.getElementById("totalAdministradores");

const contadorUsuarios = document.getElementById("contadorUsuarios");

const btnNuevoUsuario = document.getElementById("btnNuevoUsuario");
const formularioUsuario = document.getElementById("formularioUsuario");
const btnCerrarFormulario = document.getElementById("btnCerrarFormulario");
const btnCancelarUsuario = document.getElementById("btnCancelarUsuario");
const formCrearUsuario = document.getElementById("formCrearUsuario");

const mensajeFormulario = document.getElementById("mensajeFormulario");

// ========================================
// VARIABLES
// ========================================

let usuarios = [];
let usuarioActual = null;

// ========================================
// NORMALIZAR TEXTO
// ========================================

function normalizarTexto(texto) {
    return String(texto || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

// ========================================
// VERIFICAR ADMINISTRADOR
// ========================================

async function verificarAdministrador(usuario) {

    if (!usuario) {
        window.location.replace("/src/pages/login.html");
        return false;
    }

    // Consultar solamente el perfil del usuario autenticado.
    const referenciaUsuario = doc(
        db,
        "usuarios",
        usuario.uid
    );

    const documentoUsuario = await getDoc(referenciaUsuario);

    if (!documentoUsuario.exists()) {
        alert("No se encontró tu perfil en la base de datos.");
        window.location.replace("/src/pages/login.html");
        return false;
    }

    const datosUsuario = documentoUsuario.data();

    if (datosUsuario.rol !== "admin") {
        alert("No tienes permisos de administrador.");
        window.location.replace("/index.html");
        return false;
    }

    if (datosUsuario.estado !== "activo") {
        alert("Tu cuenta se encuentra desactivada.");
        window.location.replace("/src/pages/login.html");
        return false;
    }

    if (!usuario.emailVerified) {
        alert("Debes verificar tu correo electrónico.");
        window.location.replace("/src/pages/login.html");
        return false;
    }

    return true;
}

// ========================================
// CARGAR USUARIOS DESDE FIRESTORE
// ========================================

async function cargarUsuarios() {

    tablaUsuarios.innerHTML = `
        <tr>
            <td colspan="6" class="tabla-mensaje">
                Cargando usuarios...
            </td>
        </tr>
    `;

    try {

        const referenciaUsuarios = collection(db, "usuarios");

        const respuesta = await getDocs(referenciaUsuarios);

        usuarios = respuesta.docs.map(documento => ({
            id: documento.id,
            ...documento.data()
        }));

        actualizarEstadisticas();
        mostrarUsuarios();

    } catch (error) {

        console.error("Error al cargar usuarios:", error);

        tablaUsuarios.innerHTML = `
            <tr>
                <td colspan="6" class="tabla-mensaje">
                    No fue posible cargar los usuarios.
                    Verifica los permisos de lectura de Firestore.
                </td>
            </tr>
        `;

        contadorUsuarios.textContent = "Error al cargar usuarios";

    }
}

// ========================================
// ACTUALIZAR ESTADÍSTICAS
// ========================================

function actualizarEstadisticas() {

    const estudiantes = usuarios.filter(
        usuario => usuario.rol === "estudiante"
    ).length;

    const bibliotecarios = usuarios.filter(
        usuario => usuario.rol === "bibliotecario"
    ).length;

    const administradores = usuarios.filter(
        usuario => usuario.rol === "admin"
    ).length;

    totalUsuarios.textContent = usuarios.length;
    totalEstudiantes.textContent = estudiantes;
    totalBibliotecarios.textContent = bibliotecarios;
    totalAdministradores.textContent = administradores;

}

// ========================================
// MOSTRAR USUARIOS
// ========================================

function mostrarUsuarios() {

    if (!tablaUsuarios) return;

    const termino = normalizarTexto(buscarUsuario?.value);

    const rolSeleccionado = filtroRol?.value || "";
    const estadoSeleccionado = filtroEstado?.value || "";

    const usuariosFiltrados = usuarios.filter(usuario => {

        const nombreCompleto = normalizarTexto(
            `${usuario.nombre || ""} ${usuario.apellido || ""}`
        );

        const rut = normalizarTexto(usuario.rut);
        const correo = normalizarTexto(usuario.correo);

        const coincideBusqueda =
            nombreCompleto.includes(termino) ||
            rut.includes(termino) ||
            correo.includes(termino);

        const coincideRol =
            !rolSeleccionado ||
            usuario.rol === rolSeleccionado;

        const coincideEstado =
            !estadoSeleccionado ||
            usuario.estado === estadoSeleccionado;

        return coincideBusqueda && coincideRol && coincideEstado;

    });

    tablaUsuarios.replaceChildren();

    contadorUsuarios.textContent =
        `${usuariosFiltrados.length} usuario(s)`;

    if (usuariosFiltrados.length === 0) {

        const fila = document.createElement("tr");
        const celda = document.createElement("td");

        celda.colSpan = 6;
        celda.className = "tabla-mensaje";
        celda.textContent = "No se encontraron usuarios.";

        fila.appendChild(celda);
        tablaUsuarios.appendChild(fila);

        return;
    }

    usuariosFiltrados.forEach(usuario => {

        const fila = document.createElement("tr");

        // Nombre
        const celdaNombre = document.createElement("td");

        celdaNombre.textContent =
            `${usuario.nombre || ""} ${usuario.apellido || ""}`.trim() ||
            "Sin nombre";

        // RUT
        const celdaRut = document.createElement("td");

        celdaRut.textContent =
            usuario.rut || "No registrado";

        // Correo
        const celdaCorreo = document.createElement("td");

        celdaCorreo.textContent =
            usuario.correo || "Sin correo";

        // Rol
        const celdaRol = document.createElement("td");

        celdaRol.textContent =
            obtenerNombreRol(usuario.rol);

        // Estado
        const celdaEstado = document.createElement("td");

        const etiquetaEstado = document.createElement("span");

        etiquetaEstado.className =
            usuario.estado === "activo"
                ? "estado-activo"
                : "estado-inactivo";

        etiquetaEstado.textContent =
            usuario.estado === "activo"
                ? "Activo"
                : "Inactivo";

        celdaEstado.appendChild(etiquetaEstado);

        // Acciones
        const celdaAcciones = document.createElement("td");

        if (usuario.id === usuarioActual?.uid) {

            celdaAcciones.textContent = "Tu cuenta";

        } else {

            const botonEstado = document.createElement("button");

            botonEstado.type = "button";

            botonEstado.className = "btn-estado";

            botonEstado.textContent =
                usuario.estado === "activo"
                    ? "Desactivar"
                    : "Activar";

            botonEstado.addEventListener("click", () => {
                cambiarEstadoUsuario(usuario);
            });

            celdaAcciones.appendChild(botonEstado);

        }

        fila.append(
            celdaNombre,
            celdaRut,
            celdaCorreo,
            celdaRol,
            celdaEstado,
            celdaAcciones
        );

        tablaUsuarios.appendChild(fila);

    });

}

// ========================================
// TRADUCIR ROLES
// ========================================

function obtenerNombreRol(rol) {

    const roles = {
        estudiante: "Estudiante",
        bibliotecario: "Bibliotecario",
        admin: "Administrador"
    };

    return roles[rol] || "Sin rol";

}

// ========================================
// ACTIVAR / DESACTIVAR USUARIOS
// ========================================

async function cambiarEstadoUsuario(usuario) {

    if (usuario.id === usuarioActual?.uid) {
        alert("No puedes desactivar tu propia cuenta.");
        return;
    }

    const nuevoEstado =
        usuario.estado === "activo"
            ? "inactivo"
            : "activo";

    const accion =
        nuevoEstado === "activo"
            ? "activar"
            : "desactivar";

    const confirmar = confirm(
        `¿Deseas ${accion} la cuenta de ${usuario.nombre || usuario.correo}?`
    );

    if (!confirmar) return;

    try {

        const referenciaUsuario = doc(
            db,
            "usuarios",
            usuario.id
        );

        await updateDoc(referenciaUsuario, {
            estado: nuevoEstado
        });

        alert("Estado del usuario actualizado correctamente.");

        await cargarUsuarios();

    } catch (error) {

        console.error("Error al cambiar el estado:", error);

        alert(
            "No fue posible actualizar el estado. " +
            "Verifica las reglas de seguridad de Firestore."
        );

    }

}

// ========================================
// ABRIR FORMULARIO
// ========================================

function abrirFormulario() {

    if (!formularioUsuario) return;

    formularioUsuario.hidden = false;

    formularioUsuario.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

// ========================================
// CERRAR FORMULARIO
// ========================================

function cerrarFormulario() {

    if (!formularioUsuario) return;

    formularioUsuario.hidden = true;

    formCrearUsuario?.reset();

    if (mensajeFormulario) {
        mensajeFormulario.textContent = "";
    }

}

// ========================================
// EVENTOS DEL FORMULARIO
// ========================================

btnNuevoUsuario?.addEventListener(
    "click",
    abrirFormulario
);

btnCerrarFormulario?.addEventListener(
    "click",
    cerrarFormulario
);

btnCancelarUsuario?.addEventListener(
    "click",
    cerrarFormulario
);

// ========================================
// BÚSQUEDA Y FILTROS
// ========================================

buscarUsuario?.addEventListener(
    "input",
    mostrarUsuarios
);

filtroRol?.addEventListener(
    "change",
    mostrarUsuarios
);

filtroEstado?.addEventListener(
    "change",
    mostrarUsuarios
);

// ========================================
// CREACIÓN DE USUARIOS
// ========================================

formCrearUsuario?.addEventListener("submit", (evento) => {

    evento.preventDefault();

    if (mensajeFormulario) {

        mensajeFormulario.textContent =
            "La creación de cuentas requiere configurar un backend seguro con Firebase Admin SDK. Esta operación todavía no está habilitada.";

    }

});

// ========================================
// INICIALIZACIÓN
// ========================================

onAuthStateChanged(auth, async (usuario) => {

    if (!usuario) {

        window.location.replace("/src/pages/login.html");

        return;
    }

    usuarioActual = usuario;

    try {

        // Primero verificamos el perfil del administrador.
        const autorizado = await verificarAdministrador(usuario);

        if (!autorizado) return;

        console.log("Administrador verificado correctamente.");

        // Después intentamos cargar todos los perfiles.
        await cargarUsuarios();

    } catch (error) {

        console.error(
            "Error durante la verificación del administrador:",
            error
        );

        alert(
            "No fue posible verificar tus permisos. " +
            "Revisa la consola del navegador para conocer el error."
        );

    }

});

console.log("Módulo de administración inicializado.");
