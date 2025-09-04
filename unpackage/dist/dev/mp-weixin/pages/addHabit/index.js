"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_habitStorage = require("../../utils/habitStorage.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const habitForm = common_vendor.ref({
      name: "",
      description: ""
    });
    const isEditMode = common_vendor.ref(false);
    const editHabitId = common_vendor.ref(null);
    const initPage = () => {
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const options = currentPage.options;
      if (options.mode === "edit") {
        isEditMode.value = true;
        editHabitId.value = parseInt(options.id);
        habitForm.value.name = decodeURIComponent(options.name || "");
        habitForm.value.description = decodeURIComponent(options.description || "");
        common_vendor.index.setNavigationBarTitle({
          title: "修改习惯"
        });
      }
    };
    const goBack = () => {
      common_vendor.index.navigateBack();
    };
    const saveHabit = async () => {
      if (!habitForm.value.name.trim()) {
        common_vendor.index.showToast({
          title: "请输入习惯名称",
          icon: "none"
        });
        return;
      }
      try {
        const existingHabits = await utils_habitStorage.habitStorage.loadHabits();
        if (isEditMode.value) {
          const habitIndex = existingHabits.findIndex((h) => h.id === editHabitId.value);
          if (habitIndex !== -1) {
            existingHabits[habitIndex].name = habitForm.value.name.trim();
            existingHabits[habitIndex].description = habitForm.value.description.trim();
          }
          common_vendor.index.showToast({
            title: "修改成功",
            icon: "success"
          });
        } else {
          const newHabit = {
            id: Date.now(),
            name: habitForm.value.name.trim(),
            description: habitForm.value.description.trim(),
            createdAt: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
            completedDates: {}
          };
          existingHabits.push(newHabit);
          common_vendor.index.showToast({
            title: "添加成功",
            icon: "success"
          });
        }
        await utils_habitStorage.habitStorage.saveHabits(existingHabits);
        setTimeout(() => {
          common_vendor.index.navigateBack();
        }, 1500);
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/addHabit/index.vue:124", "保存习惯失败:", error);
        common_vendor.index.showToast({
          title: "保存失败",
          icon: "none"
        });
      }
    };
    common_vendor.onMounted(() => {
      initPage();
    });
    return (_ctx, _cache) => {
      return {
        a: habitForm.value.name,
        b: common_vendor.o(($event) => habitForm.value.name = $event.detail.value),
        c: habitForm.value.description,
        d: common_vendor.o(($event) => habitForm.value.description = $event.detail.value),
        e: common_vendor.o(goBack),
        f: common_vendor.o(saveHabit)
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-827fe348"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/addHabit/index.js.map
