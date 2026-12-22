import { useState } from "react"

export function useLessonPlayer(stepCount: number) {
  const [index, setIndex] = useState(0)
  const [playback, setPlayback] = useState<"ready" | "playing" | "paused">("ready")
  const playing = playback === "playing"
  const ended = index === stepCount - 1

  function advance() {
    setIndex(index + 1)
    if (index + 1 === stepCount - 1) setPlayback("ready")
  }

  function togglePlayback() {
    if (ended) setIndex(0)
    setPlayback(playing ? "paused" : "playing")
  }

  function selectStep(step: number) {
    setPlayback("ready")
    setIndex(step)
  }

  return { index, playback, playing, ended, advance, togglePlayback, selectStep }
}
