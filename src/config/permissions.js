// Nombres de roles — mismos que están en DB y seedRoles()
// Nunca escribir "admin" como string suelto en otro archivo
export const ROLES = {
  USER: "user",
  EDITOR: "editor",
  ADMIN: "admin",
};

// Nombres de recursos — consistentes con tus colecciones MongoDB
export const RESOURCES = {
  USERS: "users",
  BOOKS: "books",
  AUTHORS: "authors",
};

// ACL — Access Control List
// Define qué acciones puede hacer cada rol sobre cada recurso
export const ACL = {
  [RESOURCES.BOOKS]: {
    read:   [ROLES.USER, ROLES.EDITOR, ROLES.ADMIN], 
    create: [ROLES.EDITOR, ROLES.ADMIN],
    update: [ROLES.EDITOR, ROLES.ADMIN],
    delete: [ROLES.ADMIN],
  },
  [RESOURCES.AUTHORS]: {
    read:   [ROLES.USER, ROLES.EDITOR, ROLES.ADMIN],
    create: [ROLES.EDITOR, ROLES.ADMIN],
    update: [ROLES.EDITOR, ROLES.ADMIN],
    delete: [ROLES.ADMIN],
  },
  [RESOURCES.USERS]: {
    read:   [ROLES.ADMIN],          // listar todos — solo admin
    create: [],                     // vacío = público (registro)
    update: [ROLES.USER, ROLES.EDITOR, ROLES.ADMIN],  // isSelfOrAdmin lo refina
    delete: [ROLES.USER, ROLES.ADMIN],                // isSelfOrAdmin lo refina
  },
};