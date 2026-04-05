import { ObjectId } from "mongodb";

export function buildBookQuery(filter = {}) {
  const query = {};

  // title (búsqueda parcial)
  if (filter.title?.trim()) {
    query.title = { $regex: filter.title.trim(), $options: "i" };
  }

  // genre (búsqueda parcial)
  if (filter.genre?.trim()) {
    query.genre = { $regex: filter.genre.trim(), $options: "i" };
  }

  // isbn (puedes decidir exacto o parcial, aquí lo dejo parcial)
  if (filter.isbn?.trim()) {
    query.isbn = { $regex: filter.isbn.trim(), $options: "i" };
  }

  // authorId (exacto, ObjectId)
  if (filter.authorId) {
    try {
      query.authorId = new ObjectId(filter.authorId);
    } catch {
      // opcional: ignorar o lanzar error
    }
  }

  // year (exacto)
  if (filter.year !== undefined) {
    const year = parseInt(filter.year, 10);
    if (Number.isFinite(year)) {
      query.year = year;
    }
  }

  // pages (rango)
  const minPages = parseInt(filter.minPages, 10);
  const maxPages = parseInt(filter.maxPages, 10);

  if (Number.isFinite(minPages) || Number.isFinite(maxPages)) {
    query.pages = {};
    if (Number.isFinite(minPages)) query.pages.$gte = minPages;
    if (Number.isFinite(maxPages)) query.pages.$lte = maxPages;
  }

  // available (boolean)
  if (filter.available !== undefined) {
    if (filter.available === "true") query.available = true;
    if (filter.available === "false") query.available = false;
  }

  // 🔹 createdAt (rango de fechas)
  const from = filter.createdFrom ? new Date(filter.createdFrom) : null;
  const to = filter.createdTo ? new Date(filter.createdTo) : null;

  if ((from && !isNaN(from)) || (to && !isNaN(to))) {
    query.createdAt = {};
    if (from && !isNaN(from)) query.createdAt.$gte = from;
    if (to && !isNaN(to)) query.createdAt.$lte = to;
  }

  return query;
}
