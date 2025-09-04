"use strict";
const common_vendor = require("../../../../common/vendor.js");
const utils_habitStorage = require("../../../../utils/habitStorage.js");
const _sfc_main = {
  __name: "index",
  emits: ["dateChange"],
  setup(__props, { expose: __expose, emit: __emit }) {
    const habits = common_vendor.ref([]);
    const currentDateKey = common_vendor.ref("");
    let saveTimer = null;
    const dailyCompletionRate = common_vendor.computed(() => {
      if (!habits.value.length || !currentDateKey.value) {
        return 0;
      }
      const completedCount = habits.value.filter(
        (habit) => habit.completedDates[currentDateKey.value] === true
      ).length;
      const totalCount = habits.value.length;
      const rate = Math.round(completedCount / totalCount * 100);
      return rate;
    });
    const initHabits = async () => {
      try {
        common_vendor.index.__f__("log", "at pages/home/components/habitList/index.vue:70", "开始加载习惯数据...");
        const loadedHabits = await utils_habitStorage.habitStorage.loadHabits();
        common_vendor.index.__f__("log", "at pages/home/components/habitList/index.vue:72", "加载到的习惯数据:", loadedHabits);
        habits.value = loadedHabits;
        common_vendor.index.__f__("log", "at pages/home/components/habitList/index.vue:74", "习惯列表已更新，当前习惯数量:", habits.value.length);
        if (!currentDateKey.value) {
          const today = /* @__PURE__ */ new Date();
          const year = today.getFullYear();
          const month = (today.getMonth() + 1).toString().padStart(2, "0");
          const day = today.getDate().toString().padStart(2, "0");
          currentDateKey.value = `${year}-${month}-${day}`;
          common_vendor.index.__f__("log", "at pages/home/components/habitList/index.vue:83", "设置当前日期为:", currentDateKey.value);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/home/components/habitList/index.vue:86", "加载习惯数据失败:", error);
      }
    };
    const isHabitCompleted = (habitId, dateKey) => {
      const habit = habits.value.find((h) => h.id === habitId);
      return habit && habit.completedDates[dateKey] === true;
    };
    const toggleHabitCompletion = (habitId) => {
      const habit = habits.value.find((h) => h.id === habitId);
      if (habit) {
        if (habit.completedDates[currentDateKey.value]) {
          delete habit.completedDates[currentDateKey.value];
          common_vendor.index.__f__("log", "at pages/home/components/habitList/index.vue:103", `习惯 "${habit.name}" 在 ${currentDateKey.value} 取消完成`);
        } else {
          habit.completedDates[currentDateKey.value] = true;
          common_vendor.index.__f__("log", "at pages/home/components/habitList/index.vue:106", `习惯 "${habit.name}" 在 ${currentDateKey.value} 标记为完成`);
        }
        saveHabitsToFile();
      }
    };
    const goToAddHabit = () => {
      common_vendor.index.navigateTo({
        url: "/pages/addHabit/index"
      });
    };
    const editHabit = (habit) => {
      common_vendor.index.navigateTo({
        url: `/pages/addHabit/index?mode=edit&id=${habit.id}&name=${encodeURIComponent(
          habit.name
        )}&description=${encodeURIComponent(habit.description)}`
      });
    };
    const deleteHabit = (habitId) => {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这个习惯吗？",
        success: (res) => {
          if (res.confirm) {
            habits.value = habits.value.filter((h) => h.id !== habitId);
            saveHabitsToFile();
          }
        }
      });
    };
    const saveHabitsToFile = async (immediate = false) => {
      if (immediate) {
        if (saveTimer) {
          clearTimeout(saveTimer);
          saveTimer = null;
        }
        try {
          await utils_habitStorage.habitStorage.saveHabits(habits.value);
          common_vendor.index.__f__("log", "at pages/home/components/habitList/index.vue:153", "习惯数据已保存，当前日期:", currentDateKey.value);
        } catch (error) {
          common_vendor.index.__f__("error", "at pages/home/components/habitList/index.vue:155", "保存习惯数据失败:", error);
        }
      } else {
        if (saveTimer) {
          clearTimeout(saveTimer);
        }
        saveTimer = setTimeout(async () => {
          try {
            await utils_habitStorage.habitStorage.saveHabits(habits.value);
            common_vendor.index.__f__("log", "at pages/home/components/habitList/index.vue:165", "习惯数据已保存（防抖），当前日期:", currentDateKey.value);
          } catch (error) {
            common_vendor.index.__f__("error", "at pages/home/components/habitList/index.vue:167", "保存习惯数据失败:", error);
          }
          saveTimer = null;
        }, 500);
      }
    };
    const handleDateChange = (date) => {
      if (currentDateKey.value) {
        saveHabitsToFile(true);
      }
      currentDateKey.value = date.dateKey;
      common_vendor.index.__f__("log", "at pages/home/components/habitList/index.vue:186", "切换到日期:", date.dateKey);
    };
    const refreshHabits = async () => {
      await initHabits();
    };
    __expose({
      handleDateChange,
      refreshHabits
    });
    common_vendor.onMounted(() => {
      initHabits();
    });
    common_vendor.onUnmounted(() => {
      if (saveTimer) {
        clearTimeout(saveTimer);
      }
      utils_habitStorage.habitStorage.saveHabits(habits.value);
    });
    common_vendor.onHide(() => {
      saveHabitsToFile(true);
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.t(dailyCompletionRate.value),
        b: common_vendor.o(goToAddHabit),
        c: common_vendor.f(habits.value, (habit, k0, i0) => {
          return {
            a: isHabitCompleted(habit.id, currentDateKey.value),
            b: common_vendor.o(($event) => toggleHabitCompletion(habit.id), habit.id),
            c: common_vendor.t(habit.name),
            d: common_vendor.t(habit.description),
            e: common_vendor.o(($event) => editHabit(habit), habit.id),
            f: common_vendor.o(($event) => deleteHabit(habit.id), habit.id),
            g: habit.id
          };
        })
      };
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-8689a393"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../../.sourcemap/mp-weixin/pages/home/components/habitList/index.js.map
