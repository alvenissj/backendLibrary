import { userModel } from "../models/index.js";
import { hashPassword } from "./bcrypt.service.js";

// Para POST
export async function createUserService(data) {
  const preparedData = { ...data };

  preparedData.passwordHash = await hashPassword(password);

  return await userModel.createUserModel(preparedData);
}

// Para PUT
export async function updateUserServicePut(id, data) {
  const { password, ...rest } = data;

  const preparedData = { ...rest };

  // Solo si viene password ---> lo hash
  if (password) {
    preparedData.passwordHash = await hashPassword(password);
  }

  return await userModel.replaceUserPutModel(id, preparedData);
}

// Para PATCH
export async function updateUserServicePatch(id, data) {
  const { password, ...rest } = data; // separar password del resto

  const preparedData = { ...rest }; // el resto va directo

  if (password) {
    preparedData.passwordHash = await hashPassword(password); // hashear y guardar con nombre correcto
  }

  return await userModel.updatedUserPatchModel(id, preparedData);
}
