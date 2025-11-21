// src/remotion/remotion-root.ts
import React from "react";
import { Composition } from "remotion";
import { VideoWithCaptions } from "./VideoWithCaptions";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VideoWithCaptions"
        component={VideoWithCaptions}
        durationInFrames={30 * 60} // 60 seconds default; replaced dynamically
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          videoSrc: "",
          captions: [],
        }}
      />
    </>
  );
};
