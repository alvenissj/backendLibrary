import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";
import { buildUserQuery } from "../utils/builders/user.query.js";
import { AppError } from "../utils/AppError.js";
import { hashPassword } from "../services/bcrypt.service.js";

const COLLECTION = "users";
const getCollection = () => getDB().collection(COLLECTION);

//GET ALL
export async function getAllUserModel({
  page,
  limit,
  sort,
  order,
  filter = {},
}) {
  const skip = (page - 1) * limit;
  const sortOrder = order === "desc" ? -1 : 1;
  const sortQuery = { [sort]: sortOrder }; // { email: -1 } construimos el objeto de forma dinámica

  // CREAMOS EL OBJETO QUE VA A FILTRAR EL USUARIO DEPENDIENDO DE LOS QUERYS ENVIADOS POR EL CLIENTE
  const query = buildUserQuery(filter);
  const projection = {
    passwordHash: 0,
  };

  const collection = getCollection();
  const [data, total] = await Promise.all([
    collection
      .find(query)
      .project(projection)
      .sort(sortQuery)
      .skip(skip)
      .limit(limit)
      .toArray(),
    collection.countDocuments(query),
  ]);

  // console.log("Observando el modelo: ", data);

  return { data, total };
}

// GET ONE USER
export async function getUserByIdModel(id) {
  const data = getCollection().findOne(
    { _id: new ObjectId(id) },
    { projection: { passwordHash: 0 } },
  );

  return data;
}

// CREATE USER
export async function createUserModel({
  name,
  email,
  password,
  role = "user",
}) {
  const existingUser = await getCollection().findOne({
    email: email.toLowerCase(),
  });

  if (existingUser) {
    throw new AppError("Email already in use", 409);
  }

  const passwordHash = await hashPassword(password);
  const now = new Date();

  const doc = {
    name: name.trim(),
    email: email.toLowerCase().trim(),
    passwordHash,
    role,
    createdAt: now,
    updatedAt: now,
  };

  const result = await getCollection().insertOne(doc);
  // console.log(result);
  const { passwordHash: _, ...safeUser } = { _id: result.insertedId, ...doc };
  return safeUser; // nunca devolvemos el hash
}

// UPDATE USER --> PUT
export async function replaceUserPutModel(id, data) {
  const collection = getCollection();
  const now = new Date();
  const _id = new ObjectId(id);

  const existingUser = await collection.findOne(
    { _id },
    { projection: { createdAt: 1 } },
  );

  if (!existingUser) return null;

  const doc = {
    _id,
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    password: data.password ?? existingUser.password,
    role: data.role.trim(),
    createdAt: existingUser.createdAt,
    updatedAt: now,
  };

  const result = await collection.findOneAndReplace({ _id }, doc, {
    returnDocument: "after",
  });

  if (!result) return null;

  //seguridad
  const { password, ...safeUser } = result;

  // console.log("EVALUANDO safeUser DESDE EL MODELO:", safeUser);
  return safeUser;
}

// UPDATE USER --> PATCH
export async function updatedUserPatchModel(id, data) {
  const now = new Date();
  const fields = {};

  // console.log("Observando desde el modelo id: ", id);
  // console.log("Observando desde el modelo data: ", data);
  if (data.name !== undefined) fields.name = data.name.trim();
  if (data.email !== undefined) fields.email = data.email.trim().toLowerCase();
  if (data.passwordHash !== undefined)
    fields.passwordHash = data.passwordHash.trim();
  if (data.role !== undefined) fields.role = data.role.trim();

  fields.updatedAt = now;

  const result = await getCollection().findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: fields },
    { returnDocument: "after", projection: { passwordHash: 0 } },
  );

  console.log("Observando desde el modelo: ", result);
  return result;
}

// DELETE ---> USER
export async function deleteUserModel(id) {
  const result = await getCollection().deleteOne({ _id: new ObjectId(id) });

  // deleteOne devuelve { deletedCount: 1 } si borró, 0 si no encontró
  return result.deletedCount === 1 ? true : null;
}
