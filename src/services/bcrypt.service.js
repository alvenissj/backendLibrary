import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

export async function hashPassword(password) {
  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  return await bcrypt.hash(password, salt);
}

// Validamos si el la misma contraseña o otra
export async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}
