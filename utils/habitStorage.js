// 习惯数据存储工具
export class HabitStorage {
  constructor() {
    this.storageKey = "habitlist";
    this.filePath = "/data/habitlist.json";
  }

  // 保存习惯数据
  async saveHabits(habits) {
    try {
      const habitData = {
        habits: habits,
        lastUpdated: new Date().toISOString(),
      };

      // 在uni-app中，优先使用uni.setStorageSync
      if (typeof uni !== "undefined") {
        uni.setStorageSync(this.storageKey, JSON.stringify(habitData));

        // 尝试保存到文件系统（如果支持）
        try {
          // 在开发环境中，我们可以通过HTTP请求来模拟文件保存
          // 在实际的uni-app中，可能需要使用其他方式
          console.log("习惯数据已保存到本地存储");
        } catch (fileError) {
          console.warn("文件保存失败，但本地存储成功:", fileError);
        }
      } else if (typeof localStorage !== "undefined") {
        // 浏览器环境
        localStorage.setItem(this.storageKey, JSON.stringify(habitData));
        console.log("习惯数据已保存到本地存储");
      } else {
        throw new Error("No storage available");
      }

      return true;
    } catch (error) {
      console.error("保存习惯数据失败:", error);
      return false;
    }
  }

  // 加载习惯数据
  async loadHabits() {
    try {
      // 优先从JSON文件加载数据
      try {
        const fileData = await this.loadFromJsonFile();
        if (fileData && fileData.habits) {
          console.log("从 data/habitlist.json 文件加载习惯数据成功");
          return fileData.habits;
        }
      } catch (fileError) {
        console.warn("从JSON文件加载失败:", fileError);
      }

      // 如果文件加载失败，尝试从本地存储加载
      let savedData = null;
      if (typeof uni !== "undefined") {
        const data = uni.getStorageSync(this.storageKey);
        savedData = data ? JSON.parse(data) : null;
      } else if (typeof localStorage !== "undefined") {
        // 浏览器环境
        const data = localStorage.getItem(this.storageKey);
        savedData = data ? JSON.parse(data) : null;
      }

      if (savedData && savedData.habits) {
        console.log("从本地存储加载习惯数据");
        return savedData.habits;
      }

      // 如果都失败，返回空数组
      console.warn("无法加载习惯数据，返回空数组");
      return [];
    } catch (error) {
      console.error("加载习惯数据失败:", error);
      return [];
    }
  }

  // 从JSON文件加载数据
  async loadFromJsonFile() {
    try {
      console.log("尝试从JSON文件加载数据...");
      // 在uni-app中，直接导入JSON文件
      const habitData = await import("@/data/habitlist.json");
      console.log("JSON文件导入成功:", habitData);
      const result = habitData.default || habitData;
      console.log("处理后的数据:", result);
      return result;
    } catch (error) {
      console.error("从JSON文件加载数据失败:", error);
      throw error;
    }
  }

  // 清空所有数据
  async clearHabits() {
    try {
      if (typeof uni !== "undefined") {
        uni.removeStorageSync(this.storageKey);
      } else if (typeof localStorage !== "undefined") {
        localStorage.removeItem(this.storageKey);
      }
      return true;
    } catch (error) {
      console.error("清空习惯数据失败:", error);
      return false;
    }
  }

  // 导出数据
  async exportHabits() {
    try {
      const habits = await this.loadHabits();
      const exportData = {
        habits: habits,
        exportDate: new Date().toISOString(),
        version: "1.0",
      };
      return JSON.stringify(exportData, null, 2);
    } catch (error) {
      console.error("导出习惯数据失败:", error);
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
      console.error("导入习惯数据失败:", error);
      return false;
    }
  }
}

// 创建单例实例
export const habitStorage = new HabitStorage();
