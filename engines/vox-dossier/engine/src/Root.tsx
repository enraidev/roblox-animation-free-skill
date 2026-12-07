import React from "react";
import { Composition } from "remotion";
import { SelfTest } from "./selftest/SelfTest";
// VIDEO-REGISTRY: Add one <Composition> per video below.
// Default TikTok / Shorts vertical size is width={1080} height={1920} fps={30}; use 1920x1080 only when 16:9 landscape is requested.
export const Root: React.FC = () => <>
  <Composition id="SelfTestTikTok" component={SelfTest} width={1080} height={1920} fps={30} durationInFrames={120} />
  <Composition id="SelfTest" component={SelfTest} width={1920} height={1080} fps={30} durationInFrames={120} />
</>;
