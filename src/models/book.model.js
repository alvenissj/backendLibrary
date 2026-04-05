import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";
import { buildBookQuery } from "../utils/builders/book.query.js";

const COLLECTION = "books";

const getCollection = () => getDB().collection(COLLECTION);

// CREATE
export async function createBookModel(data) {
  const now = new Date();

  const doc = {
    title: data.title.trim(),
    authorId: new ObjectId(data.authorId),
    isbn: data.isbn.trim(),
    genre: data.genre.trim(),
    year: data.year,
    pages: data.pages,
    available: data.available ?? true,
    createdAt: now,
    updatedAt: now,
  };

  const result = await getCollection().insertOne(doc);

  return { _id: result.insertedId, ...doc };
}

// FIND ALL
export async function findAllBooksModel({
  page,
  limit,
  sort,
  order,
  filter = {},
}) {
  const skip = (page - 1) * limit;
  const sortOrder = order === "desc" ? -1 : 1;
  const sortQuery = { [sort]: sortOrder };

  // CREAMOS EL OBJETO QUE VA A FILTRAR EL USUARIO DEPENDIENDO DE LOS QUERYS ENVIADOS POR EL CLIENTE
  const query = buildBookQuery(filter);

  const collection = getCollection();
  const [data, total] = await Promise.all([
    collection.find(query).sort(sortQuery).skip(skip).limit(limit).toArray(),
    collection.countDocuments(query),
  ]);

  return { data, total };
}

// FIND BY ID
export async function findBookByIdModel(id) {
  return getCollection().findOne({ _id: new ObjectId(id) });
}

// UPDATE (PUT -- reemplazo total)
export async function replaceBookPutModel(id, data) {
  const collection = getCollection();
  const now = new Date();
  const _id = new ObjectId(id);

  // verificar que el libro exista
  const existingBook = await collection.findOne({ _id });
  if (!existingBook) {
    return null;
  }
  // validación defensiva mínima
  if (
    !data.title?.trim() ||
    !data.authorId?.trim() ||
    !data.isbn?.trim() ||
    !data.genre?.trim()
  ) {
    throw new Error("Missing required fields for PUT");
  }

  // construir documento normalizado
  const doc = {
    _id: existingBook._id,
    title: data.title.trim(),
    authorId: new ObjectId(data.authorId),
    isbn: data.isbn.trim(),
    genre: data.genre.trim(),
    year: Number(data.year),
    pages: Number(data.pages),
    available: Boolean(data.available),
    // proteger metadatos
    createdAt: existingBook.createdAt,
    updatedAt: now,
  };

  // reemplazar documento completo
  const result = await collection.findOneAndReplace({ _id }, doc, {
    returnDocument: "after",
  });

  return result;
}

// UPDATE (PATCH - actualización parcial)
export async function updateBooksPatchModel(id, data) {
  const now = new Date();

  const fields = {};

  if (data.title !== undefined) fields.title = data.title.trim();
  if (data.authorId !== undefined)
    fields.authorId = new ObjectId(data.authorId);
  if (data.isbn !== undefined) fields.isbn = data.isbn.trim();
  if (data.genre !== undefined) fields.genre = data.genre.trim();
  if (data.year !== undefined) fields.year = data.year;
  if (data.pages !== undefined) fields.pages = data.pages;
  if (data.available !== undefined) fields.available = data.available;

  fields.updatedAt = now;

  const result = await getCollection().findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: fields },
    { returnDocument: "after" },
  );

  return result;
}

// DELETE
export async function deleteBookModel(id) {
  if (!ObjectId.isValid(id)) return null;
  const result = await getCollection().deleteOne({ _id: new ObjectId(id) });

  return result.deletedCount === 1;
}

