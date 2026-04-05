import { userModel } from "../models/index.js";
import * as userService from "../services/user.service.js";
import { parsePagination } from "../utils/parsers/parsePagination.js";

// GET ALL USERS
export async function getAllUserController(req, res, next) {
  try {
    const { page, limit, sort, order, ...filters } = req.query;
    const pagination = parsePagination({ page, limit, sort, order });
    const { data, total } = await userModel.getAllUserModel({
      ...pagination,
      filter: filters,
    });

    res.status(200).json({
      success: true,
      data,
      pagination: {
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.ceil(total / pagination.limit),
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET ONE USER
export async function getOneUserController(req, res, next) {
  try {
    const { id } = req.params;
    const user = await userModel.getUserByIdModel(id);
    console.log("Observando desde el controller: ", user);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User with id:${id} not found`,
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
}

// CREATE USER
export async function createUserController(req, res, next) {
  try {
    const { name, email, password, role } = req.body;

    const user = await userModel.createUserModel({
      name,
      email,
      password,
      role,
    });

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: user,
    });
  } catch (err) {
    next(err);
  }
}

// PUT - USER ---> TODO
export async function updatedUserControlerPut(req, res, next) {
  try {
    const { id } = req.params;
    const { body } = req;
    // usamos el user.service.js
    const user = await userService.updateUserServicePut(id, body);
    // console.log("Observando user desde el controller: ", user);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User with id: ${id} not found`,
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
}

// UPDATE ---> PATCH
export async function updatedUserControllerPatch(req, res, next) {
  try {
    const { id } = req.params;
    const { body } = req;
    // console.log("Observando el body del controller: ", body);
    const user = await userService.updateUserServicePatch(id, body);
    // console.log("Observando desde el controller:", user);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User with id: ${id} not found`,
      });
    }
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
}

// DELETE CONTROLLER
export async function deleteUserController(req, res, next) {
  try {
    const user = await userModel.deleteUserModel(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User with id: ${req.params.id} not found`,
      });
    }

    res.status(200).json({
      success: user,
      message: "User deleted successfully",
    });
  } catch (err) {
    next(err);
  }
}
