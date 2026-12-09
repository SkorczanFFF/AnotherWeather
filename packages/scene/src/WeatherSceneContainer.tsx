import type React from "react";
import type { ReactNode } from "react";
import { Component, useCallback, useRef } from "react";
import type { SceneParams } from "./params/sceneParams";
import { WeatherScene as Scene3D, type WeatherSceneViewProps } from "./WeatherScene";

/** Renders nothing on a scene error (the UI works without it); the error goes to the console. */
class SceneErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: unknown) {
    console.error("Weather scene crashed:", error);
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

interface WeatherSceneContainerProps extends WeatherSceneViewProps {
  params: SceneParams;
}

export const WeatherSceneContainer: React.FC<WeatherSceneContainerProps> = ({ params, ...view }) => {
  const box = useRef<HTMLDivElement>(null);
  // `data-drawn`: the page's CSS shows the scene once it has drawn (a canvas is blank until then).
  const drawn = useCallback(() => box.current?.setAttribute("data-drawn", ""), []);
  return (
    <div ref={box} className="weather-scene-container" aria-hidden="true">
      <SceneErrorBoundary>
        <Scene3D params={params} onDrawn={drawn} {...view} />
      </SceneErrorBoundary>
    </div>
  );
};
