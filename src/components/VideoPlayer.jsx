import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize, Minimize, Pause, Play, Volume1, Volume2, VolumeX } from "lucide-react";
import { videoConfig } from "../config/videoConfig.js";
import { usePlayer } from "../hooks/usePlayer.js";
import { formatTime } from "../utils/formatTime.js";

function canHover() {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

function readBufferedEnd(video) {
  const ranges = video.buffered;
  if (!ranges.length) return 0;
  const time = video.currentTime;
  for (let index = 0; index < ranges.length; index += 1) {
    if (time >= ranges.start(index) && time <= ranges.end(index)) {
      return ranges.end(index);
    }
  }
  return ranges.end(ranges.length - 1);
}

export default function VideoPlayer() {
  const { stageRef, fullscreen, toggleFullscreen } = usePlayer();
  const videoRef = useRef(null);
  const hideTimer = useRef(null);
  const bufferTimer = useRef(null);
  const lastVolume = useRef(1);

  const [mediaState, setMediaState] = useState("loading");
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedEnd, setBufferedEnd] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [posterFailed, setPosterFailed] = useState(false);

  useEffect(() => {
    const node = stageRef.current;
    const video = videoRef.current;
    if (!node || !video) return undefined;

    const attach = () => {
      if (video.getAttribute("src")) return;
      video.preload = "metadata";
      video.src = videoConfig.videoUrl;
    };

    if (typeof IntersectionObserver === "undefined") {
      attach();
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        attach();
        observer.disconnect();
      },
      { rootMargin: "240px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [stageRef]);

  useEffect(
    () => () => {
      clearTimeout(hideTimer.current);
      clearTimeout(bufferTimer.current);
    },
    [],
  );

  const stopBuffering = useCallback(() => {
    clearTimeout(bufferTimer.current);
    setBuffering(false);
  }, []);

  const startBuffering = useCallback(() => {
    clearTimeout(bufferTimer.current);
    bufferTimer.current = setTimeout(() => setBuffering(true), 180);
  }, []);

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    clearTimeout(hideTimer.current);
    const video = videoRef.current;
    if (canHover() && video && !video.paused) {
      hideTimer.current = setTimeout(() => setControlsVisible(false), 2200);
    }
  }, []);

  const togglePlay = useCallback(async () => {
    const video = videoRef.current;
    if (!video || mediaState === "error") return;

    if (!video.paused && !video.ended) {
      video.pause();
      return;
    }

    if (video.ended) video.currentTime = 0;
    startBuffering();

    try {
      await video.play();
      setStarted(true);
    } catch (error) {
      stopBuffering();
      if (error?.name === "AbortError" || error?.name === "NotAllowedError") return;
      setMediaState("error");
    }
  }, [mediaState, startBuffering, stopBuffering]);

  const seekTo = useCallback((next) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(next)) return;
    const limit = Number.isFinite(video.duration) ? video.duration : next;
    const time = Math.min(Math.max(next, 0), limit);
    video.currentTime = time;
    setCurrent(time);
  }, []);

  const changeVolume = useCallback((next) => {
    const video = videoRef.current;
    if (!video) return;
    const level = Math.min(1, Math.max(0, next));
    video.volume = level;
    video.muted = level === 0;
    if (level > 0) lastVolume.current = level;
    setVolume(level);
    setMuted(level === 0);
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.muted || video.volume === 0) {
      const restored = lastVolume.current > 0 ? lastVolume.current : 1;
      video.muted = false;
      video.volume = restored;
      setMuted(false);
      setVolume(restored);
      return;
    }
    lastVolume.current = video.volume || 1;
    video.muted = true;
    setMuted(true);
  }, []);

  const retry = useCallback(() => {
    const video = videoRef.current;
    setMediaState("loading");
    setStarted(false);
    setPlaying(false);
    setCurrent(0);
    setDuration(0);
    setBufferedEnd(0);
    stopBuffering();
    if (!video) return;
    video.load();
  }, [stopBuffering]);

  const onKeyDown = useCallback(
    (event) => {
      const tag = event.target.tagName;
      if (tag === "INPUT" || tag === "BUTTON" || tag === "A") return;

      const video = videoRef.current;
      if (!video) return;

      if (event.key === " " || event.key === "k" || event.key === "K") {
        event.preventDefault();
        togglePlay();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        seekTo(video.currentTime + 5);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        seekTo(video.currentTime - 5);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        changeVolume((video.muted ? 0 : video.volume) + 0.05);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        changeVolume((video.muted ? 0 : video.volume) - 0.05);
      } else if (event.key === "m" || event.key === "M") {
        event.preventDefault();
        toggleMute();
      } else if (event.key === "f" || event.key === "F") {
        event.preventDefault();
        toggleFullscreen();
      }
    },
    [changeVolume, seekTo, toggleFullscreen, toggleMute, togglePlay],
  );

  const played = duration > 0 ? Math.min(current / duration, 1) : 0;
  const buffered = duration > 0 ? Math.min(bufferedEnd / duration, 1) : 0;
  const idle = playing && !controlsVisible;
  const showPoster = !started && !posterFailed && mediaState !== "error";
  const showCenterPlay = mediaState === "ready" && !playing && !buffering;

  return (
    <div className="player-shell">
      <div
        className={idle ? "player-frame is-idle" : "player-frame"}
        ref={stageRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerMove={revealControls}
        onPointerLeave={() => {
          if (canHover() && videoRef.current && !videoRef.current.paused) {
            setControlsVisible(false);
          }
        }}
        onClick={(event) => {
          if (event.target.closest("button, input, a, .controls")) return;
          togglePlay();
        }}
        role="region"
        aria-label={videoConfig.title}
      >
        <video
          ref={videoRef}
          className={mediaState === "error" ? "is-hidden" : undefined}
          poster={videoConfig.posterUrl}
          preload="none"
          playsInline
          aria-label={videoConfig.title}
          onLoadedMetadata={(event) => {
            const video = event.currentTarget;
            setDuration(video.duration || 0);
            setMediaState("ready");
            stopBuffering();
          }}
          onDurationChange={(event) => {
            setDuration(event.currentTarget.duration || 0);
          }}
          onTimeUpdate={(event) => {
            const video = event.currentTarget;
            setCurrent(video.currentTime);
            setBufferedEnd(readBufferedEnd(video));
          }}
          onProgress={(event) => {
            setBufferedEnd(readBufferedEnd(event.currentTarget));
          }}
          onPlay={() => {
            setPlaying(true);
            setStarted(true);
            revealControls();
          }}
          onPause={() => {
            setPlaying(false);
            setControlsVisible(true);
            clearTimeout(hideTimer.current);
          }}
          onEnded={() => {
            setPlaying(false);
            setControlsVisible(true);
          }}
          onWaiting={startBuffering}
          onPlaying={stopBuffering}
          onCanPlay={stopBuffering}
          onSeeking={startBuffering}
          onSeeked={stopBuffering}
          onError={(event) => {
            if (!event.currentTarget.getAttribute("src")) return;
            stopBuffering();
            setMediaState("error");
          }}
        />

        {mediaState === "error" ? (
          <div className="player-fallback" role="alert">
            <p>This film could not be loaded.</p>
            <button type="button" className="retry" onClick={retry}>
              Try again
            </button>
          </div>
        ) : (
          <>
            {showPoster ? (
              <img
                className="poster"
                src={videoConfig.posterUrl}
                alt=""
                width="1920"
                height="1080"
                fetchPriority="high"
                decoding="async"
                onError={() => setPosterFailed(true)}
              />
            ) : null}

            {(mediaState === "loading" || buffering) && (
              <div className="load-bar" role="status">
                <span />
                <span className="sr-only">Loading video</span>
              </div>
            )}

            {showCenterPlay ? (
              <button
                type="button"
                className="center-play"
                onClick={(event) => {
                  event.stopPropagation();
                  togglePlay();
                }}
                aria-label={started ? "Play" : "Play video"}
              >
                <Play size={30} strokeWidth={1.5} className="center-play-icon" aria-hidden="true" />
              </button>
            ) : null}

            <div className="controls">
              <div
                className="timeline"
                style={{
                  "--played": `${played * 100}%`,
                  "--buffered": `${buffered * 100}%`,
                }}
              >
                <div className="timeline-track" aria-hidden="true">
                  <span className="timeline-buffer" />
                  <span className="timeline-played" />
                </div>
                <input
                  type="range"
                  min={0}
                  max={duration || 0}
                  step={0.1}
                  value={Math.min(current, duration || 0)}
                  disabled={mediaState !== "ready"}
                  aria-label="Seek"
                  aria-valuemin={0}
                  aria-valuemax={Math.floor(duration || 0)}
                  aria-valuenow={Math.floor(current)}
                  aria-valuetext={`${formatTime(current)} of ${formatTime(duration)}`}
                  onChange={(event) => seekTo(Number(event.target.value))}
                  onPointerDown={revealControls}
                />
              </div>

              <div className="controls-row">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={(event) => {
                    event.stopPropagation();
                    togglePlay();
                  }}
                  aria-label={playing ? "Pause" : "Play"}
                  disabled={mediaState !== "ready"}
                >
                  {playing ? (
                    <Pause size={18} strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <Play size={18} strokeWidth={1.5} className="play-nudge" aria-hidden="true" />
                  )}
                </button>

                <p className="time">
                  <span>{formatTime(current)}</span>
                  <span className="time-sep" aria-hidden="true">
                    /
                  </span>
                  <span>{formatTime(duration)}</span>
                </p>

                <div className="controls-spacer" />

                <button
                  type="button"
                  className="icon-btn"
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleMute();
                  }}
                  aria-label={muted || volume === 0 ? "Unmute" : "Mute"}
                  aria-pressed={muted || volume === 0}
                >
                  {muted || volume === 0 ? (
                    <VolumeX size={18} strokeWidth={1.5} aria-hidden="true" />
                  ) : volume < 0.5 ? (
                    <Volume1 size={18} strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <Volume2 size={18} strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>

                <input
                  className="volume"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  aria-label="Volume"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round((muted ? 0 : volume) * 100)}
                  aria-valuetext={`${Math.round((muted ? 0 : volume) * 100)} percent`}
                  onChange={(event) => changeVolume(Number(event.target.value))}
                />

                <button
                  type="button"
                  className="icon-btn"
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleFullscreen();
                  }}
                  aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
                  aria-pressed={fullscreen}
                >
                  {fullscreen ? (
                    <Minimize size={18} strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <Maximize size={18} strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
