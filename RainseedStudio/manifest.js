/*
 * Rainseed Studio · resource mapping
 * 角色名、资源路径、配色都集中在这里，运行端与编辑器共用这一份映射。
 * 把同名的替换素材放进 replaceables/ 即可换成你自己的图、视频和音乐。
 */
window.RAINSEED_MANIFEST = {
  format: 'rainseed.manifest',
  version: 1,
  project: {
    title: 'Rainseed Studio',
    kicker: '互动叙事 · 短篇',
    coverBackgroundId: 'bg_title',
    footer: '本地运行 · 无需联网'
  },
  ui: {
    narratorName: '旁白',
    directionName: '演出手记',
    unknownSpeakerName: '未知声源',
    defaultChoicePrompt: '你要怎么做？'
  },
  characters: {
    char_a: {
      name: '闻溪',
      color: '#f2bd72',
      accent: '#e7a24c',
      portrait: 'replaceables/portraits/char_a/normal.png',
      portraits: {},
      video: 'replaceables/video/char_a.webm',
      voice: ''
    },
    char_b: {
      name: '泊舟',
      color: '#a8cce8',
      accent: '#77b2dd',
      portrait: 'replaceables/portraits/char_b/normal.png',
      portraits: {},
      video: 'replaceables/video/char_b.webm',
      voice: ''
    },
    char_c: {
      name: '频道里的声音',
      color: '#c2d9b6',
      accent: '#9fc28f',
      portrait: '',
      portraits: {},
      video: '',
      voice: ''
    }
  },
  backgrounds: {
    bg_title: {
      name: '雨夜封面',
      src: 'replaceables/backgrounds/bg_title.svg'
    },
    bg_rooftop: {
      name: '雨夜天台',
      src: 'replaceables/backgrounds/bg_rooftop.svg'
    },
    bg_signal_sky: {
      name: '雨后信号天空',
      src: 'replaceables/backgrounds/bg_signal_sky.svg'
    },
    bg_warm_room: {
      name: '檐下暖灯',
      src: 'replaceables/backgrounds/bg_warm_room.svg'
    }
  },
  bgm: {
    bgm_rain: {
      name: '雨落之前',
      src: 'replaceables/audio/bgm_rain.mp3',
      volume: 0.7
    },
    bgm_signal: {
      name: '远方频率',
      src: 'replaceables/audio/bgm_signal.mp3',
      volume: 0.65
    },
    bgm_lullaby: {
      name: '檐下微光',
      src: 'replaceables/audio/bgm_lullaby.mp3',
      volume: 0.65
    }
  }
};
