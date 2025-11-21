// src/controllers/render.controller.ts
import { Request, Response } from "express";
import { renderFinalVideo } from "../services/remotion.render.service";

export const renderVideo = async (req: Request, res: Response) => {
  try {
    const { videoUrl, captions } = req.body;

    if (!videoUrl || !captions)
      return res.status(400).json({ error: "videoUrl & captions required" });

    const output = await renderFinalVideo({ videoUrl, captions });

    res.json({
      message: "Render complete",
      outputUrl: output.url,
      duration: output.duration,
    });
  } catch (err: any) {
    console.error("Render error:", err);
    res.status(500).json({ error: err.message });
  }
};
