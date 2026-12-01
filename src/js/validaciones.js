export function validarNombre(nombre) {
    if (typeof nombre !== "string") return false;

    const valor = nombre.trim();

    return valor.length >= 3 &&
        /^[\p{L}\s'-]+$/u.test(valor);
}



export function limpiarRut(rut) {
    return String(rut ?? "")
        .replace(/[.\-\s]/g, "")
        .toUpperCase();
}

export function validarRut(rut) {
    const rutLimpio = limpiarRut(rut);

    // El cuerpo debe tener entre 1 y 8 dígitos
    // El último carácter corresponde al dígito verificador
    if (!/^\d{1,8}[0-9K]$/.test(rutLimpio)) {
        return false;
    }

    const cuerpo = rutLimpio.slice(0, -1);
    const digitoIngresado = rutLimpio.slice(-1);

    let suma = 0;
    let factor = 2;

    for (let i = cuerpo.length - 1; i >= 0; i--) {
        suma += Number(cuerpo[i]) * factor;
        factor = factor === 7 ? 2 : factor + 1;
    }

    const resultado = 11 - (suma % 11);

    const digitoCalculado =
        resultado === 11 ? "0" :
        resultado === 10 ? "K" :
        String(resultado);

    return digitoIngresado === digitoCalculado;
}

export function validarCorreoInstitucional(email) {
    if (typeof email !== "string") return false;

    const correo = email.trim().toLowerCase();

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
}

// Validar contraseña segura
export function validarPassword(password) {
    if (typeof password !== "string") return false;

    const tieneLongitud = password.length >= 8;
    const tieneMayuscula = /[A-Z]/.test(password);
    const tieneMinuscula = /[a-z]/.test(password);
    const tieneNumero = /[0-9]/.test(password);
    const tieneEspecial = /[^A-Za-z0-9]/.test(password);

    return (
        tieneLongitud &&
        tieneMayuscula &&
        tieneMinuscula &&
        tieneNumero &&
        tieneEspecial
    );
}

// Comprobar que ambas contraseñas coincidan
export function coincidenPasswords(password, confirmacion) {
    return typeof password === "string" &&
        typeof confirmacion === "string" &&
        password === confirmacion;
}
