import ffmpeg from "ffmpeg-static";
import { spawn } from "child_process";
import path from "path";

export const extractAudio = (videoPath: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const input = path.resolve(videoPath);
    const output = path.join(path.dirname(input), path.basename(input, path.extname(input)) + "_audio.wav");

    const ff = spawn(ffmpeg as string, [
      "-i", input,
      "-ac", "1",
      "-ar", "16000",
      "-vn",
      output,
      "-y"
    ]);

    ff.stderr.on("data", (data) => {
      // ffmpeg logs come here; keep for debugging
      console.log("ffmpeg:", data.toString());
    });

    ff.on("close", (code) => {
      if (code === 0) {
        resolve(output);
      } else {
        reject(new Error(`ffmpeg exited with code ${code}`));
      }
    });
  });
};
