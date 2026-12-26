import {freezeDeep} from '../motion-lab/model.ts';
import {validatePageMotion} from './pageMotion.ts';
// 来自已保存、明确确认并核验的M06交付包；不读取实验仓库。
export const m06ProductionSource=Object.freeze({"schemeId":"scheme:aaa36926-2a21-4d96-9031-6124b9568a01","revisionId":"revision:9413e7a8-eb4b-4aa9-b7c1-c805b121b214","confirmationId":"confirmation:a74b59ba-41f3-49f5-8b56-6e2082233768","deliveryId":"delivery:4d239b15-e29e-456b-b407-36ea093be85a","contentHash":"90408564693c7c0627fd19b7bf35422da0bb6054dbcbce9750bb59f56d37d0f5"});
export const m06ProductionParameters=freezeDeep(validatePageMotion({
  "kind": "2d",
  "from": {
    "x": 0,
    "y": 10,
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
    "durationMs": 340,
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
}));
