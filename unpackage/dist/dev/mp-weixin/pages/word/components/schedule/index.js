"use strict";
const common_vendor = require("../../../../common/vendor.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const todayProgress = common_vendor.ref(2);
    const totalWords = common_vendor.ref(5);
    const totalLearned = common_vendor.ref(15);
    const streakDays = common_vendor.ref(3);
    const studyTime = common_vendor.ref(25);
    const progressPercentage = common_vendor.computed(() => {
      return Math.round(todayProgress.value / totalWords.value * 100);
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.t(todayProgress.value),
        b: common_vendor.t(totalWords.value),
        c: progressPercentage.value + "%",
        d: common_vendor.t(progressPercentage.value),
        e: common_vendor.t(totalLearned.value),
        f: common_vendor.t(streakDays.value),
        g: common_vendor.t(studyTime.value)
      };
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-d27f2cf4"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../../.sourcemap/mp-weixin/pages/word/components/schedule/index.js.map
