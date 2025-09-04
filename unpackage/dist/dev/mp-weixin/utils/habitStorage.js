"use strict";
const common_vendor = require("../common/vendor.js");
class HabitStorage {
  constructor() {
    this.storageKey = "habitlist";
    this.filePath = "/data/habitlist.json";
  }
  // 保存习惯数据
  async saveHabits(habits) {
    try {
      const habitData = {
        habits,
        lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
      };
      if (typeof common_vendor.index !== "undefined") {
        common_vendor.index.setStorageSync(this.storageKey, JSON.stringify(habitData));
        try {
          common_vendor.index.__f__("log", "at utils/habitStorage.js:24", "习惯数据已保存到本地存储");
        } catch (fileError) {
          common_vendor.index.__f__("warn", "at utils/habitStorage.js:26", "文件保存失败，但本地存储成功:", fileError);
        }
      } else if (typeof localStorage !== "undefined") {
        localStorage.setItem(this.storageKey, JSON.stringify(habitData));
        common_vendor.index.__f__("log", "at utils/habitStorage.js:31", "习惯数据已保存到本地存储");
      } else {
        throw new Error("No storage available");
      }
      return true;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/habitStorage.js:38", "保存习惯数据失败:", error);
      return false;
    }
  }
  // 加载习惯数据
  async loadHabits() {
    try {
      try {
        const fileData = await this.loadFromJsonFile();
        if (fileData && fileData.habits) {
          common_vendor.index.__f__("log", "at utils/habitStorage.js:50", "从 data/habitlist.json 文件加载习惯数据成功");
          return fileData.habits;
        }
      } catch (fileError) {
        common_vendor.index.__f__("warn", "at utils/habitStorage.js:54", "从JSON文件加载失败:", fileError);
      }
      let savedData = null;
      if (typeof common_vendor.index !== "undefined") {
        const data = common_vendor.index.getStorageSync(this.storageKey);
        savedData = data ? JSON.parse(data) : null;
      } else if (typeof localStorage !== "undefined") {
        const data = localStorage.getItem(this.storageKey);
        savedData = data ? JSON.parse(data) : null;
      }
      if (savedData && savedData.habits) {
        common_vendor.index.__f__("log", "at utils/habitStorage.js:69", "从本地存储加载习惯数据");
        return savedData.habits;
      }
      common_vendor.index.__f__("warn", "at utils/habitStorage.js:74", "无法加载习惯数据，返回空数组");
      return [];
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/habitStorage.js:77", "加载习惯数据失败:", error);
      return [];
    }
  }
  // 从JSON文件加载数据
  async loadFromJsonFile() {
    try {
      common_vendor.index.__f__("log", "at utils/habitStorage.js:85", "尝试从JSON文件加载数据...");
      const habitData = await Promise.resolve(require("../data/habitlist.js"));
      common_vendor.index.__f__("log", "at utils/habitStorage.js:88", "JSON文件导入成功:", habitData);
      const result = habitData.default || habitData;
      common_vendor.index.__f__("log", "at utils/habitStorage.js:90", "处理后的数据:", result);
      return result;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/habitStorage.js:93", "从JSON文件加载数据失败:", error);
      throw error;
    }
  }
  // 清空所有数据
  async clearHabits() {
    try {
      if (typeof common_vendor.index !== "undefined") {
        common_vendor.index.removeStorageSync(this.storageKey);
      } else if (typeof localStorage !== "undefined") {
        localStorage.removeItem(this.storageKey);
      }
      return true;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/habitStorage.js:108", "清空习惯数据失败:", error);
      return false;
    }
  }
  // 导出数据
  async exportHabits() {
    try {
      const habits = await this.loadHabits();
      const exportData = {
        habits,
        exportDate: (/* @__PURE__ */ new Date()).toISOString(),
        version: "1.0"
      };
      return JSON.stringify(exportData, null, 2);
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/habitStorage.js:124", "导出习惯数据失败:", error);
      return null;
    }
  }
  // 导入数据
  async importHabits(jsonData) {
    try {
      const importData = JSON.parse(jsonData);
      if (importData.habits && Array.isArray(importData.habits)) {
        await this.saveHabits(importData.habits);
        return true;
      } else {
        throw new Error("Invalid data format");
      }
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/habitStorage.js:140", "导入习惯数据失败:", error);
      return false;
    }
  }
}
const habitStorage = new HabitStorage();
exports.habitStorage = habitStorage;
//# sourceMappingURL=../../.sourcemap/mp-weixin/utils/habitStorage.js.map
