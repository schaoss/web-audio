import { ref, onBeforeUnmount } from 'vue'
import { useRafFn } from '@vueuse/core'
import { useMicrophone } from './useMicrophone'

export function useMicPlayback(
  audioCtx: AudioContext,
  input: AudioNode,
  output: AudioNode,
  render: () => void,
) {
  const mic = useMicrophone(audioCtx, input)
  const isPlaying = ref(false)
  const { pause, resume } = useRafFn(render, { immediate: false })

  function stop() {
    pause()
    mic.stop()
    output.disconnect()
    isPlaying.value = false
  }

  async function clickHandler() {
    if (isPlaying.value || mic.pending.value) {
      stop()
      return
    }
    void audioCtx.resume()
    if (await mic.start()) {
      output.connect(audioCtx.destination)
      isPlaying.value = true
      resume()
    }
  }

  onBeforeUnmount(stop)
  return { isPlaying, clickHandler, error: mic.error, pending: mic.pending }
}
