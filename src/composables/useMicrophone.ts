import { onScopeDispose, ref } from 'vue'

export function useMicrophone(context: AudioContext, target: AudioNode) {
  const error = ref('')
  const pending = ref(false)
  let source: MediaStreamAudioSourceNode | undefined
  let request = 0

  function stop() {
    // Permission can resolve after navigation or a change of source.
    request++
    pending.value = false
    source?.disconnect()
    source?.mediaStream.getTracks().forEach(track => track.stop())
    source = undefined
    error.value = ''
  }

  async function start() {
    stop()
    if (!navigator.mediaDevices?.getUserMedia) {
      error.value = '無法使用麥克風，請用支援錄音的瀏覽器透過 HTTPS 開啟。'
      return false
    }

    const current = request
    pending.value = true
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (request !== current) {
        stream.getTracks().forEach(track => track.stop())
        return false
      }
      source = context.createMediaStreamSource(stream)
      source.connect(target)
      return true
    } catch (cause) {
      stream?.getTracks().forEach(track => track.stop())
      if (request === current) {
        error.value = cause instanceof DOMException && cause.name === 'NotAllowedError'
          ? '麥克風權限已關閉，請在瀏覽器的網站設定中允許存取。'
          : '無法取得聲音，請確認麥克風已連接且可使用。'
      }
      return false
    } finally {
      if (request === current) pending.value = false
    }
  }

  onScopeDispose(stop)
  return { start, stop, error, pending }
}
