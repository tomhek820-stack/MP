import React, {useEffect, useRef} from "react";
import {cancelRender, continueRender, delayRender, staticFile} from "remotion";

/** Load the checked-in Cairo TTF before Remotion captures the first frame. */
export const CairoFontLoader: React.FC = () => {
  const started = useRef(false);
  useEffect(() => {
    if (started.current || typeof document === "undefined") return;
    started.current = true;
    const handle = delayRender("Loading local Cairo font");
    const font = new FontFace("Cairo", `url("${staticFile("assets/fonts/Cairo.ttf")}")`, {
      style: "normal",
      weight: "400",
      display: "swap"
    });
    font.load()
      .then(loaded => {
        (document.fonts as FontFaceSet & {add: (face: FontFace) => void}).add(loaded);
        return document.fonts.load('400 16px "Cairo"');
      })
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle))
      .catch(error => cancelRender(error instanceof Error ? error : new Error(String(error))));
  }, []);
  return null;
};

/** Wrap a composition once, keeping all existing scene props and component APIs intact. */
export function withCairoFont<P extends object>(Component: React.ComponentType<P>): React.FC<P> {
  const WithCairoFont: React.FC<P> = props => <>
    <CairoFontLoader />
    <Component {...props} />
  </>;
  WithCairoFont.displayName = `WithCairoFont(${Component.displayName ?? Component.name ?? "Composition"})`;
  return WithCairoFont;
}
