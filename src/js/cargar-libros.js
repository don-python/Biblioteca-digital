
import { auth, db } from "./firebase-config.js";

import { onAuthStateChanged } from "firebase/auth";

import {
    collection,
    doc,
    getDoc,
    setDoc
} from "firebase/firestore";

// ========================================
// CATÁLOGO INICIAL DE LIBROS
// ========================================

const librosIniciales = [
    {
        id: "libro-001",
        titulo: "El Hobbit",
        autor: "J. R. R. Tolkien",
        categoria: "Fantasía",
        editorial: "Minotauro",
        isbn: "9780547928227",
        stockDisponible: 5
    },
    {
        id: "libro-002",
        titulo: "1984",
        autor: "George Orwell",
        categoria: "Ciencia ficción",
        editorial: "Debolsillo",
        isbn: "9780451524935",
        stockDisponible: 4
    },
    {
        id: "libro-003",
        titulo: "Clean Code",
        autor: "Robert C. Martin",
        categoria: "Informática",
        editorial: "Prentice Hall",
        isbn: "9780132350884",
        stockDisponible: 3
    },
    {
        id: "libro-004",
        titulo: "Orgullo y prejuicio",
        autor: "Jane Austen",
        categoria: "Romance",
        editorial: "Penguin Classics",
        isbn: "9780141439518",
        stockDisponible: 4
    },
    {
        id: "libro-005",
        titulo: "El gran Gatsby",
        autor: "F. Scott Fitzgerald",
        categoria: "Novela",
        editorial: "Scribner",
        isbn: "9780743273565",
        stockDisponible: 2
    },
    {
        id: "libro-006",
        titulo: "Matar a un ruiseñor",
        autor: "Harper Lee",
        categoria: "Novela",
        editorial: "Harper Perennial",
        isbn: "9780061120084",
        stockDisponible: 3
    },
    {
        id: "libro-007",
        titulo: "Sapiens",
        autor: "Yuval Noah Harari",
        categoria: "Historia",
        editorial: "Debate",
        isbn: "9780062315007",
        stockDisponible: 4
    },
    {
        id: "libro-008",
        titulo: "El código Da Vinci",
        autor: "Dan Brown",
        categoria: "Suspenso",
        editorial: "Doubleday",
        isbn: "9780307474278",
        stockDisponible: 3
    },
    {
        id: "libro-009",
        titulo: "El principito",
        autor: "Antoine de Saint-Exupéry",
        categoria: "Literatura",
        editorial: "Salamandra",
        isbn: "9780156012195",
        stockDisponible: 6
    },
    {
        id: "libro-010",
        titulo: "Don Quijote de la Mancha",
        autor: "Miguel de Cervantes",
        categoria: "Literatura clásica",
        editorial: "Real Academia Española",
        isbn: "9788420412146",
        stockDisponible: 2
    },
    {
        id: "libro-011",
        titulo: "La Odisea",
        autor: "Homero",
        categoria: "Literatura clásica",
        editorial: "Alianza Editorial",
        isbn: "9788420650938",
        stockDisponible: 3
    },
    {
        id: "libro-012",
        titulo: "El psicoanalista",
        autor: "John Katzenbach",
        categoria: "Suspenso",
        editorial: "Ediciones B",
        isbn: "9788466611872",
        stockDisponible: 4
    },
    {
        id: "libro-013",
        titulo: "Harry Potter y la piedra filosofal",
        autor: "J. K. Rowling",
        categoria: "Fantasía",
        editorial: "Salamandra",
        isbn: "9788478884452",
        stockDisponible: 5
    },
    {
        id: "libro-014",
        titulo: "Los juegos del hambre",
        autor: "Suzanne Collins",
        categoria: "Ciencia ficción",
        editorial: "Scholastic",
        isbn: "9780439023481",
        stockDisponible: 3
    },
    {
        id: "libro-015",
        titulo: "El nombre del viento",
        autor: "Patrick Rothfuss",
        categoria: "Fantasía",
        editorial: "DAW Books",
        isbn: "9780756404741",
        stockDisponible: 2
    },
    {
        id: "libro-016",
        titulo: "Introducción a los algoritmos",
        autor: "Thomas H. Cormen y otros",
        categoria: "Informática",
        editorial: "MIT Press",
        isbn: "9780262033848",
        stockDisponible: 3
    },
    {
        id: "libro-017",
        titulo: "El lenguaje de programación C",
        autor: "Brian W. Kernighan y Dennis M. Ritchie",
        categoria: "Informática",
        editorial: "Prentice Hall",
        isbn: "9780131103627",
        stockDisponible: 4
    },
    {
        id: "libro-018",
        titulo: "Clean Architecture",
        autor: "Robert C. Martin",
        categoria: "Informática",
        editorial: "Prentice Hall",
        isbn: "9780134494166",
        stockDisponible: 2
    },
    {
        id: "libro-019",
        titulo: "Refactoring",
        autor: "Martin Fowler",
        categoria: "Informática",
        editorial: "Addison-Wesley",
        isbn: "9780201633610",
        stockDisponible: 3
    },
    {
        id: "libro-020",
        titulo: "Diseño de patrones",
        autor: "Erich Gamma y otros",
        categoria: "Informática",
        editorial: "Addison-Wesley",
        isbn: "9780201633610",
        stockDisponible: 2
    }
];

// ========================================
// ELEMENTO DE RESULTADO
// ========================================

const resultadoCarga = document.getElementById("resultadoCarga");

function mostrarMensaje(mensaje) {
    if (resultadoCarga) {
        resultadoCarga.textContent = mensaje;
    }

    console.log(mensaje);
}

// ========================================
// CARGAR LIBROS EN FIRESTORE
// ========================================

async function cargarLibros(usuario) {

    try {
        mostrarMensaje("Verificando permisos...");

        // Consultar perfil del usuario
        const referenciaUsuario = doc(
            db,
            "usuarios",
            usuario.uid
        );

        const documentoUsuario = await getDoc(referenciaUsuario);

        if (!documentoUsuario.exists()) {
            mostrarMensaje(
                "No existe un perfil asociado a esta cuenta."
            );
            return;
        }

        const datosUsuario = documentoUsuario.data();

        if (datosUsuario.rol !== "admin") {
            mostrarMensaje(
                "Acceso denegado. Necesitas una cuenta administradora."
            );
            return;
        }

        // Referencia a colección
        const referenciaColeccion = collection(db, "libros");

        let agregados = 0;
        let existentes = 0;
        let errores = 0;

        mostrarMensaje("Comenzando carga de libros...");

        // Recorrer catálogo
        for (const libro of librosIniciales) {

            try {
                const referenciaLibro = doc(
                    referenciaColeccion,
                    libro.id
                );

                const documentoLibro = await getDoc(referenciaLibro);

                // Evitar duplicados
                if (documentoLibro.exists()) {
                    existentes++;
                    continue;
                }

                // Crear documento
                await setDoc(referenciaLibro, {
                    titulo: libro.titulo,
                    autor: libro.autor,
                    categoria: libro.categoria,
                    editorial: libro.editorial,
                    isbn: libro.isbn,
                    portada: `https://covers.openlibrary.org/b/isbn/${libro.isbn}-L.jpg`,
                    stockDisponible: libro.stockDisponible
                });

                agregados++;

                mostrarMensaje(
                    `Cargando libros... ${agregados + existentes + errores}/${librosIniciales.length}`
                );

            } catch (error) {
                console.error(
                    `Error al cargar ${libro.titulo}:`,
                    error
                );

                errores++;
            }
        }

        // Resultado final
        mostrarMensaje(
            `Carga finalizada.\n\n` +
            `Libros agregados: ${agregados}\n` +
            `Libros existentes: ${existentes}\n` +
            `Errores: ${errores}`
        );

    } catch (error) {

        console.error("Error general:", error);

        mostrarMensaje(
            "No se pudo completar la carga. Revisa la consola."
        );
    }
}


onAuthStateChanged(auth, (usuario) => {

    if (!usuario) {
        mostrarMensaje(
            "Debes iniciar sesión con una cuenta administradora."
        );

        return;
    }

    cargarLibros(usuario);

});
