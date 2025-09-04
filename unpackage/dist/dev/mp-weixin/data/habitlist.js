"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const habits = [
  {
    id: 1,
    name: "读书",
    description: "每日阅读30分钟",
    createdAt: "2024-01-01",
    completedDates: {
      "2024-09-02": true
    }
  },
  {
    id: 2,
    name: "运动",
    description: "每日运动30分钟",
    createdAt: "2024-01-01",
    completedDates: {
      "2024-09-02": true,
      "2024-09-03": true
    }
  },
  {
    id: 3,
    name: "准时睡觉",
    description: "晚上11点前睡觉",
    createdAt: "2024-01-01",
    completedDates: {}
  }
];
const habitlist = {
  habits
};
exports.default = habitlist;
exports.habits = habits;
//# sourceMappingURL=../../.sourcemap/mp-weixin/data/habitlist.js.map
