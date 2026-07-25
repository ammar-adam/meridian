import React from "react";
import { Composition } from "remotion";
import { Teaser } from "./Teaser";
import { DURATION_FRAMES, FPS, HEIGHT, WIDTH } from "./brand";
import {
  InvestorCut,
  INVESTOR_DURATION,
  INVESTOR_FPS,
  INVESTOR_HEIGHT,
  INVESTOR_WIDTH,
} from "./InvestorCut";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="InvestorCut"
        component={InvestorCut}
        durationInFrames={INVESTOR_DURATION}
        fps={INVESTOR_FPS}
        width={INVESTOR_WIDTH}
        height={INVESTOR_HEIGHT}
      />
      <Composition
        id="Teaser"
        component={Teaser}
        durationInFrames={DURATION_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
