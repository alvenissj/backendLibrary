// queries/buildAuthorQuery.js
export function buildAuthorQuery(filter = {}) {
  const query = {};

  // name: búsqueda parcial, el cliente busca por fragmento de nombre
  if (filter.name?.trim()) {
    query.name = { $regex: filter.name.trim(), $options: "i" };
  }

  // nationality: búsqueda parcial también, "colomb" encuentra "colombiano"
  if (filter.nationality?.trim()) {
    query.nationality = { $regex: filter.nationality.trim(), $options: "i" };
  }

  // birthYear: viene como string desde req.query, hay que convertir
  if (filter.birthYear !== undefined) {
    const year = parseInt(filter.birthYear, 10);
    if (Number.isFinite(year)) {
      query.birthYear = year;
    }
  }

  // fechas de creación: mismo patrón validado que en users
  const from = filter.createdFrom ? new Date(filter.createdFrom) : null;
  const to   = filter.createdTo   ? new Date(filter.createdTo)   : null;

  if ((from && !isNaN(from)) || (to && !isNaN(to))) {
    query.createdAt = {};
    if (from && !isNaN(from)) query.createdAt.$gte = from;
    if (to   && !isNaN(to))   query.createdAt.$lte = to;
  }

  return query;
}