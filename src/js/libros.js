
import { db } from "./firebase-config.js";
import {
    collection,
    getDocs,
    query,
    orderBy
} from "firebase/firestore";

// Elementos del HTML
const listaLibros = document.getElementById("listaLibros");
const buscarLibro = document.getElementById("buscarLibro");
const filtroCategoria = document.getElementById("filtroCategoria");
const contadorLibros = document.getElementById("contadorLibros");

// Almacenará los libros obtenidos desde Firebase
let libros = [];

// Escapar caracteres especiales para evitar insertar HTML no confiable
function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caracter]);
}

// Obtener los libros desde Firestore
async function cargarLibros() {
    try {
        contadorLibros.textContent = "Cargando libros...";

        const referenciaLibros = collection(db, "libros");
        const consultaLibros = query(
            referenciaLibros,
            orderBy("titulo")
        );

        const resultado = await getDocs(consultaLibros);

        libros = resultado.docs.map(documento => ({
            id: documento.id,
            ...documento.data()
        }));

        cargarCategorias();
        mostrarLibros(libros);

    } catch (error) {
        console.error("Error al cargar los libros:", error);

        contadorLibros.textContent =
            "No fue posible cargar el catálogo.";

        listaLibros.innerHTML = `
            <p class="mensaje-error">
                Ocurrió un error al consultar los libros.
                Inténtalo nuevamente.
            </p>
        `;
    }
}

// Obtener las categorías disponibles
function cargarCategorias() {
    if (!filtroCategoria) return;

    const categorias = [
        ...new Set(
            libros
                .map(libro => libro.categoria)
                .filter(categoria =>
                    typeof categoria === "string" &&
                    categoria.trim() !== ""
                )
        )
    ].sort((a, b) => a.localeCompare(b, "es"));

    filtroCategoria.innerHTML = `
        <option value="">Todas las categorías</option>
        ${categorias.map(categoria => `
            <option value="${escaparHTML(categoria)}">
                ${escaparHTML(categoria)}
            </option>
        `).join("")}
    `;
}

// Mostrar los libros en pantalla
function mostrarLibros(librosMostrar) {
    contadorLibros.textContent =
        `${librosMostrar.length} libro(s) encontrado(s)`;

    if (librosMostrar.length === 0) {
        listaLibros.innerHTML = `
            <p class="mensaje-vacio">
                No se encontraron libros.
            </p>
        `;
        return;
    }

    listaLibros.innerHTML = librosMostrar.map(libro => {
        const titulo = escaparHTML(libro.titulo || "Sin título");
        const autor = escaparHTML(libro.autor || "Autor desconocido");
        const categoria = escaparHTML(
            libro.categoria || "Sin categoría"
        );
        const editorial = escaparHTML(
            libro.editorial || "No especificada"
        );
        const isbn = escaparHTML(libro.isbn || "No registrado");

        const portada = typeof libro.portada === "string" &&
            /^https?:\/\//i.test(libro.portada)
            ? escaparHTML(libro.portada)
            : "";

        const disponible = Number(libro.stockDisponible) > 0;

        const estado = disponible
            ? "Disponible"
            : "No disponible";

        return `
            <article class="libro-card">

                <div class="libro-portada">
                    ${
                        portada
                        ? `
                            <img
                                src="${portada}"
                                alt="Portada de ${titulo}"
                                loading="lazy"
                            >
                        `
                        : `
                            <div class="portada-placeholder">
                                Sin portada
                            </div>
                        `
                    }
                </div>

                <div class="libro-info">
                    <span class="libro-categoria">
                        ${categoria}
                    </span>

                    <h3>${titulo}</h3>

                    <p><strong>Autor:</strong> ${autor}</p>

                    <p><strong>Editorial:</strong> ${editorial}</p>

                    <p><strong>ISBN:</strong> ${isbn}</p>

                    <span class="libro-estado ${
                        disponible ? "disponible" : "no-disponible"
                    }">
                        ${estado}
                    </span>
                </div>

            </article>
        `;
    }).join("");
}

// Aplicar búsqueda y filtros
function filtrarLibros() {
    const texto = buscarLibro?.value.trim().toLowerCase() || "";
    const categoriaSeleccionada = filtroCategoria?.value || "";

    const resultado = libros.filter(libro => {
        const titulo = (libro.titulo || "").toLowerCase();
        const autor = (libro.autor || "").toLowerCase();
        const isbn = (libro.isbn || "").toLowerCase();
        const categoria = libro.categoria || "";

        const coincideTexto =
            titulo.includes(texto) ||
            autor.includes(texto) ||
            isbn.includes(texto);

        const coincideCategoria =
            !categoriaSeleccionada ||
            categoria === categoriaSeleccionada;

        return coincideTexto && coincideCategoria;
    });

    mostrarLibros(resultado);
}

// Eventos
buscarLibro?.addEventListener("input", filtrarLibros);
filtroCategoria?.addEventListener("change", filtrarLibros);

// Inicializar catálogo
cargarLibros();
