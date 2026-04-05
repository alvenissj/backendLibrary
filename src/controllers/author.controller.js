import { authorModel, bookModel } from "../models/index.js";
import { parsePagination } from "../utils/parsers/parsePagination.js";

// GET ----> /api/v1/authors
export async function getAllAuthorsController(req, res, next) {
  try {
    const { page, sort, order, limit, ...filters } = req.query;
    const pagination = parsePagination({ page, sort, order, limit });
    console.log("Observando desde el controller authors: ", pagination);
    // Mandamos los parámetros al modelo ya sanitizados
    const { data, total } = await authorModel.findAllAuthorsModel({
      ...pagination,
      filter: filters,
    });
    // asfddsf
    res.json({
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

// GET ----> /api/v1/authors/:id
export async function getOneAuthorByIdController(req, res, next) {
  try {
    const { id } = req.params;
    const author = await authorModel.findAuthorByIdModel(id);
    if (!author) {
      return res.status(404).json({
        success: false,
        message: `Author with id "${id}" not found`,
      });
    }
    res.status(200).json({
      success: true,
      data: author,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/v1/authors
export async function createAuthorController(req, res, next) {
  try {
    const { name, nationality, birthYear, bio } = req.body;
    const author = await authorModel.createAuthorModel({
      name,
      nationality,
      birthYear,
      bio,
    });
    res.status(201).json({
      success: true,
      data: author,
    });
  } catch (err) {
    next(err);
  }
}

// PUT /api/v1/authors/:id
export async function updateAuthorController(req, res, next) {
  try {
    const author = await authorModel.replaceAuthorModelPut(
      req.params.id,
      req.body,
    );
    if (!author) {
      return res.status(404).json({
        success: false,
        message: `Author with id "${req.params.id}" not found`,
      });
    }
    res.status(200).json({
      success: true,
      data: author,
    });
  } catch (err) {
    next(err);
  }
}

// PATCH ---> /api/v1/authors/:id
export async function updateAuthorControllerPatch(req, res, next) {
  try {
    const { id } = req.params;
    const author = await authorModel.updateAuthorModelPatch(id, req.body);
    if (!author) {
      return res.status(404).json({
        success: false,
        message: `Author with id "${id}" not found`,
      });
    }

    res.status(200).json({
      success: true,
      message: author,
    });
  } catch (err) {
    next(err);
  }
}

// DELETE
export async function deleteAuthorControler(req, res, next) {
  try {
    const author = await authorModel.findAuthorByIdModel(req.params.id);
    if (!author) {
      return res.status(404).json({
        success: false,
        message: `Author with "${req.params.id}" not found`,
      });
    }

    // VERIFICANDO QUE EL AUTHOR NO TENGA LIBROS ASOCIADOS DE LO CONTRARIO NO SE PODRÁ ELIMINARSE DE LA DB
    const bookCountByAuthor = await authorModel.countBooksByAuthor(
      req.params.id,
    );
    console.log("Desde el controlador: ", bookCountByAuthor);
    if (bookCountByAuthor > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete author — has ${bookCountByAuthor} book(s) associated`,
      });
    }

    await authorModel.deleteAuthorModel(req.params.id);

    res.status(200).json({
      success: true,
      message: "Author deleted successfully",
    });
  } catch (err) {
    next(err);
  }
}
