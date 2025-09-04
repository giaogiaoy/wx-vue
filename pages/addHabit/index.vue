<template>
  <view class="add-habit-page">
    <view class="form-container">
      <view class="form-group">
        <text class="form-label">习惯名称</text>
        <input
          v-model="habitForm.name"
          type="text"
          placeholder="请输入习惯名称"
          class="form-input"
        />
      </view>

      <view class="form-group">
        <text class="form-label">习惯描述</text>
        <input
          v-model="habitForm.description"
          type="text"
          placeholder="请输入习惯描述"
          class="form-input"
        />
      </view>

      <view class="form-actions">
        <button class="cancel-btn" @click="goBack">取消</button>
        <button class="save-btn" @click="saveHabit">保存</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { habitStorage } from "../../utils/habitStorage.js";

// 习惯表单数据
const habitForm = ref({
  name: "",
  description: "",
});

// 编辑模式相关
const isEditMode = ref(false);
const editHabitId = ref(null);

// 初始化页面
const initPage = () => {
  // 获取页面参数
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  const options = currentPage.options;

  if (options.mode === "edit") {
    isEditMode.value = true;
    editHabitId.value = parseInt(options.id);
    habitForm.value.name = decodeURIComponent(options.name || "");
    habitForm.value.description = decodeURIComponent(options.description || "");

    // 设置编辑模式的页面标题
    uni.setNavigationBarTitle({
      title: "修改习惯",
    });
  }
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

// 保存习惯
const saveHabit = async () => {
  if (!habitForm.value.name.trim()) {
    uni.showToast({
      title: "请输入习惯名称",
      icon: "none",
    });
    return;
  }

  try {
    // 获取现有习惯列表
    const existingHabits = await habitStorage.loadHabits();

    if (isEditMode.value) {
      // 编辑模式：更新现有习惯
      const habitIndex = existingHabits.findIndex((h) => h.id === editHabitId.value);
      if (habitIndex !== -1) {
        existingHabits[habitIndex].name = habitForm.value.name.trim();
        existingHabits[habitIndex].description = habitForm.value.description.trim();
      }

      uni.showToast({
        title: "修改成功",
        icon: "success",
      });
    } else {
      // 添加模式：创建新习惯
      const newHabit = {
        id: Date.now(),
        name: habitForm.value.name.trim(),
        description: habitForm.value.description.trim(),
        createdAt: new Date().toISOString().split("T")[0],
        completedDates: {},
      };

      // 添加到习惯列表
      existingHabits.push(newHabit);

      uni.showToast({
        title: "添加成功",
        icon: "success",
      });
    }

    // 保存到存储
    await habitStorage.saveHabits(existingHabits);

    // 延迟返回，让用户看到成功提示
    setTimeout(() => {
      uni.navigateBack();
    }, 1500);
  } catch (error) {
    console.error("保存习惯失败:", error);
    uni.showToast({
      title: "保存失败",
      icon: "none",
    });
  }
};

// 页面加载时初始化
onMounted(() => {
  initPage();
});
</script>

<style scoped lang="scss">
.add-habit-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 30rpx;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;

  .header-left {
    display: flex;
    align-items: center;
    cursor: pointer;

    .back-icon {
      font-size: 36rpx;
      color: #007aff;
      margin-right: 10rpx;
    }

    .back-text {
      font-size: 32rpx;
      color: #007aff;
    }
  }

  .header-title {
    font-size: 36rpx;
    font-weight: 600;
    color: #333;
  }

  .header-right {
    width: 80rpx;
  }
}

.form-container {
  margin: 40rpx 30rpx;
  background: #fff;
  border-radius: 12rpx;
  padding: 40rpx;
}

.form-group {
  margin-bottom: 40rpx;

  .form-label {
    display: block;
    font-size: 32rpx;
    color: #333;
    margin-bottom: 20rpx;
    font-weight: 500;
  }

  .form-input {
    width: 100%;
    border: 2rpx solid #e0e0e0;
    border-radius: 8rpx;
    font-size: 32rpx;
    background: #fff;
    height: 100rpx;
    &:focus {
      border-color: #007aff;
    }
  }
}

.form-actions {
  display: flex;
  gap: 20rpx;
  margin-top: 60rpx;
}

.cancel-btn,
.save-btn {
  flex: 1;
  border: none;
  border-radius: 8rpx;
  font-size: 32rpx;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-btn {
  background: #f0f0f0;
  color: #666;

  &:active {
    background: #e0e0e0;
  }
}

.save-btn {
  background: #007aff;
  color: #fff;

  &:active {
    background: #0056cc;
  }
}
</style>
