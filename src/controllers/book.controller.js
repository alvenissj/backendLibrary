import { bookModel } from "../models/index.js";
import { parsePagination } from "../utils/parsers/parsePagination.js";

// GET ----> /api/v1/books
export async function getAllBooksController(req, res, next) {
  try {
    const { page, limit, sort, order, ...filters } = req.query;
    const pagination = parsePagination({ page, limit, sort, order });
    const { data, total } = await bookModel.findAllBooksModel({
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

// GET ----> /api/v1/books/id
export async function getOneBookByIdController(req, res, next) {
  try {
    const { id } = req.params;
    const book = await bookModel.findBookByIdModel(id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: `Book with id "${id}" not found`,
      });
    }

    res.status(200).json({
      success: true,
      data: book,
    });
  } catch (err) {
    next(err);
  }
}

// POST ----> /api/v1/books
export async function createBookController(req, res, next) {
  try {
    const { title, authorId, isbn, genre, year, pages, available } = req.body;
    const book = await bookModel.createBookModel({
      title,
      authorId,
      isbn,
      genre,
      year,
      pages,
      available,
    });
    res.status(201).json({
      success: true,
      data: book,
    });
  } catch (err) {
    next(err);
  }
}

// PUT ----> /api/v1/books/id
export async function updateBookControllerPut(req, res, next) {
  try {
    const book = await bookModel.replaceBookPutModel(req.params.id, req.body);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: `Book with id "${req.params.id}" not found`,
      });
    }

    res.status(200).json({
      success: true,
      data: book,
    });
  } catch (err) {
    next(err);
  }
}

// PATCH ----> /api/v1/books/id
export async function updateBookControllerPatch(req, res, next) {
  try {
    const book = await bookModel.updateBooksPatchModel(req.params.id, req.body);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: `Book with id "${req.params.id}" not found`,
      });
    }

    res.status(200).json({
      success: true,
      data: book,
    });
  } catch (err) {
    next(err);
  }
}

// DELETE
export async function deleteBookController(req, res, next) {
  try {
    const book = await bookModel.deleteBookModel(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: `Book with id "${req.params.id}" not found`,
      });
    }

    res.status(200).json({
      success: book,
      message: "Book deleted successfully",
    });
  } catch (err) {
    next(err);
  }
}
