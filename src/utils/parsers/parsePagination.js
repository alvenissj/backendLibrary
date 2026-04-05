export function parsePagination(query) {
  const rawPage = parseInt(query.page, 10); // base 10 explícito siempre
  const rawLimit = parseInt(query.limit, 10);

  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 10;

  const sort = query.sort ? query.sort : "name";
  // console.log("Observando desde el pargePagination: ", sort);
  const order = query.order === "desc" ? "desc" : "asc";

  return { page, limit, sort, order };
}
