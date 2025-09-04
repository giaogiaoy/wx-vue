<template>
  <div class="habit-list-container">
    <div class="habit-list-header">
      <div class="header-left">
        <h3>习惯列表</h3>
        <div class="completion-rate">
          <span class="rate-label">今日完成率</span>
          <span class="rate-value">{{ dailyCompletionRate }}%</span>
        </div>
      </div>
      <button class="add-habit-btn" @click="goToAddHabit">+ 添加习惯</button>
    </div>

    <div class="habit-list">
      <div v-for="habit in habits" :key="habit.id" class="habit-item">
        <div class="habit-content">
          <radio
            :checked="isHabitCompleted(habit.id, currentDateKey)"
            @click="toggleHabitCompletion(habit.id)"
            class="habit-checkbox"
          />
          <div class="habit-info">
            <div class="habit-name">{{ habit.name }}</div>
            <div class="habit-description">{{ habit.description }}</div>
          </div>
        </div>
        <div class="habit-actions">
          <button class="edit-btn" @click="editHabit(habit)">编辑</button>
          <button class="delete-btn" @click="deleteHabit(habit.id)">删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { onHide } from "@dcloudio/uni-app";
import { habitStorage } from "@/utils/habitStorage.js";

// 定义事件
const emit = defineEmits(["dateChange"]);

// 响应式数据
const habits = ref([]);
const currentDateKey = ref("");

// 防抖保存的定时器
let saveTimer = null;

// 计算每日完成率
const dailyCompletionRate = computed(() => {
  if (!habits.value.length || !currentDateKey.value) {
    return 0;
  }

  const completedCount = habits.value.filter(
    (habit) => habit.completedDates[currentDateKey.value] === true
  ).length;

  const totalCount = habits.value.length;
  const rate = Math.round((completedCount / totalCount) * 100);

  return rate;
});

// 初始化数据
const initHabits = async () => {
  try {
    console.log("开始加载习惯数据...");
    const loadedHabits = await habitStorage.loadHabits();
    console.log("加载到的习惯数据:", loadedHabits);
    habits.value = loadedHabits;
    console.log("习惯列表已更新，当前习惯数量:", habits.value.length);

    // 如果没有设置当前日期，设置默认日期为今天
    if (!currentDateKey.value) {
      const today = new Date();
      const year = today.getFullYear();
      const month = (today.getMonth() + 1).toString().padStart(2, "0");
      const day = today.getDate().toString().padStart(2, "0");
      currentDateKey.value = `${year}-${month}-${day}`;
      console.log("设置当前日期为:", currentDateKey.value);
    }
  } catch (error) {
    console.error("加载习惯数据失败:", error);
  }
};

// 检查习惯是否完成
const isHabitCompleted = (habitId, dateKey) => {
  const habit = habits.value.find((h) => h.id === habitId);
  return habit && habit.completedDates[dateKey] === true;
};

// 切换习惯完成状态
const toggleHabitCompletion = (habitId) => {
  const habit = habits.value.find((h) => h.id === habitId);
  if (habit) {
    // 切换状态：如果已完成则取消，如果未完成则标记为完成
    if (habit.completedDates[currentDateKey.value]) {
      delete habit.completedDates[currentDateKey.value];
      console.log(`习惯 "${habit.name}" 在 ${currentDateKey.value} 取消完成`);
    } else {
      habit.completedDates[currentDateKey.value] = true;
      console.log(`习惯 "${habit.name}" 在 ${currentDateKey.value} 标记为完成`);
    }
    // 立即保存更改
    saveHabitsToFile();
  }
};

// 跳转到添加习惯页面
const goToAddHabit = () => {
  uni.navigateTo({
    url: "/pages/addHabit/index",
  });
};

// 编辑习惯
const editHabit = (habit) => {
  uni.navigateTo({
    url: `/pages/addHabit/index?mode=edit&id=${habit.id}&name=${encodeURIComponent(
      habit.name
    )}&description=${encodeURIComponent(habit.description)}`,
  });
};

// 删除习惯
const deleteHabit = (habitId) => {
  uni.showModal({
    title: "确认删除",
    content: "确定要删除这个习惯吗？",
    success: (res) => {
      if (res.confirm) {
        habits.value = habits.value.filter((h) => h.id !== habitId);
        saveHabitsToFile();
      }
    },
  });
};

// 保存习惯到文件（防抖版本）
const saveHabitsToFile = async (immediate = false) => {
  if (immediate) {
    // 立即保存
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    try {
      await habitStorage.saveHabits(habits.value);
      console.log("习惯数据已保存，当前日期:", currentDateKey.value);
    } catch (error) {
      console.error("保存习惯数据失败:", error);
    }
  } else {
    // 防抖保存（500ms后执行）
    if (saveTimer) {
      clearTimeout(saveTimer);
    }
    saveTimer = setTimeout(async () => {
      try {
        await habitStorage.saveHabits(habits.value);
        console.log("习惯数据已保存（防抖），当前日期:", currentDateKey.value);
      } catch (error) {
        console.error("保存习惯数据失败:", error);
      }
      saveTimer = null;
    }, 500);
  }
};

// 处理日期变化
const handleDateChange = (date) => {
  // 保存当前日期的状态（如果有的话）
  if (currentDateKey.value) {
    saveHabitsToFile(true); // 立即保存
  }

  // 切换到新日期
  currentDateKey.value = date.dateKey;

  // 不需要重新加载数据，因为habits数据已经包含了所有日期的状态
  // 只需要更新currentDateKey即可，Vue的响应式系统会自动更新UI
  console.log("切换到日期:", date.dateKey);
};

// 刷新习惯列表
const refreshHabits = async () => {
  await initHabits();
};

// 暴露方法给父组件
defineExpose({
  handleDateChange,
  refreshHabits,
});

onMounted(() => {
  initHabits();
});

// 组件销毁时保存数据
onUnmounted(() => {
  if (saveTimer) {
    clearTimeout(saveTimer);
  }
  // 立即保存当前状态
  habitStorage.saveHabits(habits.value);
});

// 页面隐藏时保存数据
onHide(() => {
  saveHabitsToFile(true);
});
</script>

<style scoped>
.habit-list-container {
  margin: 20rpx;
  background: #fff;
  border-radius: 8rpx;
}

.habit-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  border-bottom: 1rpx solid #eee;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.habit-list-header h3 {
  margin: 0;
  font-size: 32rpx;
  color: #333;
}

.completion-rate {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.rate-label {
  font-size: 24rpx;
  color: #666;
}

.rate-value {
  font-size: 28rpx;
  font-weight: bold;
  color: #007aff;
  background: #f0f8ff;
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  border: 1rpx solid #007aff;
}

.add-habit-btn {
  background: #007aff;
  color: #fff;
  border: none;
  border-radius: 6rpx;
  padding: 12rpx 24rpx;
  font-size: 28rpx;
}

.habit-list {
  padding: 0 20rpx;
}

.habit-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #eee;
}

.habit-item:last-child {
  border-bottom: none;
}

.habit-content {
  display: flex;
  align-items: center;
  flex: 1;
}

.habit-checkbox {
  width: 40rpx;
  height: 40rpx;
  margin-right: 20rpx;
  transform: scale(1.2);
}

.habit-name {
  font-size: 30rpx;
  color: #333;
  margin-bottom: 4rpx;
}

.habit-description {
  font-size: 26rpx;
  color: #666;
}

.habit-actions {
  display: flex;
  gap: 10rpx;
}

.edit-btn,
.delete-btn {
  padding: 8rpx 16rpx;
  border: none;
  border-radius: 4rpx;
  font-size: 24rpx;
}

.edit-btn {
  background: #f5f5f5;
  color: #333;
}

.delete-btn {
  background: #ff4757;
  color: #fff;
}
</style>
