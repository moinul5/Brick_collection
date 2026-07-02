import { Environment as DreiEnvironment } from '@react-three/drei';

/**
 * HDRI environment lighting using drei's built-in presets.
 * "warehouse" preset provides soft, diffused, natural lighting that is ideal
 * for matte clay materials — no harsh highlights, realistic light wrapping.
 * 
 * The environment map is set as both the background lighting source and the
 * reflection source for subtle environmental reflections on the brick surface.
 */
export default function Environment() {
  return (
    <DreiEnvironment 
      preset="warehouse"
      environmentIntensity={0.7}
    />
  );
}
