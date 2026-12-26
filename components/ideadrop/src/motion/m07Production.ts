import {freezeDeep} from '../motion-lab/model.ts';
import {validateM07} from '../motion-lab/m07.ts';
// 来自本轮授权选择、已保存并确认的M07修订；运行时不读取工作台仓库。
export const m07ProductionSource=Object.freeze({"schemeId":"scheme:aec36a9d-83dd-4cc9-8961-04c73e35e038","revisionId":"revision:216562c0-65ba-4ed0-a640-86bd7530b396","confirmationId":"confirmation:7ecec389-d17b-4a33-a1b5-254653f08072","deliveryId":"delivery:407926d8-9701-46dc-9601-3c3e6f871b5b","contentHash":"c0bc9335808afe4680d858ab46eb7fab88f4fd5e53cd6595619422d301eb51ac"});
export const m07ProductionParameters=freezeDeep(validateM07({
  "kind": "dialog",
  "enter": {
    "kind": "2d",
    "from": {
      "x": 0,
      "y": 10,
      "scale": 0.975,
      "rotate": 0,
      "opacity": 0,
      "borderRadius": 0,
      "blur": 0,
      "shadow": 0
    },
    "to": {
      "x": 0,
      "y": 0,
      "scale": 1,
      "rotate": 0,
      "opacity": 1,
      "borderRadius": 0,
      "blur": 0,
      "shadow": 0
    },
    "transition": {
      "mode": "tween",
      "durationMs": 440,
      "delayMs": 0,
      "ease": {
        "type": "bezier",
        "points": [
          0.32,
          0,
          0.18,
          1
        ]
      }
    },
    "stagger": {
      "count": 1,
      "eachMs": 0,
      "order": "forward"
    }
  },
  "exit": {
    "kind": "2d",
    "from": {
      "x": 0,
      "y": 0,
      "scale": 1,
      "rotate": 0,
      "opacity": 1,
      "borderRadius": 0,
      "blur": 0,
      "shadow": 0
    },
    "to": {
      "x": 0,
      "y": 5,
      "scale": 0.99,
      "rotate": 0,
      "opacity": 0,
      "borderRadius": 0,
      "blur": 0,
      "shadow": 0
    },
    "transition": {
      "mode": "tween",
      "durationMs": 260,
      "delayMs": 0,
      "ease": {
        "type": "bezier",
        "points": [
          0.4,
          0,
          0.3,
          1
        ]
      }
    },
    "stagger": {
      "count": 1,
      "eachMs": 0,
      "order": "forward"
    }
  },
  "scrim": {
    "opacity": 0.32,
    "enterMs": 300,
    "exitMs": 280
  },
  "content": {
    "kind": "2d",
    "from": {
      "x": 0,
      "y": 4,
      "scale": 1,
      "rotate": 0,
      "opacity": 0,
      "borderRadius": 0,
      "blur": 0,
      "shadow": 0
    },
    "to": {
      "x": 0,
      "y": 0,
      "scale": 1,
      "rotate": 0,
      "opacity": 1,
      "borderRadius": 0,
      "blur": 0,
      "shadow": 0
    },
    "transition": {
      "mode": "tween",
      "durationMs": 260,
      "delayMs": 60,
      "ease": {
        "type": "bezier",
        "points": [
          0.32,
          0,
          0.18,
          1
        ]
      }
    },
    "stagger": {
      "count": 4,
      "eachMs": 22,
      "order": "forward"
    }
  }
}));
