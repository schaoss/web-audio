export const site = 'https://webaudio.garyc.fyi'
export const homeTitle = 'JavaScript 音樂漫遊 - 30 天探索 Web Audio！'
export const homeDescription = '跟著 Gary 的鐵人賽筆記，在瀏覽器玩聲音。從振盪器、吉他調音器到鼓機音序器，動手試試 11 個 Web Audio 範例。'

// Use the number in the article title. The series starts at 00, one before the official day counter.
const articleIds = {
  2: 10202670, 3: 10203026, 4: 10203302, 5: 10203618, 6: 10204012,
  7: 10204335, 8: 10204660, 9: 10204983, 10: 10205296, 11: 10205612,
  12: 10205911, 13: 10206210, 14: 10206570, 16: 10207147, 17: 10207391,
  18: 10207642, 19: 10207893, 20: 10208097, 21: 10208332, 22: 10208536,
  23: 10208727, 27: 10209485,
}

export function articleUrl(day: keyof typeof articleIds) {
  return 'https://ithelp.ithome.com.tw/articles/' + articleIds[day]
}

export const demos = [
  {
    name: 'WebAudioApi', path: '/web-audio-api/', label: 'Web Audio API', icon: 'wave-square',
    title: '振盪器與濾波器', days: [2, 3],
    description: '切換正弦波和方波，再調整頻率，聽聽音高和音色有什麼不同。',
  },
  {
    name: 'GuitarTuner', path: '/guitar-tuner/', label: 'Guitar Tuner', icon: 'guitar',
    title: '吉他定音器', days: [4, 5],
    description: '選一條弦播放參考音，試著切換標準調弦和 Drop D，比較第六弦的音高。',
  },
  {
    name: 'StereoPannerNode', path: '/stereo-panner-node/', label: 'Stereo Panner', icon: 'headphones',
    title: '左右聲道', days: [6],
    description: '戴上耳機，拖動 pan 滑桿，聽聲音從左耳移到右耳。',
  },
  {
    name: 'PannerNode', path: '/panner-node/', label: '2D Panner', icon: 'cube',
    title: '空間音效', days: [7],
    description: '拖曳聽者或音源，聽聽距離和方向怎麼影響音量與聲音位置。',
  },
  {
    name: 'Source', path: '/source/', label: 'Source', icon: 'file-audio',
    title: '切換音源', days: [8, 9],
    description: '試用振盪器、音檔或麥克風。選擇 Audio Tag 時，下方控制進度，上方控制出聲。',
  },
  {
    name: 'Analyser', path: '/analyser/', label: 'Analyser', icon: 'chart-bar',
    title: '即時頻譜', days: [10],
    description: '開啟麥克風，從低音哼到高音，觀察頻譜上的波峰如何移動。',
  },
  {
    name: 'GuitarTuner2.0', path: '/guitar-tuner-2.0/', label: 'Guitar Tuner 2.0', icon: 'guitar',
    title: '麥克風吉他調音器', days: [11, 12],
    description: '撥響一條空弦，看看最接近的音名。音分越接近零，音高就越準。',
  },
  {
    name: 'VoiceChanger', path: '/voice-changer/', label: 'Voice Changer', icon: 'microphone',
    title: '即時變聲器', days: [13, 14],
    description: '邊說話邊調整頻率倍率，聽聽自己的聲音變高或變低。',
  },
  {
    name: 'Tone', path: '/tone/', label: 'Tone.js', icon: 'music',
    title: '合成器與和弦', days: [16, 17, 18, 19, 20],
    description: '播放合成器的隨機音符，觀察最近四個音能組成什麼和弦。',
  },
  {
    name: 'Sequencer', path: '/sequencer/', label: 'Sequencer', icon: 'drum',
    title: '鼓組與旋律音序器', days: [21, 22, 23],
    description: '在格子上滑動來編排節奏。切換鼓組與旋律，調整 BPM，再複製網址分享編曲。',
  },
  {
    name: 'WaveSurfer', path: '/wave-surfer/', label: 'WaveSurfer', icon: 'water',
    title: '音檔波形播放器', days: [27],
    description: '按下播放，再點選波形的不同位置，聽聽波形和音量的關係。',
  },
] as const

export type Demo = typeof demos[number]

export function pageInfo(demo?: Demo) {
  return {
    title: demo ? demo.title + ' · ' + demo.label + '｜JavaScript 音樂漫遊' : homeTitle,
    description: demo?.description ?? homeDescription,
    url: site + (demo?.path ?? '/'),
    image: site + '/web-audio-share.jpg',
  }
}
