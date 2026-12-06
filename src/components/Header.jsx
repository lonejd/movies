import { Maximize, Minimize } from "lucide-react";
import { videoConfig } from "../config/videoConfig.js";
import { usePlayer } from "../hooks/usePlayer.js";

export default function Header() {
  const { fullscreen, toggleFullscreen } = usePlayer();

  return (
    <header className="header" id="top">
      <div className="frame header-inner">
        <a className="brand" href="#top">
          {videoConfig.brand}
        </a>
        <div className="header-actions">
          <nav className="nav" aria-label="Primary">
            <a href="#film">Film</a>
            <a href="#details">Details</a>
          </nav>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleFullscreen}
            aria-pressed={fullscreen}
            aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {fullscreen ? (
              <Minimize size={18} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Maximize size={18} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
