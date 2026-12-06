import VideoPlayer from "./VideoPlayer.jsx";
import { videoConfig } from "../config/videoConfig.js";

export default function Hero() {
  return (
    <section className="hero frame" id="film" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow">{videoConfig.eyebrow}</p>
        <h1 id="hero-title">{videoConfig.title}</h1>
        <p className="lead">{videoConfig.lead}</p>
      </div>
      <VideoPlayer />
    </section>
  );
}
