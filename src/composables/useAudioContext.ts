import { onUnmounted } from 'vue'
import audioUnlock from '@/lib/audioUnlock'

export function useAudioContext() {
  const Context = window.AudioContext || window.webkitAudioContext
  const audioCtx = new Context()
  const cleanup = audioUnlock(audioCtx)

  // Call within the button gesture, including keyboard and non-touch devices.
  function resume() {
    if (audioCtx.state !== 'running') void audioCtx.resume()
  }

  onUnmounted(() => {
    cleanup()
    void audioCtx.close()
  })

  return { audioCtx, resume }
}
