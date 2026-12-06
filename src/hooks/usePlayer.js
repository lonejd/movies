import { useContext } from "react";
import { PlayerContext } from "../context/player-context.js";

export function usePlayer() {
  const value = useContext(PlayerContext);
  if (!value) {
    throw new Error("usePlayer must be used within PlayerProvider");
  }
  return value;
}
