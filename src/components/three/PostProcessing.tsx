"use client";

import { EffectComposer, Bloom, ChromaticAberration, Vignette, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { Vector2 } from "three";

export default function PostProcessing() {
  return (
    <EffectComposer multisampling={0}>
      {/* Bloom — makes emissive materials glow */}
      <Bloom
        intensity={0.6}
        luminanceThreshold={0.2}
        luminanceSmoothing={0.9}
        mipmapBlur
        radius={0.8}
      />

      {/* Chromatic Aberration — subtle color fringing at edges */}
      <ChromaticAberration
        offset={new Vector2(0.0008, 0.0008)}
      />

      {/* Vignette — darkened edges for cinematic focus */}
      <Vignette
        offset={0.3}
        darkness={0.6}
      />

      {/* Tone Mapping — filmic look */}
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
