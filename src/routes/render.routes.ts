// src/routes/render.routes.ts
import { Router } from "express";
import { renderVideo } from "../controllers/render.controller";

const router = Router();

router.post("/", renderVideo);

export default router;
