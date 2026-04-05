import { Router } from "express";
import { userRouter, authorRouter, bookRouter, authRouter } from "./modules.js";

// MONTAR TODAS LAS RUTAS t
const router = Router();

// AQUÍ VAN A ESTAR TODAS LAS RUTAS DE CADA MÓDULO, ES DECIR, AUTHORS, BOOKS, ETC ETC ETC
router.use("/auth", authRouter);
router.use("/users", userRouter);
router.use("/authors", authorRouter);
router.use("/books", bookRouter);



export default router;
