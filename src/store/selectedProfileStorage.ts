const KEY = "selectedProfileId";

/** Último perfil abierto en este navegador. Existe solo mientras hay sesión. */
export const selectedProfileStorage = {
  get: (): number | null => Number(localStorage.getItem(KEY)) || null,
  set: (id: number) => localStorage.setItem(KEY, String(id)),
  clear: () => localStorage.removeItem(KEY),
};
