"use strict";
const common_vendor = require("../../../../common/vendor.js");
const _sfc_main = {
  __name: "index",
  emits: ["dateChange"],
  setup(__props, { emit: __emit }) {
    const emit = __emit;
    const selectedDate = common_vendor.ref("");
    const dateList = common_vendor.ref([]);
    const generateDateList = () => {
      const today = /* @__PURE__ */ new Date();
      const dates = [];
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const month = date.getMonth() + 1;
        const day = date.getDate();
        const weekDay = date.getDay();
        const weekDays = ["日", "一", "二", "三", "四", "五", "六"];
        const weekDayText = weekDays[weekDay];
        let dateText = "";
        if (i === 0) {
          dateText = "今天";
        } else if (i === 1) {
          dateText = "明天";
        } else {
          dateText = `周${weekDayText}`;
        }
        const year = date.getFullYear();
        const monthStr = month.toString().padStart(2, "0");
        const dayStr = day.toString().padStart(2, "0");
        const dateKey = `${year}-${monthStr}-${dayStr}`;
        dates.push({
          value: `${month}月${day}日`,
          day,
          text: dateText,
          fullDate: date,
          dateKey
        });
      }
      dateList.value = dates;
      selectedDate.value = dates[0].value;
      emit("dateChange", dates[0]);
    };
    const selectDate = (date) => {
      selectedDate.value = date.value;
      common_vendor.index.__f__("log", "at pages/home/components/datepicker/index.vue:82", "选中的日期:", date.value);
      emit("dateChange", date);
    };
    common_vendor.onMounted(() => {
      generateDateList();
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.f(dateList.value, (date, index, i0) => {
          return {
            a: common_vendor.t(date.day),
            b: common_vendor.t(date.text),
            c: index,
            d: selectedDate.value === date.value ? 1 : "",
            e: common_vendor.o(($event) => selectDate(date), index)
          };
        })
      };
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-01a16456"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../../.sourcemap/mp-weixin/pages/home/components/datepicker/index.js.map
