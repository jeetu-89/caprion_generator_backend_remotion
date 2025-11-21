import { Router } from "express";
import captionsFromUrlRouter from "./caption.fromUrl.routes";
import renderRoutes from "./render.routes";


const router = Router();

router.use("/captions/from-url", captionsFromUrlRouter);
router.use("/render", renderRoutes);

export default router;
