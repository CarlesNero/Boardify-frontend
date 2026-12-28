/** Códigos que devuelve el backend en /login?error=<código>. */
const LOGIN_ERRORS: Record<string, string> = {
  error_proveedor:
    "Suite Auth ha devuelto un error. Vuelve a intentarlo más tarde.",
  estado_invalido: "El inicio de sesión ha caducado. Vuelve a intentarlo.",
  sin_codigo:
    "Suite Auth no ha enviado el código de acceso. Vuelve a intentarlo.",
  acceso_fallido:
    "No se ha podido completar el inicio de sesión. Vuelve a intentarlo.",
  correo_sin_verificar:
    "Tu correo no está verificado en Suite Auth. Verifícalo y vuelve a entrar.",
  cuenta_vinculada: "Ese correo ya está vinculado a otra cuenta de Boardify.",
  cuenta_desactivada: "Esta cuenta de Boardify está desactivada.",
  hub_invalido:
    "El acceso desde el hub no es válido o ha caducado. Vuelve a abrir Boardify desde el hub.",
  hub_no_disponible:
    "El acceso desde el hub no está disponible ahora. Entra con tu cuenta de la suite.",
  hub_sin_cuenta:
    "No hay ninguna cuenta de Boardify con el correo del hub. Entra una vez con tu cuenta de la suite para crearla.",
};

export const getLoginError = (code: string | null) =>
  code && (LOGIN_ERRORS[code] ?? "No se ha podido iniciar sesión.");
