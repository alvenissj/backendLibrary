export const allowedFields = {
  // USERS
  users: {
    body: ["name", "email", "password", "role"],

    query: [
      "page",
      "limit",
      "sort",
      "order",
      "name",
      "email",
      "role",
      "createdFrom",
      "createdTo",
    ],
  },

  // BOOKS
  books: {
    body: ["title", "authorId", "isbn", "genre", "year", "pages", "available"],

    query: [
      "page",
      "limit",
      "sort",
      "order",
      "title",
      "authorId",
      "genre",
      "year",
      "available",
      "createdFrom",
      "createdTo",
    ],
  },

  // AUTHORS
  authors: {
    body: ["name", "nationality", "birthYear", "bio"],

    query: [
      "page",
      "limit",
      "sort",
      "order",
      "name",
      "nationality",
      "birthYear",
      "createdFrom",
      "createdTo",
    ],
  },
};
