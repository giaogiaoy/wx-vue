"use strict";
const common_vendor = require("../../common/vendor.js");
if (!Math) {
  (Datepicker + HabitList)();
}
const Datepicker = () => "./components/datepicker/index.js";
const HabitList = () => "./components/habitList/index.js";
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const habitListRef = common_vendor.ref(null);
    const handleDateChange = (date) => {
      if (habitListRef.value) {
        habitListRef.value.handleDateChange(date);
      }
    };
    common_vendor.onMounted(() => {
      common_vendor.index.$on("pageShow", () => {
        if (habitListRef.value) {
          habitListRef.value.refreshHabits();
        }
      });
    });
    common_vendor.onShow(() => {
      if (habitListRef.value) {
        habitListRef.value.refreshHabits();
      }
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.o(handleDateChange),
        b: common_vendor.sr(habitListRef, "4978fed5-1", {
          "k": "habitListRef"
        })
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-4978fed5"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/home/index.js.map
