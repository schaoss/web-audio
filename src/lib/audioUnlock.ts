export default function audioUnlock(audioCtx: AudioContext) {
  function cleanup() {
    document.body.removeEventListener('touchstart', unlock)
    document.body.removeEventListener('touchend', unlock)
  }

  async function unlock() {
    try {
      await audioCtx.resume()
      cleanup()
    } catch {
      // A browser may still require the next explicit playback gesture.
    }
  }

  if (audioCtx.state === 'suspended' && 'ontouchstart' in window) {
    document.body.addEventListener('touchstart', unlock, false)
    document.body.addEventListener('touchend', unlock, false)
  }
  return cleanup
}
