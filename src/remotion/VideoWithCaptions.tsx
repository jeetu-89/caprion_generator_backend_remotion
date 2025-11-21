// src/remotion/compositions/VideoWithCaptions.tsx
import React from "react";
import { AbsoluteFill, Video, useCurrentFrame, interpolate } from "remotion";

export interface CaptionSegment {
  start: number;
  end: number;
  text: string;
}

export const VideoWithCaptions: React.FC<{
  videoSrc: string;
  captions: CaptionSegment[];
}> = ({ videoSrc, captions }) => {
  const frame = useCurrentFrame();
  const fps = 30;

  const currentTime = frame / fps;

  const active = captions.find(
    (c) => currentTime >= c.start && currentTime <= c.end
  );

  return (
    <AbsoluteFill>
      <Video src={videoSrc} />

      {active && (
        <div
          style={{
            position: "absolute",
            bottom: 80,
            width: "100%",
            textAlign: "center",
            color: "white",
            fontSize: 48,
            fontFamily: "Noto Sans, Noto Sans Devanagari",
            background: "rgba(0,0,0,0.4)",
            padding: "10px 0",
          }}
        >
          {active.text}
        </div>
      )}
    </AbsoluteFill>
  );
};
