import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PlayerContext } from "./player-context.js";

export function PlayerProvider({ children }) {
  const stageRef = useRef(null);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => {
      setFullscreen(document.fullscreenElement === stageRef.current);
    };

    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const node = stageRef.current;
    if (!node) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }

      if (node.requestFullscreen) {
        await node.requestFullscreen();
        return;
      }
    } catch {
      // Fall through to the video element's own fullscreen, used by older iOS.
    }

    const video = node.querySelector("video");
    if (video?.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();
    }
  }, []);

  const value = useMemo(
    () => ({ stageRef, fullscreen, toggleFullscreen }),
    [fullscreen, toggleFullscreen],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}
