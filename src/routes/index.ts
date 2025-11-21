import { Router } from "express";
import captionsFromUrlRouter from "./caption.fromUrl.routes";

const router = Router();

router.use("/captions/from-url", captionsFromUrlRouter);

export default router;
