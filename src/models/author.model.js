import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";
import { buildAuthorQuery } from "../utils/builders/author.query.js";

const COLLECTION = "authors";

// Lazy access (acceso perezoso)--> obtiene la colección solo cuando se necesita.
const getCollection = () => getDB().collection(COLLECTION);

// FIND ALL
export async function findAllAuthorsModel({
  page,
  limit,
  sort,
  order,
  filter = {},
}) {
  const skip = (page - 1) * limit; // calcula los saltos de página
  const sortOrder = order === "desc" ? -1 : 1;
  const sortQuery = { [sort]: sortOrder };

  // CREAMOS EL OBJETO QUE VA A FILTRAR EL USUARIO DEPENDIENDO DE LOS QUERYS ENVIADOS POR EL CLIENTE
  const query = buildAuthorQuery(filter);

  const collection = getCollection();
  const [data, total] = await Promise.all([
    collection.find(query).sort(sortQuery).skip(skip).limit(limit).toArray(),
    collection.countDocuments(),
  ]);

  return { data, total };
}

// FIND BY ID
export async function findAuthorByIdModel(id) {
  if (!ObjectId.isValid(id)) return null;
  return getCollection().findOne({ _id: new ObjectId(id) });
}

// CREATE
export async function createAuthorModel(data) {
  const now = new Date();
  const doc = {
    name: data.name.trim(),
    nationality: data.nationality.trim(),
    birthYear: data.birthYear,
    bio: data.bio?.trim() ?? null,
    createdAt: now,
    updatedAt: now,
  };

  const result = await getCollection().insertOne(doc);

  return { _id: result.insertedId, ...doc };
}

// UPDATE (PUT -- reemplazo total)
export async function replaceAuthorModelPut(id, data) {
  const collection = getCollection();
  const now = new Date();
  const _id = new ObjectId(id);
  // verificar que el libro exista
  const existingAuthor = await collection.findOne({ _id });
  if (!existingAuthor) {
    return null;
  }
  // validación defensiva mínima
  if (
    !data.name?.trim() ||
    !data.nationality?.trim() ||
    !Number.isInteger(data.birthYear) ||
    !data.bio?.trim()
  ) {
    throw new Error("Missing required fields for PUT");
  }
  // construir documento normalizado
  const doc = {
    _id: existingAuthor._id,
    name: data.name.trim(),
    nationality: data.nationality.trim(),
    birthYear: data.birthYear,
    bio: data.bio?.trim() ?? null,
    updatedAt: now,
    createdAt: existingAuthor.createdAt,
  };

  // reemplazar documento completo
  const result = await collection.findOneAndReplace({ _id }, doc, {
    returnDocument: "after",
  });

  return result;
}

// UPDATE (PATCH - Actualización parcial);

export async function updateAuthorModelPatch(id, data) {
  const collection = getCollection();
  const _id = new ObjectId(id);
  const now = new Date();

  const existingAuthor = await collection.findOne({ _id });
  if (!existingAuthor) {
    return null;
  }
  const fields = {};
  if (data.name !== undefined) fields.name = data.name.trim();
  if (data.nationality !== undefined)
    fields.nationality = data.nationality.trim();
  if (data.birthYear !== undefined) fields.birthYear = data.birthYear;
  if (data.bio !== undefined) fields.bio = data.bio.trim();

  fields.updatedAt = now;

  const result = await getCollection().findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: fields },
    { returnDocument: "after" },
  );

  return result;
}

// DELETE
export async function deleteAuthorModel(id) {
  const result = await getCollection().deleteOne({ _id: new ObjectId(id) });

  return result.deletedCount === 1;
}

// COUNT BOOKS BY AUTHOR
export async function countBooksByAuthor(id) {
  const db = getDB().collection("books");
  const books = await db.countDocuments({ authorId: new ObjectId(id) });
  return books;
}
