
import { auth, db } from "./firebase-config.js";

import { onAuthStateChanged } from "firebase/auth";

import {
    doc,
    getDoc
} from "firebase/firestore";

// ========================================
// PROTEGER PÁGINAS SEGÚN EL ROL
// ========================================

export function protegerPagina(rolRequerido) {

    onAuthStateChanged(auth, async (usuario) => {

        // 1. Comprobar sesión
        if (!usuario) {
            window.location.replace("/src/pages/login.html");
            return;
        }

        try {

            // 2. Consultar perfil en Firestore
            const referenciaUsuario = doc(
                db,
                "usuarios",
                usuario.uid
            );

            const documentoUsuario = await getDoc(referenciaUsuario);

            // 3. Comprobar existencia del perfil
            if (!documentoUsuario.exists()) {
                await auth.signOut();
                window.location.replace("/src/pages/login.html");
                return;
            }

            const datosUsuario = documentoUsuario.data();

            // 4. Comprobar estado de la cuenta
            if (datosUsuario.estado !== "activo") {
                await auth.signOut();
                alert("Tu cuenta se encuentra desactivada.");
                window.location.replace("/src/pages/login.html");
                return;
            }

            // 5. Comprobar correo verificado
            if (!usuario.emailVerified) {
                await auth.signOut();
                alert("Debes verificar tu correo electrónico.");
                window.location.replace("/src/pages/login.html");
                return;
            }

            // 6. Comprobar rol requerido
            if (datosUsuario.rol !== rolRequerido) {

                alert(
                    "No tienes permisos para acceder a esta página."
                );

                // Redirigir al panel correspondiente
                switch (datosUsuario.rol) {

                    case "estudiante":
                        window.location.replace(
                            "/src/pages/estudiante.html"
                        );
                        break;

                    case "bibliotecario":
                        window.location.replace(
                            "/src/pages/bibliotecario.html"
                        );
                        break;

                    case "admin":
                        window.location.replace(
                            "/src/pages/administrador.html"
                        );
                        break;

                    default:
                        await auth.signOut();
                        window.location.replace(
                            "/src/pages/login.html"
                        );
                }

                return;
            }

            // 7. Acceso autorizado
            console.log(
                `Acceso autorizado: ${datosUsuario.rol}`
            );

        } catch (error) {

            console.error(
                "Error al verificar permisos:",
                error
            );

            alert(
                "No fue posible verificar tus permisos. Intenta nuevamente."
            );

            // No cerrar sesión por un error temporal de conexión.
            // Mantener la página sin autorizar y mostrar el error.
        }

    });

}
