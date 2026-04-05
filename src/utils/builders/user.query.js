export function buildUserQuery(filter = {}) {
  const query = {};

  // name: búsqueda parcial case-insensitive
  if (filter.name?.trim()) {
    query.name = { $regex: filter.name.trim(), $options: "i" };
  }

  // email: exacto y normalizado
  if (filter.email?.trim()) {
    query.email = filter.email.trim().toLowerCase();
  }

  // role: lista blanca obligatoria del role
  const ALLOWED_ROLES = ["admin", "user", "editor"]; // ajusta a tu dominio
  if (filter.role && ALLOWED_ROLES.includes(filter.role)) {
    query.role = filter.role;
  }

  // fechas: validar antes de crear Date
  const from = filter.createdFrom ? new Date(filter.createdFrom) : null;
  const to = filter.createdTo ? new Date(filter.createdTo) : null;

  if ((from && !isNaN(from)) || (to && !isNaN(to))) {
    query.createdAt = {};
    if (from && !isNaN(from)) query.createdAt.$gte = from;
    if (to && !isNaN(to)) query.createdAt.$lte = to;
  }

  return query;
}
