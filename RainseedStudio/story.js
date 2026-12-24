/*
 * Rainseed Studio · 示例剧情《雨停以前》
 * 这是创作编辑器导出的同款数据：window.RAINSEED_STORY。
 * 在编辑器里修改并覆盖本文件，或直接让编辑器导出一份新的 story.js。
 */
window.RAINSEED_STORY = {
  "format": "rainseed.story",
  "version": 1,
  "meta": {
    "title": "雨停以前",
    "author": "Rainseed Studio",
    "tagline": "雨夜、旧频道，与一封没有寄出的声音。",
    "description": "一段雨夜里的短篇互动叙事。一次选择，两个结局。",
    "startNodeId": "n_open_scene",
    "updatedAt": "2026-12-22T03:00:00.000Z"
  },
  "nodes": [
    {
      "id": "n_open_scene",
      "type": "scene",
      "label": "01 · 雨夜天台",
      "x": 50,
      "y": 70,
      "backgroundId": "bg_rooftop",
      "bgmId": "bgm_rain",
      "next": [
        "n_open_event"
      ]
    },
    {
      "id": "n_open_event",
      "type": "event",
      "label": "02 · 旧收音机",
      "x": 308,
      "y": 70,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_radio_line"
      ],
      "text": "雨下到第七分钟，屋檐下的旧收音机忽然自己亮了。沙沙的电流声里，像是有人正把明天折好，轻轻塞进今晚。"
    },
    {
      "id": "n_radio_line",
      "type": "dialogue",
      "label": "03 · 频道里的声音",
      "x": 566,
      "y": 70,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_a_line_1"
      ],
      "speakerId": "char_c",
      "text": "……如果你听见这段话，明天，请别带伞。",
      "expression": "电流杂音",
      "voice": "replaceables/voice/radio_cue_01.wav",
      "portrait": "",
      "video": ""
    },
    {
      "id": "n_a_line_1",
      "type": "dialogue",
      "label": "04 · 多出的名字",
      "x": 824,
      "y": 70,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_b_line_1"
      ],
      "speakerId": "char_a",
      "text": "它每晚都只播这一句。可今天……后面多了一个名字。",
      "expression": "侧耳",
      "voice": "",
      "portrait": "",
      "video": ""
    },
    {
      "id": "n_b_line_1",
      "type": "dialogue",
      "label": "05 · 倒转的指针",
      "x": 1082,
      "y": 70,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_a_line_2"
      ],
      "speakerId": "char_b",
      "text": "别急着关。你看，指针在往回走。",
      "expression": "专注",
      "voice": "",
      "portrait": "",
      "video": ""
    },
    {
      "id": "n_a_line_2",
      "type": "dialogue",
      "label": "06 · 回到哪一刻",
      "x": 1082,
      "y": 330,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_choice_rain"
      ],
      "speakerId": "char_a",
      "text": "往回走？它想让我们回到哪一刻？",
      "expression": "迟疑",
      "voice": "",
      "portrait": "",
      "video": ""
    },
    {
      "id": "n_choice_rain",
      "type": "choice",
      "label": "07 · 雨声渐近",
      "x": 1340,
      "y": 330,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_go_scene",
        "n_stay_scene"
      ],
      "prompt": "雨声越来越近。你要怎么回应频道里的声音？",
      "options": [
        {
          "text": "把频率抄在掌心，推门去追信号。",
          "target": "n_go_scene"
        },
        {
          "text": "关掉收音机，把这一夜留在屋檐下。",
          "target": "n_stay_scene"
        }
      ]
    },
    {
      "id": "n_go_scene",
      "type": "scene",
      "label": "08A · 雨幕深处",
      "x": 1082,
      "y": 590,
      "backgroundId": "bg_signal_sky",
      "bgmId": "bgm_signal",
      "next": [
        "n_go_cue"
      ]
    },
    {
      "id": "n_go_cue",
      "type": "direction",
      "label": "09A · 远处的信号塔",
      "x": 824,
      "y": 590,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_go_line"
      ],
      "speakerId": "char_a",
      "text": "（远处的信号塔亮了一下，像谁在雨里回了头。）",
      "expression": "望向远处",
      "voice": "",
      "portrait": "",
      "video": ""
    },
    {
      "id": "n_go_line",
      "type": "dialogue",
      "label": "10A · 寄存的话",
      "x": 566,
      "y": 590,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_end_signal"
      ],
      "speakerId": "char_b",
      "text": "原来不是明天。是有人把没来得及说的话，寄存在了雨里。",
      "expression": "轻声",
      "voice": "",
      "portrait": "",
      "video": ""
    },
    {
      "id": "n_end_signal",
      "type": "ending",
      "label": "11A · 向雨里走去",
      "x": 308,
      "y": 590,
      "backgroundId": "",
      "bgmId": "",
      "next": [],
      "endingTitle": "向雨里走去",
      "text": "你们沿着忽明忽暗的频率跑上天台。雨停的那一刻，收音机里传来一声很轻的「收到」。有些话不必等到明天——今夜，已经有人听见。"
    },
    {
      "id": "n_stay_scene",
      "type": "scene",
      "label": "08B · 檐下灯火",
      "x": 1082,
      "y": 850,
      "backgroundId": "bg_warm_room",
      "bgmId": "bgm_lullaby",
      "next": [
        "n_stay_line_a"
      ]
    },
    {
      "id": "n_stay_line_a",
      "type": "dialogue",
      "label": "09B · 听完这一夜",
      "x": 824,
      "y": 850,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_stay_line_b"
      ],
      "speakerId": "char_a",
      "text": "那就让它播完吧。至少今晚，雨声不用一个人听。",
      "expression": "轻声",
      "voice": "",
      "portrait": "",
      "video": ""
    },
    {
      "id": "n_stay_line_b",
      "type": "dialogue",
      "label": "10B · 等明天天晴",
      "x": 566,
      "y": 850,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_end_stay"
      ],
      "speakerId": "char_b",
      "text": "嗯。明天的事，等明天天晴了再问。",
      "expression": "释然",
      "voice": "",
      "portrait": "",
      "video": ""
    },
    {
      "id": "n_end_stay",
      "type": "ending",
      "label": "11B · 留在屋檐下",
      "x": 308,
      "y": 850,
      "backgroundId": "",
      "bgmId": "",
      "next": [],
      "endingTitle": "留在屋檐下",
      "text": "你们关掉收音机，雨声重新落回屋檐。那串没有答案的频率被留在小小的屏幕里，像一颗还没发芽的种子。有些夜晚不需要被解开，只需要有人一起听完。"
    }
  ]
};
