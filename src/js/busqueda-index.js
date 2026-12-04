
import { db } from "./firebase-config.js";
import {
    collection,
    getDocs
} from "firebase/firestore";

const formulario = document.getElementById("search-form");
const campoBusqueda = document.getElementById("search-input");
const mensaje = document.getElementById("search-message");
const resultados = document.getElementById("search-results");
const botonBuscar = document.getElementById("search-button");

function normalizar(texto) {
    return String(texto || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

async function buscarLibros(termino) {
    const consulta = await getDocs(collection(db, "libros"));

    const libros = consulta.docs.map(documento => ({
        id: documento.id,
        ...documento.data()
    }));

    return libros.filter(libro => {
        return (
            normalizar(libro.titulo).includes(termino) ||
            normalizar(libro.autor).includes(termino) ||
            normalizar(libro.categoria).includes(termino)
        );
    });
}

function mostrarResultados(libros) {
    resultados.replaceChildren();

    if (libros.length === 0) {
        mensaje.textContent = "No se encontraron libros.";
        return;
    }

    mensaje.textContent = `Se encontraron ${libros.length} libro(s).`;

    libros.forEach(libro => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "search-book-card";

        const titulo = document.createElement("h3");
        titulo.textContent = libro.titulo || "Sin título";

        const autor = document.createElement("p");
        autor.textContent = `Autor: ${libro.autor || "No especificado"}`;

        const categoria = document.createElement("p");
        categoria.textContent = `Categoría: ${libro.categoria || "Sin categoría"}`;

        const stock = document.createElement("p");
        stock.textContent = `Disponibles: ${Number(libro.stockDisponible ?? 0)}`;

        const enlace = document.createElement("a");
        enlace.href = "/src/pages/catalogo.html";
        enlace.textContent = "Ver catálogo";
        enlace.className = "search-book-link";

        tarjeta.append(titulo, autor, categoria, stock, enlace);
        resultados.appendChild(tarjeta);
    });
}

if (formulario) {
    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        evento.stopPropagation();

        const termino = normalizar(campoBusqueda.value);

        resultados.replaceChildren();

        if (!termino) {
            mensaje.textContent = "Escribe el nombre de un libro o autor.";
            return;
        }

        botonBuscar.disabled = true;
        botonBuscar.textContent = "Buscando...";
        mensaje.textContent = "Buscando libros...";

        try {
            const libros = await buscarLibros(termino);
            mostrarResultados(libros);
        } catch (error) {
            console.error("Error al buscar libros:", error);
            mensaje.textContent = "Error al consultar los libros. Revisa la conexión con Firebase.";
        } finally {
            botonBuscar.disabled = false;
            botonBuscar.textContent = "Buscar";
        }
    });
}
