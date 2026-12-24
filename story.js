/*
 * Rainseed Studio · story export
 * 由创作编辑器为可玩包自动生成。
 */
window.RAINSEED_STORY = {
  "format": "rainseed.story",
  "version": 1,
  "meta": {
    "title": "雨停以前",
    "author": "Rainseed Studio",
    "tagline": "雨夜、旧频道，与一封没有寄出的声音。",
    "description": "一段雨夜里的短篇互动叙事。一次选择，两个结局。",
    "startNodeId": "n_mxy5zsix5ei",
    "updatedAt": "2026-12-23T11:57:39.030Z"
  },
  "nodes": [
    {
      "id": "n_mxy5zsix5ei",
      "type": "event",
      "label": "",
      "x": 154,
      "y": 772,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxy9g79yy43"
      ],
      "text": "微风轻轻晃动草叶、藤蔓、白色小花，整片森林安静、清新、温柔。"
    },
    {
      "id": "n_mxy698m0gcz",
      "type": "dialogue",
      "label": "新对话",
      "x": 588,
      "y": 434,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzy9nayugn"
      ],
      "speakerId": "char_yenan",
      "text": "你终于醒啦，林粟。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxy6cowvrk2",
      "type": "event",
      "label": "新事件",
      "x": 398,
      "y": 598,
      "backgroundId": "bg_senlin_1_daylight",
      "bgmId": "",
      "next": [
        "n_mxyhus3lbwn"
      ],
      "text": "你坐在林间开满碎花的草地上，缓缓睁开眼睛。"
    },
    {
      "id": "n_mxy9fpaeqmz",
      "type": "event",
      "label": "新事件",
      "x": 4,
      "y": 578,
      "backgroundId": "bg_senlin_1_daylight",
      "bgmId": "bgm_1",
      "next": [
        "n_mxy5zsix5ei"
      ],
      "text": "暖柔的日光穿过层层古树枝叶，落下斑驳碎金光斑。"
    },
    {
      "id": "n_mxy9g79yy43",
      "type": "event",
      "label": "新事件",
      "x": 268,
      "y": 438,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxy6cowvrk2"
      ],
      "text": "没有黑夜的朦胧，是正在活着、正在呼吸的治愈森林。"
    },
    {
      "id": "n_mxyhus3lbwn",
      "type": "event",
      "label": "新事件",
      "x": 548,
      "y": 778,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxy698m0gcz"
      ],
      "text": "耳边响起细碎、轻柔、像风铃一样的小声——是无数叶喃聚集在一起的低语。"
    },
    {
      "id": "n_mxyi1oy16m7",
      "type": "choice",
      "label": "新分支",
      "x": 890,
      "y": 436,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzyaihe9y4"
      ],
      "prompt": "",
      "options": [
        {
          "text": "为什么……这么安静呀？明明阳光这么好看。",
          "target": "n_mxzyaihe9y4"
        }
      ]
    },
    {
      "id": "n_mxyi4bvvvaf",
      "type": "event",
      "label": "新事件",
      "x": 1430,
      "y": 614,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyi4qk00if"
      ],
      "text": "你低头看向身边的花草。"
    },
    {
      "id": "n_mxyi4qk00if",
      "type": "event",
      "label": "新事件",
      "x": 1574,
      "y": 764,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyi5kvcv1c"
      ],
      "text": "明明是白天，却有不少花草颜色浅浅发灰、失去生机、垂着花瓣。"
    },
    {
      "id": "n_mxyi5kvcv1c",
      "type": "choice",
      "label": "新分支",
      "x": 1616,
      "y": 446,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzyp1tdtcv"
      ],
      "prompt": "",
      "options": [
        {
          "text": "那……它们会消失吗？",
          "target": "n_mxzyp1tdtcv"
        }
      ]
    },
    {
      "id": "n_mxyi8sd33k0",
      "type": "dialogue",
      "label": "新对话",
      "x": 2142,
      "y": 602,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyi9ajsrix"
      ],
      "speakerId": "char_yenan",
      "text": "风听你的选择，森林也听你的选择。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxyi9ajsrix",
      "type": "choice",
      "label": "新分支",
      "x": 2426,
      "y": 734,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyibvzcdfk",
        "n_mxyigvmw7n5",
        "n_mxyinrser98"
      ],
      "prompt": "12月23日左右你最好选第二个因为1和3还没更新",
      "options": [
        {
          "text": "温柔安抚 · 陪花草慢慢恢复",
          "target": "n_mxyibvzcdfk"
        },
        {
          "text": "起身前行 · 去往森林深处",
          "target": "n_mxyigvmw7n5"
        },
        {
          "text": "静静观望 · 尊重森林的自然节律",
          "target": "n_mxyinrser98"
        }
      ]
    },
    {
      "id": "n_mxyibvzcdfk",
      "type": "choice",
      "label": "1",
      "x": 2778,
      "y": 828,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyicij4xgw"
      ],
      "prompt": "",
      "options": [
        {
          "text": "我不走，我陪着你们好不好。慢慢长就好，不用着急变好。",
          "target": "n_mxyicij4xgw"
        }
      ]
    },
    {
      "id": "n_mxyicij4xgw",
      "type": "event",
      "label": "新事件",
      "x": 3140,
      "y": 830,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyicr73gre"
      ],
      "text": "指尖落下细碎柔光。\n原本发灰的花瓣，一点点重新染上浅嫩的颜色。"
    },
    {
      "id": "n_mxyicr73gre",
      "type": "dialogue",
      "label": "新对话",
      "x": 3508,
      "y": 832,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyicrcby42"
      ],
      "speakerId": "char_yenan",
      "text": "好温柔的选择……",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxyicrcby42",
      "type": "dialogue",
      "label": "新对话",
      "x": 3834,
      "y": 844,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyidqv4f3l"
      ],
      "speakerId": "char_yenan",
      "text": "原来守护，不一定是奔跑和拯救。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxyidqv4f3l",
      "type": "dialogue",
      "label": "新对话",
      "x": 4154,
      "y": 842,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyiecc8nes"
      ],
      "speakerId": "char_yenan",
      "text": "也可以是安静的陪伴。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxyiecc8nes",
      "type": "ending",
      "label": "新结局",
      "x": 4456,
      "y": 840,
      "backgroundId": "bg_senlin_1_dask",
      "bgmId": "",
      "next": [],
      "endingTitle": "结局：晴林伴生·温柔常驻｜治愈完美结局",
      "text": "你选择陪伴而非奔赴。\n白日苗圃保留了最纯粹的生息，被遗忘的花草重新愿意生长。\n整片森林记住了你的温柔心性。"
    },
    {
      "id": "n_mxyigvmw7n5",
      "type": "event",
      "label": "2",
      "x": 2782,
      "y": 996,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyihs9zatc"
      ],
      "text": "站起身，裙摆轻扬，望向林间深处"
    },
    {
      "id": "n_mxyihs9zatc",
      "type": "choice",
      "label": "新分支",
      "x": 3138,
      "y": 974,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyiizygggz"
      ],
      "prompt": "",
      "options": [
        {
          "text": "我想去看看。我想找到，让森林不再枯萎的办法。",
          "target": "n_mxyiizygggz"
        }
      ]
    },
    {
      "id": "n_mxyiizygggz",
      "type": "event",
      "label": "新事件",
      "x": 3510,
      "y": 1010,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyijc875fl"
      ],
      "text": "日光穿过你的发丝，林间所有微风都向你聚拢。"
    },
    {
      "id": "n_mxyijc875fl",
      "type": "dialogue",
      "label": "新对话",
      "x": 3836,
      "y": 1016,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyijlqnwd3"
      ],
      "speakerId": "char_yenan",
      "text": "你很勇敢呀，小小的守苗人。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "px",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxyijlqnwd3",
      "type": "dialogue",
      "label": "新对话",
      "x": 4152,
      "y": 1010,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyik0fbpr8"
      ],
      "speakerId": "char_yenan",
      "text": "森林深处藏着沉睡的古树、古老的梦种，那里藏着苗圃枯萎的真正原因。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxyik0fbpr8",
      "type": "dialogue",
      "label": "新对话",
      "x": 4456,
      "y": 1028,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyilydzyn1"
      ],
      "speakerId": "char_yenan",
      "text": "去吧，我跟着你。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxyilydzyn1",
      "type": "event",
      "label": "新事件",
      "x": 4742,
      "y": 1026,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyimukvim6"
      ],
      "text": "你主动踏出第一步，正式开启幻梦苗圃征程。"
    },
    {
      "id": "n_mxyimukvim6",
      "type": "event",
      "label": "新事件",
      "x": 5024,
      "y": 1028,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyjluz0pe5"
      ],
      "text": "森林深处的迷雾缓缓散开，为你开放前路。"
    },
    {
      "id": "n_mxyinrser98",
      "type": "choice",
      "label": "3",
      "x": 2784,
      "y": 1136,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyio2a76ao"
      ],
      "prompt": "",
      "options": [
        {
          "text": "如果这是森林的节奏……",
          "target": "n_mxyio2a76ao"
        }
      ]
    },
    {
      "id": "n_mxyio2a76ao",
      "type": "choice",
      "label": "新分支",
      "x": 3142,
      "y": 1144,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyioyw77pp"
      ],
      "prompt": "",
      "options": [
        {
          "text": "那我就安静陪着就好。不打扰，不催促。",
          "target": "n_mxyioyw77pp"
        }
      ]
    },
    {
      "id": "n_mxyioyw77pp",
      "type": "event",
      "label": "新事件",
      "x": 3514,
      "y": 1182,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyip37icyh"
      ],
      "text": "风停了一瞬，日光温柔落满大地。"
    },
    {
      "id": "n_mxyip37icyh",
      "type": "event",
      "label": "新事件",
      "x": 3834,
      "y": 1182,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyipnz3neb"
      ],
      "text": "花草没有恢复，也没有继续枯萎，停在了安静的沉睡状态。"
    },
    {
      "id": "n_mxyipnz3neb",
      "type": "dialogue",
      "label": "新对话",
      "x": 4152,
      "y": 1188,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyiq5hacil"
      ],
      "speakerId": "char_yenan",
      "text": "你选择尊重沉睡。也是一种温柔。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxyiq5hacil",
      "type": "dialogue",
      "label": "新对话",
      "x": 4460,
      "y": 1192,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyirskmuw7"
      ],
      "speakerId": "char_yenan",
      "text": "森林会继续封存自己的梦境……等待下一次醒来的契机。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxyirskmuw7",
      "type": "event",
      "label": "新事件",
      "x": 4752,
      "y": 1194,
      "backgroundId": "bg_senlin_1_night",
      "bgmId": "",
      "next": [
        "n_my02jm0n88d"
      ],
      "text": "你没有干预自然轮回，选择静默守护。苗圃进入「长期沉睡封存状态」"
    },
    {
      "id": "n_mxyjluz0pe5",
      "type": "event",
      "label": "新事件",
      "x": 5306,
      "y": 1016,
      "backgroundId": "bg_senlin_3_day",
      "bgmId": "",
      "next": [
        "n_mxyjolcrjqn"
      ],
      "text": "你选择勇敢前行、踏入森林深处。\n你不愿只看着森林慢慢枯萎，决定亲自寻找拯救苗圃的答案。\n叶喃全体伴你同行，日光温柔铺路，主线正式开启长线冒险。"
    },
    {
      "id": "n_mxyjolcrjqn",
      "type": "event",
      "label": "新事件",
      "x": 5584,
      "y": 1038,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyjp0czl7n"
      ],
      "text": "越往森林深处走，光线越温柔静谧。\n参天古树遮蔽天际，细碎阳光从亿万片叶隙洒落，落在厚厚的青苔地上。\n沿途的花草枯萎得更明显，浅浅发灰，风掠过枝叶的声音带着一丝低沉。"
    },
    {
      "id": "n_mxyjp0czl7n",
      "type": "event",
      "label": "新事件",
      "x": 5852,
      "y": 1036,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyjpewko0k"
      ],
      "text": "往前走不远，你看见一棵无比巨大的沉睡古树。\n它枝干粗壮、绵延整座林地，但大半树枝黯淡无光、不再生叶。\n古树安静地沉睡着，整片深林的荒息，都从它的根系缓缓散开。"
    },
    {
      "id": "n_mxyjpewko0k",
      "type": "event",
      "label": "新事件",
      "x": 6112,
      "y": 1040,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyjpx588ie"
      ],
      "text": "叶喃的声音变得小心翼翼、轻轻沉沉。"
    },
    {
      "id": "n_mxyjpx588ie",
      "type": "dialogue",
      "label": "新对话",
      "x": 6378,
      "y": 1046,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyjqrlxb7v"
      ],
      "speakerId": "char_yenan",
      "text": "林粟，你看前面那棵大树吗？它是整片幻梦苗圃的「记忆之树」。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxyjqrlxb7v",
      "type": "dialogue",
      "label": "新对话 · 副本",
      "x": 6652,
      "y": 1042,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzywlu17yn"
      ],
      "speakerId": "char_yenan",
      "text": "森林所有的温柔、所有孩子的美梦、所有曾经的故事，都储存在它身体里。\n",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxyjs5fuaj4",
      "type": "choice",
      "label": "新分支",
      "x": 7198,
      "y": 1044,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzyx1xs3xz"
      ],
      "prompt": "你轻轻抬头凝望巨树",
      "options": [
        {
          "text": "可是……它好像很累。",
          "target": "n_mxzyx1xs3xz"
        }
      ]
    },
    {
      "id": "n_mxyju05nmbf",
      "type": "dialogue",
      "label": "新对话 · 副本",
      "x": 7742,
      "y": 1036,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzn8v68vnu"
      ],
      "speakerId": "char_yenan",
      "text": "树不醒来，苗圃就无法新生。荒息就会一点点吞掉草地、花朵、萤火和梦境。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxyjuqy3ipn",
      "type": "event",
      "label": "新事件",
      "x": 7776,
      "y": 4,
      "backgroundId": "",
      "bgmId": "",
      "next": [],
      "text": ""
    },
    {
      "id": "n_mxyjvetwb40",
      "type": "event",
      "label": "新事件",
      "x": 4,
      "y": 4,
      "backgroundId": "",
      "bgmId": "",
      "next": [],
      "text": ""
    },
    {
      "id": "n_mxypueqwg5k",
      "type": "event",
      "label": "新事件",
      "x": 8646,
      "y": 240,
      "backgroundId": "",
      "bgmId": "",
      "next": [],
      "text": ""
    },
    {
      "id": "n_mxypug0g53q",
      "type": "event",
      "label": "新事件",
      "x": 7504,
      "y": 4,
      "backgroundId": "",
      "bgmId": "",
      "next": [],
      "text": ""
    },
    {
      "id": "n_mxyssuu9ck2",
      "type": "scene",
      "label": "新舞台",
      "x": 4,
      "y": 406,
      "backgroundId": "bg_senlin_1_daylight",
      "bgmId": "",
      "next": [
        "n_mxy9fpaeqmz"
      ]
    },
    {
      "id": "n_mxzn8v68vnu",
      "type": "event",
      "label": "新事件",
      "x": 8024,
      "y": 1038,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzn9movy7f"
      ],
      "text": "你慢慢走近古树。\n树干上有一处浅浅的微光裂痕，里面藏着一点点跳动的温柔光点——那是仅剩的梦种余温。"
    },
    {
      "id": "n_mxzn9movy7f",
      "type": "choice",
      "label": "新分支",
      "x": 8296,
      "y": 1028,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzna59kp1h"
      ],
      "prompt": "",
      "options": [
        {
          "text": "那我……可以叫醒它吗？",
          "target": "n_mxzna59kp1h"
        }
      ]
    },
    {
      "id": "n_mxzna59kp1h",
      "type": "dialogue",
      "label": "新对话",
      "x": 8582,
      "y": 1030,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxznat0njxj"
      ],
      "speakerId": "char_yenan",
      "text": "可以的。但是有两种方式哦。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxznat0njxj",
      "type": "dialogue",
      "label": "新对话",
      "x": 8862,
      "y": 1030,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxznb2hyxkz"
      ],
      "speakerId": "char_yenan",
      "text": "一种是温柔慢慢唤醒，很安全、很慢。\n一种是倾尽自身微光唤醒，很快、但你会很累。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxznb2hyxkz",
      "type": "choice",
      "label": "",
      "x": 9132,
      "y": 1022,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxznd3anwy3",
        "n_mxznfizq6fb"
      ],
      "prompt": "林粟，你要怎么选择？",
      "options": [
        {
          "text": "轻柔唤梦｜慢慢治愈",
          "target": "n_mxznd3anwy3"
        },
        {
          "text": "倾尽微光｜即刻破眠",
          "target": "n_mxznfizq6fb"
        }
      ]
    },
    {
      "id": "n_mxznd3anwy3",
      "type": "choice",
      "label": "2-1",
      "x": 9418,
      "y": 940,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzndmyfphc"
      ],
      "prompt": "",
      "options": [
        {
          "text": "我不急。 我慢慢陪你醒来就好。",
          "target": "n_mxzndmyfphc"
        }
      ]
    },
    {
      "id": "n_mxzndmyfphc",
      "type": "event",
      "label": "新事件",
      "x": 9690,
      "y": 954,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzne9vji7l"
      ],
      "text": "你将掌心轻轻贴在古树粗糙的树皮上。\n一点点、一点点释放自己的微光。\n微光顺着树皮纹路缓缓流淌，不急促、不猛烈，温柔地浸润整棵古树。"
    },
    {
      "id": "n_mxzne9vji7l",
      "type": "dialogue",
      "label": "新对话",
      "x": 9958,
      "y": 946,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxznequfrq8"
      ],
      "speakerId": "char_yenan",
      "text": "好温柔的方式……你没有逼迫沉睡的古树立刻清醒。你选择尊重它的疲惫，耐心陪它复苏。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "px",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxznequfrq8",
      "type": "event",
      "label": "新事件",
      "x": 10218,
      "y": 960,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxznevba7qg"
      ],
      "text": "树干上的灰色慢慢褪去，零星的新绿小芽，从枯枝缝隙里悄悄钻了出来。\n荒息停止蔓延，整片深林变得安稳平静。"
    },
    {
      "id": "n_mxznevba7qg",
      "type": "event",
      "label": "新事件",
      "x": 10464,
      "y": 946,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzxo72cljn"
      ],
      "text": "古树开始缓慢复苏，森林荒芜彻底停止恶化。"
    },
    {
      "id": "n_mxznfizq6fb",
      "type": "choice",
      "label": "2-2",
      "x": 9424,
      "y": 1112,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxznfyg6r71"
      ],
      "prompt": "",
      "options": [
        {
          "text": "森林等不及了。 我想让它现在、立刻醒过来。",
          "target": "n_mxznfyg6r71"
        }
      ]
    },
    {
      "id": "n_mxznfyg6r71",
      "type": "event",
      "label": "新事件",
      "x": 9686,
      "y": 1122,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzng2pbwhv"
      ],
      "text": "\n你闭上眼，将自己身上所有温柔微光全部释放。\n周身光晕骤然散开，穿透古树沉睡的外壳。"
    },
    {
      "id": "n_mxzng2pbwhv",
      "type": "event",
      "label": "新事件",
      "x": 9962,
      "y": 1118,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzngh335zl"
      ],
      "text": "你的发丝、裙摆的光芒慢慢变淡，小小的身体微微发颤，却依旧稳稳站在原地。"
    },
    {
      "id": "n_mxzngh335zl",
      "type": "dialogue",
      "label": "新对话",
      "x": 10214,
      "y": 1096,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzngsookbe"
      ],
      "speakerId": "char_yenan",
      "text": "林粟……你把自己的梦之力分给大树了！你好勇敢、好温柔……",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzngsookbe",
      "type": "event",
      "label": "新事件",
      "x": 10472,
      "y": 1120,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxznh77clma"
      ],
      "text": "巨大的光波从古树中心炸开。\n整片深林的灰色荒芜瞬间褪去。\n万千枝叶摇晃、舒展、重新焕发生机。\n沉睡百年的记忆古树，彻底苏醒。"
    },
    {
      "id": "n_mxznh77clma",
      "type": "event",
      "label": "新事件",
      "x": 10730,
      "y": 1112,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzxhhdrf96"
      ],
      "text": "但你的光芒黯淡了许多，小脸微微发白，看起来有些疲惫。"
    },
    {
      "id": "n_mxzxhhdrf96",
      "type": "event",
      "label": "新事件 · 副本",
      "x": 10996,
      "y": 1108,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzxi34efrj"
      ],
      "text": "日光穿过层层树冠，碎成晃动的光斑。\n风轻轻拨弄林下蕨类，空气中飘着湿润苔藓与野果的淡香。\n你跟在叶楠身边，顺着若有若无、断断续续的歌声往前走。"
    },
    {
      "id": "n_mxzxi34efrj",
      "type": "dialogue",
      "label": "新对话",
      "x": 11262,
      "y": 1106,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzxju1yh87"
      ],
      "speakerId": "char_yenan",
      "text": "歌声弱下去了……刚刚还很近。你看前面，那片树丛，草木都在轻轻发抖。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzxjh39eop",
      "type": "dialogue",
      "label": "2-1",
      "x": 11740,
      "y": 940,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzxpw998y3"
      ],
      "speakerId": "char_yenan",
      "text": "这些念想很胆小。它们不敢走远，也不愿意强行回到草木里。如果勉强收拢，光芒会直接熄灭。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzxjivps4h",
      "type": "dialogue",
      "label": "新对话 · 副本 · 副本",
      "x": 10988,
      "y": 940,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzxov19lgp"
      ],
      "speakerId": "char_yenan",
      "text": "你看这些光。它们是苗圃散出来的念想，愿意停在这里，是想托付一件事。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzxjk1wswd",
      "type": "dialogue",
      "label": "新对话 · 副本 · 副本 · 副本",
      "x": 12016,
      "y": 1102,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzxm244qkv"
      ],
      "speakerId": "char_yenan",
      "text": "不是害怕。是它的记忆，正在一点点散掉。这片林子的歌谣，依附在草木的记忆里。记忆消散，歌声就会消失。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzxju1yh87",
      "type": "choice",
      "label": "新分支",
      "x": 11508,
      "y": 1106,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzxky7pqa8"
      ],
      "prompt": "",
      "options": [
        {
          "text": "是守护苗圃的生灵在害怕吗？",
          "target": "n_mxzxky7pqa8"
        }
      ]
    },
    {
      "id": "n_mxzxky7pqa8",
      "type": "event",
      "label": "新事件",
      "x": 11750,
      "y": 1110,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzxjk1wswd"
      ],
      "text": "叶楠弯腰，指尖轻轻碰了碰一片蜷缩的叶子。"
    },
    {
      "id": "n_mxzxm244qkv",
      "type": "choice",
      "label": "2-2",
      "x": 9410,
      "y": 1920,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my016a7vwit",
        "n_my01dafmccl"
      ],
      "prompt": "那我们要怎么做才能留住它？\n叶楠抬起头，望向密林深处",
      "options": [
        {
          "text": "轻声安抚，试着慢慢接住正在飘散的记忆碎片，温柔地把它们归还给草木",
          "target": "n_my016a7vwit"
        },
        {
          "text": "主动往前走，去找歌声原本的源头，去寻掌管这段记忆的林间幼灵",
          "target": "n_my01dafmccl"
        }
      ]
    },
    {
      "id": "n_mxzxo72cljn",
      "type": "event",
      "label": "新事件",
      "x": 10724,
      "y": 954,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzxjivps4h"
      ],
      "text": "暖融融的阳光穿过枝叶，在地面铺出一块一块晃动的光斑。叶楠停下脚步，低头望着脚边一丛安静垂着花瓣的蓝花，花瓣上浮动着淡淡的微光。"
    },
    {
      "id": "n_mxzxov19lgp",
      "type": "choice",
      "label": "新分支",
      "x": 11236,
      "y": 946,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzxpakssqk"
      ],
      "prompt": "",
      "options": [
        {
          "text": "托付？它们想让我们做什么？",
          "target": "n_mxzxpakssqk"
        }
      ]
    },
    {
      "id": "n_mxzxpakssqk",
      "type": "event",
      "label": "新事件",
      "x": 11486,
      "y": 944,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzxjh39eop"
      ],
      "text": "叶楠伸出手，一片细碎光斑轻轻落在她掌心，又很快微微晃动，像是在躲闪。"
    },
    {
      "id": "n_mxzxpw998y3",
      "type": "choice",
      "label": "2-1",
      "x": 9422,
      "y": 1318,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzxzmxpluj",
        "n_mxzzv1a72mr"
      ],
      "prompt": "",
      "options": [
        {
          "text": "静静陪着光斑，不主动触碰，慢慢和它们熟悉，等待它们自愿回到苗圃",
          "target": "n_mxzxzmxpluj"
        },
        {
          "text": "寻找可以承载微光的空花，把光斑暂时安置进去，先护住这一份念想",
          "target": "n_mxzzv1a72mr"
        }
      ]
    },
    {
      "id": "n_mxzxzmxpluj",
      "type": "event",
      "label": "新事件",
      "x": 9690,
      "y": 1272,
      "backgroundId": "bg_senlin_3_dask",
      "bgmId": "",
      "next": [
        "n_mxzy26isuk4"
      ],
      "text": "日光缓缓移动，光斑在泥土上慢慢流淌。\n你和叶楠都没有伸手去碰，只是安静站在花丛边。\n风很慢，花瓣随着风轻轻起伏。"
    },
    {
      "id": "n_mxzy26isuk4",
      "type": "event",
      "label": "新事件",
      "x": 9962,
      "y": 1266,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzy36nfg0a"
      ],
      "text": "叶楠声音放得很轻，目光落在那些闪烁的光斑上。"
    },
    {
      "id": "n_mxzy36nfg0a",
      "type": "dialogue",
      "label": "新对话 · 副本",
      "x": 10210,
      "y": 1260,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzz309mxlf"
      ],
      "speakerId": "char_yenan",
      "text": "你愿意陪着它们，而不是急着出手，它们能感觉到。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.16,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzy9nayugn",
      "type": "dialogue",
      "label": "新对话 · 副本",
      "x": 748,
      "y": 620,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyi1oy16m7"
      ],
      "speakerId": "char_yenan",
      "text": "这片苗圃，已经安静好久好久了。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzyaihe9y4",
      "type": "dialogue",
      "label": "新对话",
      "x": 1046,
      "y": 612,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzyo1w12yr"
      ],
      "speakerId": "char_yenan",
      "text": "因为人们慢慢不再记得森林的故事了。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzyo1w12yr",
      "type": "dialogue",
      "label": "新对话",
      "x": 1186,
      "y": 760,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzyou151a6"
      ],
      "speakerId": "char_yenan",
      "text": "因为人们慢慢不再记没有人来看花、听风、陪小草长大。得森林的故事了。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzyou151a6",
      "type": "dialogue",
      "label": "新对话 · 副本",
      "x": 1250,
      "y": 430,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyi4bvvvaf"
      ],
      "speakerId": "char_yenan",
      "text": "被忘记的温柔，会一点点、慢慢变枯萎。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzyp1tdtcv",
      "type": "dialogue",
      "label": "新对话 · 副本 · 副本",
      "x": 1784,
      "y": 598,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzyp35d9hc"
      ],
      "speakerId": "char_yenan",
      "text": "如果一直没人守护，梦境苗圃就会慢慢沉睡。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzyp35d9hc",
      "type": "dialogue",
      "label": "新对话 · 副本 · 副本 · 副本",
      "x": 1932,
      "y": 752,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzyp48wvqh"
      ],
      "speakerId": "char_yenan",
      "text": "不过你醒过来了。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzyp48wvqh",
      "type": "dialogue",
      "label": "新对话 · 副本 · 副本 · 副本 · 副本",
      "x": 1986,
      "y": 438,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyi8sd33k0"
      ],
      "speakerId": "char_yenan",
      "text": "林粟，你是唯一可以选择「怎么守护森林」的人。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzywlu17yn",
      "type": "dialogue",
      "label": "新对话 · 副本 · 副本",
      "x": 6908,
      "y": 1044,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyjs5fuaj4"
      ],
      "speakerId": "char_yenan",
      "text": "林粟，你看前面那棵大树吗？它是整片幻梦苗圃的「记忆之树」。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzyx1xs3xz",
      "type": "dialogue",
      "label": "新对话",
      "x": 7468,
      "y": 1040,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxyju05nmbf"
      ],
      "speakerId": "char_yenan",
      "text": "它睡了太久啦。人们不再回忆森林，它就没有力量醒来。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzz2ahtx6o",
      "type": "dialogue",
      "label": "新对话 · 副本 · 副本",
      "x": 10992,
      "y": 1258,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzz5juvt2t"
      ],
      "speakerId": "char_yenan",
      "text": "光和林间的生灵一样，要有自己愿意回去的心意。催促，是没有用的。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.16,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzz309mxlf",
      "type": "choice",
      "label": "新分支",
      "x": 10466,
      "y": 1270,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzz3pwga6a"
      ],
      "prompt": "",
      "options": [
        {
          "text": "强行收拢光芒，反而会毁掉这份念想，对吗？",
          "target": "n_mxzz3pwga6a"
        }
      ]
    },
    {
      "id": "n_mxzz3pwga6a",
      "type": "event",
      "label": "新事件",
      "x": 10726,
      "y": 1274,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzz2ahtx6o"
      ],
      "text": "叶楠轻轻点头，蹲下身，和花簇保持着一点距离"
    },
    {
      "id": "n_mxzz50e76ey",
      "type": "dialogue",
      "label": "2-1-1",
      "x": 11526,
      "y": 1276,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzz6onmqon"
      ],
      "speakerId": "char_yenan",
      "text": "你看，它们不再害怕了。但还有一部分光，依旧迟疑。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzz5juvt2t",
      "type": "event",
      "label": "新事件",
      "x": 11268,
      "y": 1282,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzz50e76ey"
      ],
      "text": "一小片光斑试探着飘起来，绕着你的肩头转了一圈，又落回蓝花的花心。\n其余的光斑，也一点点不再躲闪。"
    },
    {
      "id": "n_mxzz6onmqon",
      "type": "choice",
      "label": "2-1-1",
      "x": 9702,
      "y": 2198,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzzic1j5rm",
        "n_mxzzjx5z9wk"
      ],
      "prompt": "",
      "options": [
        {
          "text": "轻声和光斑说话，告诉它们苗圃一直等着它们",
          "target": "n_mxzzic1j5rm"
        },
        {
          "text": "安静地站着，不说话，只是陪着它们",
          "target": "n_mxzzjx5z9wk"
        }
      ]
    },
    {
      "id": "n_mxzzic1j5rm",
      "type": "choice",
      "label": "新分支",
      "x": 9960,
      "y": 2234,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzzis7zq2z"
      ],
      "prompt": "",
      "options": [
        {
          "text": "苗圃没有忘记你们，那里一直留着属于你们的位置，不用紧张。",
          "target": "n_mxzzis7zq2z"
        }
      ]
    },
    {
      "id": "n_mxzzis7zq2z",
      "type": "event",
      "label": "新事件",
      "x": 10214,
      "y": 2256,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzzjawn36f"
      ],
      "text": "光斑一阵轻轻颤动，好几道微光慢慢靠近蓝花，悬在花瓣上方。"
    },
    {
      "id": "n_mxzzjawn36f",
      "type": "dialogue",
      "label": "新对话 · 副本 · 副本",
      "x": 10456,
      "y": 2276,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzzkpla131"
      ],
      "speakerId": "char_yenan",
      "text": "它们听见了。话语给了它们底气，只是还差最后一点勇气。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzzjx5z9wk",
      "type": "event",
      "label": "新事件",
      "x": 10046,
      "y": 2426,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzzk9zq954"
      ],
      "text": "你不再出声，只是静静伫立，目光温和地落在光斑之上。\n风掠过花丛，光斑慢慢放缓了慌乱的晃动，不再四处飘逃。"
    },
    {
      "id": "n_mxzzk9zq954",
      "type": "dialogue",
      "label": "新对话",
      "x": 10372,
      "y": 2454,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzzkpla131"
      ],
      "speakerId": "char_yenan",
      "text": "沉默的陪伴也是一种回应。它们感受到这里没有逼迫，慢慢安心下来。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.16,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzzkpla131",
      "type": "event",
      "label": "2-1-1-1.2",
      "x": 10726,
      "y": 2372,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzzlkd2qdo"
      ],
      "text": "它们已经做好准备了。只是单凭自己，没有办法稳稳回到苗圃。我们要护送这一束束念想回去。"
    },
    {
      "id": "n_mxzzlkd2qdo",
      "type": "dialogue",
      "label": "2-1-1-1.2",
      "x": 11034,
      "y": 2354,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my00qel1nps"
      ],
      "speakerId": "char_yenan",
      "text": "它们听见了。话语给了它们底气，只是还差最后一点勇气。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzzv1a72mr",
      "type": "event",
      "label": "新事件",
      "x": 9700,
      "y": 1450,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzzviyeror"
      ],
      "text": "阳光斜斜穿过树冠，蓝花簇在身侧轻轻摇曳。\n你和叶楠决定不去静等光斑自愿归位，转而寻找能盛放微光的空花。"
    },
    {
      "id": "n_mxzzviyeror",
      "type": "event",
      "label": "新事件",
      "x": 9960,
      "y": 1436,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzzw75pn1w"
      ],
      "text": "叶楠缓步向前，目光扫过林下的花草"
    },
    {
      "id": "n_mxzzw75pn1w",
      "type": "dialogue",
      "label": "新对话 · 副本 · 副本",
      "x": 10210,
      "y": 1426,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzzwnjbar1"
      ],
      "speakerId": "char_yenan",
      "text": "直接催促光斑回归太冒险。\n空花的花心是空的，没有自己的记忆，刚好可以暂时收容这些飘摇的念想，不会伤到它们。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.16,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzzwnjbar1",
      "type": "choice",
      "label": "新分支",
      "x": 10466,
      "y": 1434,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzzwzvy1cm"
      ],
      "prompt": "",
      "options": [
        {
          "text": " 空花好找吗？",
          "target": "n_mxzzwzvy1cm"
        }
      ]
    },
    {
      "id": "n_mxzzwzvy1cm",
      "type": "event",
      "label": "新事件",
      "x": 10722,
      "y": 1426,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzzx8dq0sv"
      ],
      "text": "叶楠停下，指向稍远一点、花瓣泛着半透明白色的花株"
    },
    {
      "id": "n_mxzzx8dq0sv",
      "type": "dialogue",
      "label": "新对话 · 副本 · 副本 · 副本",
      "x": 10988,
      "y": 1428,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_mxzzxo91y5e"
      ],
      "speakerId": "char_yenan",
      "text": "它们藏在树荫交界的地方。只是空花很脆弱，触碰的时候不能用力。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.16,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_mxzzxo91y5e",
      "type": "choice",
      "label": "2-1-2",
      "x": 9710,
      "y": 1614,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my000usduf9",
        "n_my003pdqwb5"
      ],
      "prompt": "",
      "options": [
        {
          "text": "由叶楠小心摘取空花，你来引导光斑飘进去",
          "target": "n_my000usduf9"
        },
        {
          "text": "你小心托住空花，叶楠用林间柔风接引光斑",
          "target": "n_my003pdqwb5"
        }
      ]
    },
    {
      "id": "n_my000usduf9",
      "type": "event",
      "label": "新事件",
      "x": 9964,
      "y": 1582,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my001d2lr1y"
      ],
      "text": "叶楠慢慢伸出指尖，轻轻托住空花的花萼，把它平稳捧起。"
    },
    {
      "id": "n_my001d2lr1y",
      "type": "dialogue",
      "label": "新对话",
      "x": 10220,
      "y": 1586,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my0022bpdou"
      ],
      "speakerId": "char_yenan",
      "text": "我稳住花，你试着轻声呼唤光斑，让它们自愿落进花心。不要用力量去拉扯。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.16,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my0022bpdou",
      "type": "event",
      "label": "2-1-2-1",
      "x": 10482,
      "y": 1608,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my005bh96gk"
      ],
      "text": "你对着浮动的微光缓缓示意，光斑迟疑片刻，一点点朝着纯白空花飘来。"
    },
    {
      "id": "n_my003pdqwb5",
      "type": "event",
      "label": "新事件",
      "x": 9970,
      "y": 1734,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my004h71tox"
      ],
      "text": "你小心托住空花，叶楠用林间柔风接引光斑\n你放轻呼吸，小心翼翼捧住空花，花瓣在掌心微微轻颤。\n叶楠抬手，柔和的林间微风缓缓散开，轻轻裹住四散的光斑，慢慢引向花心。"
    },
    {
      "id": "n_my004h71tox",
      "type": "dialogue",
      "label": "新对话 · 副本",
      "x": 10226,
      "y": 1744,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my005bh96gk"
      ],
      "speakerId": "char_yenan",
      "text": "风很温柔，不会惊扰它们，只是给它们一条落脚的路。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.16,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my005bh96gk",
      "type": "event",
      "label": "2-1-2-1.2",
      "x": 10746,
      "y": 1664,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my0070bgfvn"
      ],
      "text": "一束束微光落进空花之中，白色花瓣泛起淡淡的柔光。\n光斑不再四处飘散，安稳地停在花心里。\n叶楠低头看着发光的空花"
    },
    {
      "id": "n_my0070bgfvn",
      "type": "dialogue",
      "label": "2-1-2-1.2",
      "x": 11004,
      "y": 1650,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my010v76t0n"
      ],
      "speakerId": "char_yenan",
      "text": "暂时安置好了。但空花只能承载微光一段时间，不是长久的归宿。\n我们需要带着这捧光，去往苗圃。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.16,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my00qel1nps",
      "type": "event",
      "label": "2-1-1-1.2",
      "x": 11302,
      "y": 2356,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my00rrj7mxz"
      ],
      "text": "几道迟疑的光斑互相靠拢，微光交织在一起。它们望向密林深处苗圃的方向。\n叶楠站起身："
    },
    {
      "id": "n_my00rrj7mxz",
      "type": "dialogue",
      "label": "2-1-1-1.2",
      "x": 11566,
      "y": 2350,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my00s8sdbxm"
      ],
      "speakerId": "char_yenan",
      "text": "它们已经做好准备了。\n只是单凭自己，没有办法稳稳回到苗圃。\n我们要护送这一束束念想回去。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my00s8sdbxm",
      "type": "event",
      "label": "新事件",
      "x": 11826,
      "y": 2372,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my00sptva7j"
      ],
      "text": "光斑围绕在你的身侧，像一群怯生生的小萤火。它们没有实体，一阵稍强的风就有可能吹散。\n叶楠走在前面，抬手轻轻拨开挡路的枝桠："
    },
    {
      "id": "n_my00sptva7j",
      "type": "dialogue",
      "label": "2-1-1-1.2 · 副本 · 副本",
      "x": 12090,
      "y": 2366,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my00t76tm10"
      ],
      "speakerId": "char_yenan",
      "text": "我们走慢一点。不要走太快，光会跟不上。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my00t76tm10",
      "type": "choice",
      "label": "新分支",
      "x": 12352,
      "y": 2370,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my00tiqq13x"
      ],
      "prompt": "",
      "options": [
        {
          "text": "它们会在路上害怕吗？",
          "target": "n_my00tiqq13x"
        }
      ]
    },
    {
      "id": "n_my00tiqq13x",
      "type": "event",
      "label": "新事件",
      "x": 12604,
      "y": 2390,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my00u1kzhxo"
      ],
      "text": "叶楠侧头看向身侧浮动的微光："
    },
    {
      "id": "n_my00u1kzhxo",
      "type": "dialogue",
      "label": "2-1-1-1.2",
      "x": 12848,
      "y": 2368,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my00v6crda2"
      ],
      "speakerId": "char_yenan",
      "text": "会。但它们知道，前面就是苗圃。\n只要我们不丢下它们，它们就愿意继续往前走。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my00v6crda2",
      "type": "event",
      "label": "2-1-1-1.2",
      "x": 13104,
      "y": 2366,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01k7m1qmn"
      ],
      "text": "微光轻轻蹭了蹭你的衣袖，像一句无声的道谢。"
    },
    {
      "id": "n_my010v76t0n",
      "type": "event",
      "label": "新事件",
      "x": 11254,
      "y": 1654,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my011yzmvn3"
      ],
      "text": "一束束微光落进空花之中，白色花瓣泛起淡淡的柔光。\n光斑不再四处飘散，安稳地停在花心里。\n叶楠低头看着发光的空花："
    },
    {
      "id": "n_my011yzmvn3",
      "type": "dialogue",
      "label": "2-1-2-1.2",
      "x": 11524,
      "y": 1654,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my012lrv755"
      ],
      "speakerId": "char_yenan",
      "text": "暂时安置好了。\n但空花只能承载微光一段时间，不是长久的归宿。\n我们需要带着这捧光，去往苗圃。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my012lrv755",
      "type": "event",
      "label": "2-1-2-1.2",
      "x": 11778,
      "y": 1666,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my0138a9wd7"
      ],
      "text": "你小心托着盛放微光的空花，不敢大幅度抬手。花瓣微微震颤，里面的光跟着轻轻起伏。\n叶楠走在一旁，帮你挡住头顶落下来的枯枝："
    },
    {
      "id": "n_my0138a9wd7",
      "type": "dialogue",
      "label": "2-1-2-1.2 · 副本",
      "x": 12066,
      "y": 1648,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my013mm1w88"
      ],
      "speakerId": "char_yenan",
      "text": "空花很脆弱，不要靠近湍急的风，一旦花碎了，里面的念想就会消散在林子里，再也找不回来。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my013mm1w88",
      "type": "choice",
      "label": "新分支",
      "x": 12358,
      "y": 1652,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01447kfj6"
      ],
      "prompt": "",
      "options": [
        {
          "text": "如果在路上，光芒开始变淡怎么办？",
          "target": "n_my01447kfj6"
        }
      ]
    },
    {
      "id": "n_my01447kfj6",
      "type": "dialogue",
      "label": "2-1-2-1.2 · 副本 · 副本",
      "x": 12702,
      "y": 1650,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my014i3ule5"
      ],
      "speakerId": "char_yenan",
      "text": "那我们就要更快，同时更稳。苗圃的土壤，才是它们真正能安心栖息的地方。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my014i3ule5",
      "type": "event",
      "label": "2-1-2-1.2",
      "x": 13064,
      "y": 1650,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01k7m1qmn"
      ],
      "text": "空花里的微光轻轻闪烁了一下，像是听懂了对话。"
    },
    {
      "id": "n_my016a7vwit",
      "type": "event",
      "label": "2-2-1",
      "x": 9698,
      "y": 1868,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my0173yznjr"
      ],
      "text": "空气里漂浮着半透明、像薄纱一样的记忆碎片，一碰就会微微扭曲。\n叶楠提醒你："
    },
    {
      "id": "n_my0173yznjr",
      "type": "dialogue",
      "label": "2-2-1",
      "x": 9980,
      "y": 1866,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my017pare8b"
      ],
      "speakerId": "char_yenan",
      "text": "不要用力去抓。\n碎片很薄，力气稍微大一点，它就会直接碎掉，再也拼不回来。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.16,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my017pare8b",
      "type": "event",
      "label": "2-2-1",
      "x": 10468,
      "y": 1884,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my0185pub8m"
      ],
      "text": "你伸出手，让碎片轻轻落在掌心。碎片带着草木褪色之后微凉的气息，里面是断断续续的歌谣片段。"
    },
    {
      "id": "n_my0185pub8m",
      "type": "event",
      "label": "2-2-1",
      "x": 10862,
      "y": 1860,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my018y3uaet"
      ],
      "text": "你慢慢弯腰，把碎片送到蜷缩发抖的枝叶旁边。\n碎片一点点贴回枝叶，灰扑扑的叶片慢慢重新染上鲜嫩的绿色。"
    },
    {
      "id": "n_my018y3uaet",
      "type": "choice",
      "label": "新分支",
      "x": 11298,
      "y": 1876,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my019fbmrc0"
      ],
      "prompt": "",
      "options": [
        {
          "text": "这样一片一片修补，要花很久。",
          "target": "n_my019fbmrc0"
        }
      ]
    },
    {
      "id": "n_my019fbmrc0",
      "type": "event",
      "label": "新事件",
      "x": 11858,
      "y": 1864,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01acy975a"
      ],
      "text": "叶楠望着四周依旧不断飘出的碎片，语气安静："
    },
    {
      "id": "n_my01acy975a",
      "type": "dialogue",
      "label": "2-2-1 · 副本",
      "x": 12434,
      "y": 1852,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01b7bt8hq"
      ],
      "speakerId": "char_yenan",
      "text": "是很慢。但这是最温和的方式，不会伤到草木本身。\n我们陪着它们，一点点把丢失的记忆送回去。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.16,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my01b7bt8hq",
      "type": "event",
      "label": "2-2-1",
      "x": 13072,
      "y": 1868,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01k7m1qmn"
      ],
      "text": "一片片碎片缓缓归位，褪色的树丛一点点恢复生机，断断续续的歌声变得清晰了一些。"
    },
    {
      "id": "n_my01dafmccl",
      "type": "event",
      "label": "2-2-2",
      "x": 9694,
      "y": 2026,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01edwj1qm"
      ],
      "text": "你们继续往密林深处走，歌声越来越近，却带着怯生生的颤抖。\n前方树影缠绕的空隙里，有一小团蜷缩、几乎快要透明的微光，躲在树根之后。\n叶楠放轻脚步，生怕惊扰对方："
    },
    {
      "id": "n_my01edwj1qm",
      "type": "dialogue",
      "label": "2-2-2",
      "x": 9964,
      "y": 2032,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01ev6yhtb"
      ],
      "speakerId": "char_yenan",
      "text": "那就是掌管这段歌谣的幼灵。\n它害怕自己的记忆消失，所以把自己藏了起来。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.16,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my01ev6yhtb",
      "type": "choice",
      "label": "新分支",
      "x": 10220,
      "y": 2034,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01fhv580v"
      ],
      "prompt": "",
      "options": [
        {
          "text": "我们要怎么让它愿意出来？",
          "target": "n_my01fhv580v"
        }
      ]
    },
    {
      "id": "n_my01fhv580v",
      "type": "dialogue",
      "label": "2-2-2 · 副本",
      "x": 10468,
      "y": 2038,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01g1vlxo0"
      ],
      "speakerId": "char_yenan",
      "text": "不要逼它。让它知道，我们不是来夺走它的歌谣，是来帮它守住。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.16,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my01g1vlxo0",
      "type": "event",
      "label": "新事件",
      "x": 10918,
      "y": 2070,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01gq4xagz"
      ],
      "text": "你放缓声音，对着树根后的微光轻声诉说。\n微光犹豫许久，慢慢从树根后飘出来，小小的一团，微微发颤。\n幼灵的声音细碎，像风穿过细草："
    },
    {
      "id": "n_my01gq4xagz",
      "type": "event",
      "label": "新事件",
      "x": 11420,
      "y": 2100,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01h02yxth"
      ],
      "text": "“我……我记不全歌谣了。”"
    },
    {
      "id": "n_my01h02yxth",
      "type": "event",
      "label": "新事件",
      "x": 11944,
      "y": 2102,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01hf4oqqp"
      ],
      "text": "叶楠轻轻笑了："
    },
    {
      "id": "n_my01hf4oqqp",
      "type": "dialogue",
      "label": "2-2-2",
      "x": 12472,
      "y": 2090,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01iqa0i87"
      ],
      "speakerId": "char_yenan",
      "text": "我们陪你一起记。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.16,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my01iqa0i87",
      "type": "event",
      "label": "2-2-2",
      "x": 13088,
      "y": 2094,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my01k7m1qmn"
      ],
      "text": "幼灵慢慢靠近你们，歌谣的本源在它身上缓缓舒展。"
    },
    {
      "id": "n_my01k7m1qmn",
      "type": "event",
      "label": "M",
      "x": 13384,
      "y": 1974,
      "backgroundId": "bg_senlin_4_day",
      "bgmId": "",
      "next": [
        "n_my022l4ob2g"
      ],
      "text": "叶楠停下脚步，望向苗圃的边界，声音放得轻而郑重："
    },
    {
      "id": "n_my022l4ob2g",
      "type": "dialogue",
      "label": "叶喃M",
      "x": 13454,
      "y": 1644,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my023mgn74t"
      ],
      "speakerId": "char_yenan",
      "text": "念想都送到这里了。歌谣暂时拼合起来，可总觉得……少了一段根基。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my023mgn74t",
      "type": "choice",
      "label": "新分支",
      "x": 13614,
      "y": 1822,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my02421imbv"
      ],
      "prompt": "",
      "options": [
        {
          "text": "根基？",
          "target": "n_my02421imbv"
        }
      ]
    },
    {
      "id": "n_my02421imbv",
      "type": "event",
      "label": "新事件",
      "x": 13720,
      "y": 1994,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my024kmuu0k"
      ],
      "text": "苗圃深处的柔光缓缓向两侧分开。\n浅蓝色长发的少女慢慢走出来，裙角沾着几缕淡淡的青苔，怀里抱着粉色小熊玩偶。\n她眼瞳是温软的粉，目光沉静，像扎根许久的土地。"
    },
    {
      "id": "n_my024kmuu0k",
      "type": "dialogue",
      "label": "苔守M",
      "x": 13818,
      "y": 2140,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my02lokybxw"
      ],
      "speakerId": "char_taishou2",
      "text": "我是这片苗圃的守根者，苔守。\n我沉睡了很久，是你们带回的歌谣，将我唤醒。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": -20,
        "xUnit": "%",
        "y": 10,
        "yUnit": "%",
        "scale": 1.09,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my02jm0n88d",
      "type": "ending",
      "label": "新结局",
      "x": 5030,
      "y": 1200,
      "backgroundId": "",
      "bgmId": "",
      "next": [],
      "endingTitle": "我不是让你选第二个吗",
      "text": "666你还不听话"
    },
    {
      "id": "n_my02lokybxw",
      "type": "event",
      "label": "新事件",
      "x": 13934,
      "y": 2314,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my02m6etx7k"
      ],
      "text": "叶楠微微颔首："
    },
    {
      "id": "n_my02m6etx7k",
      "type": "dialogue",
      "label": "叶喃M · 副本",
      "x": 13784,
      "y": 1636,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my02mua851m"
      ],
      "speakerId": "char_yenan",
      "text": "苔守。我们只是送回了散落的念想，为什么歌谣依旧残缺？",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": 5,
        "xUnit": "%",
        "y": 25,
        "yUnit": "%",
        "scale": 1.18,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my02mua851m",
      "type": "event",
      "label": "新事件",
      "x": 13924,
      "y": 1810,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my02o7us53u"
      ],
      "text": "苔守轻轻抬手，地面浮起几缕灰暗、无法融入苗圃的雾丝。"
    },
    {
      "id": "n_my02o7us53u",
      "type": "dialogue",
      "label": "苔守M · 副本",
      "x": 14024,
      "y": 1958,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my02qij1e6g"
      ],
      "speakerId": "char_taishou2",
      "text": "这些是“遗忘的根”。\n歌谣分两种，一种是飘在林间、可以被捡拾的念想；\n另一种，是扎根在泥土深处、承载整片森林最初约定的记忆。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": -20,
        "xUnit": "%",
        "y": 10,
        "yUnit": "%",
        "scale": 1.09,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my02qij1e6g",
      "type": "dialogue",
      "label": "苔守M",
      "x": 14124,
      "y": 2144,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my02r7z1mam"
      ],
      "speakerId": "char_taishou2",
      "text": "飘走的念想，你们能追回来；\n可扎根的记忆，不会自己浮上来。\n它们沉在森林的三处古洼之中。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": -20,
        "xUnit": "%",
        "y": 10,
        "yUnit": "%",
        "scale": 1.09,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my02r7z1mam",
      "type": "event",
      "label": "新事件",
      "x": 14280,
      "y": 2320,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my02rw1j5c2"
      ],
      "text": "幼灵小小的声音，轻轻飘出来：\n古洼……我听过。那里安静得连风都不怎么去。"
    },
    {
      "id": "n_my02rw1j5c2",
      "type": "event",
      "label": "新事件",
      "x": 14090,
      "y": 1648,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my02sa9ybxa"
      ],
      "text": "苔守看向你和叶楠，蓝色长发随着微风轻轻晃动。"
    },
    {
      "id": "n_my02sa9ybxa",
      "type": "dialogue",
      "label": "苔守M · 副本",
      "x": 14228,
      "y": 1796,
      "backgroundId": "",
      "bgmId": "",
      "next": [
        "n_my02snsmxh2"
      ],
      "speakerId": "char_taishou2",
      "text": "通往古洼的路有三条。但我们一次只能选择一个方向先行。",
      "expression": "",
      "voice": "",
      "portrait": "",
      "video": "",
      "portraitTransform": {
        "x": -20,
        "xUnit": "%",
        "y": 10,
        "yUnit": "%",
        "scale": 1.09,
        "scaleX": 1,
        "zIndex": 2
      }
    },
    {
      "id": "n_my02snsmxh2",
      "type": "choice",
      "label": "新分支",
      "x": 14368,
      "y": 1958,
      "backgroundId": "",
      "bgmId": "",
      "next": [],
      "prompt": "叶楠侧过头看向你：\n三条路互不冲突，只是顺序不同，遇见的故事不一样。我们先去哪一处？",
      "options": [
        {
          "text": "前往露泉洼：水汽充盈，藏着和“温柔接纳”有关的记忆，路上会遇见喜欢收集回声的林间精灵",
          "target": ""
        },
        {
          "text": "前往枯纹洼：古老、干燥，存放着森林“承受离别”的记忆，这里的生灵沉默而固执",
          "target": ""
        },
        {
          "text": "前往风隙洼：永远有风穿过，保存着森林“自由远行”的记忆，很难稳住漂浮的思绪",
          "target": ""
        }
      ]
    }
  ]
};
