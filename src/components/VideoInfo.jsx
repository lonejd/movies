import { videoConfig } from "../config/videoConfig.js";
import { useReveal } from "../hooks/useReveal.js";

export default function VideoInfo() {
  const ref = useReveal();

  return (
    <section className="info frame reveal" id="details" ref={ref} aria-labelledby="video-title">
      <div className="rule" />
      <div className="info-head">
        <h2 id="video-title">{videoConfig.title}</h2>
        <p className="meta">
          <span>{videoConfig.category}</span>
          <span className="meta-dot" aria-hidden="true">
            ·
          </span>
          <span>{videoConfig.releaseDate}</span>
        </p>
      </div>
      <p className="info-copy">{videoConfig.description}</p>
      {videoConfig.credit ? <p className="credit">{videoConfig.credit}</p> : null}
    </section>
  );
}
