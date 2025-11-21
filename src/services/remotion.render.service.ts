// src/services/remotion.render.service.ts
import path from "path";
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { renderMedia } from "@remotion/renderer";
import { uploadFilePathToCloudinary } from "./cloudinary.provider";
import { CaptionSegment } from "../utils/captions.util";
import { randomUUID } from "crypto";
import { downloadToTmp } from "../utils/download.util";
import { getVideoDuration } from "../utils/video.util";

export interface RenderRequestProps {
  videoUrl: string;
  captions: CaptionSegment[];
}

// ⚡ Cache bundle so we don't rebuild Remotion every render
let cachedBundle: string | null = null;

export async function renderFinalVideo(input: RenderRequestProps) {
  const tempId = randomUUID();
  const entry = path.resolve(process.cwd(), "src/remotion/index.ts");
  console.log("🎬 Using Remotion entry:", entry);

  // ⚡ Build Remotion bundle only ONCE
  if (!cachedBundle) {
    console.log("⚡ Bundling Remotion project (1st time only)...");
    cachedBundle = await bundle({
      entryPoint: entry,
      outDir: path.resolve(process.cwd(), "build"), // <-- FIX
    });
    console.log("⚡ Bundle ready at:", cachedBundle);
  } else {
    console.log("⚡ Using cached Remotion bundle");
  }

  const bundled = cachedBundle;

  // Step 1 — Download video locally for fast decoding
  const localVideoPath = await downloadToTmp(
    input.videoUrl,
    `render_${tempId}`
  );

  // Step 2 — Get accurate duration using ffprobe
  const durationInSeconds = await getVideoDuration(localVideoPath);
  const fps = 30;
  const durationInFrames = Math.max(1, Math.ceil(durationInSeconds * fps));

  console.log("🎥 Duration:", durationInSeconds, "seconds");
  console.log("🎞 Frames:", durationInFrames);

  // Step 3 — Output target
  const outPath = `/tmp/render_${tempId}.mp4`;

// Step 4 — Ultra-fast Remotion render
await renderMedia({
  composition: {
    id: "VideoWithCaptions",
    width: 1920,
    height: 1080,
    fps,
    durationInFrames,
  } as any,

  serveUrl: bundled,
  codec: "h264",
  outputLocation: outPath,

  inputProps: {
    videoSrc: localVideoPath,
    captions: input.captions,
  },

  concurrency: "auto",
  port: 5010,
});

  console.log("🎉 Render complete. Uploading to Cloudinary...");

  // Step 5 — Upload to Cloudinary
  const upload = await uploadFilePathToCloudinary(outPath, {
    public_id: `renders/render_${tempId}`,
    resource_type: "video",
  });

  // Step 6 — Cleanup
  try {
    fs.unlinkSync(localVideoPath);
  } catch {}
  try {
    fs.unlinkSync(outPath);
  } catch {}

  return {
    url: upload.secure_url,
    duration: durationInSeconds,
    fps,
  };
}
