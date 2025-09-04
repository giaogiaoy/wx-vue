<template>
  <view class="home-container">
    <Datepicker @dateChange="handleDateChange" />
    <HabitList ref="habitListRef" />
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { onShow } from "@dcloudio/uni-app";
import Datepicker from "./components/datepicker/index.vue";
import HabitList from "./components/habitList/index.vue";

// 习惯列表组件引用
const habitListRef = ref(null);

// 处理日期变化
const handleDateChange = (date) => {
  if (habitListRef.value) {
    habitListRef.value.handleDateChange(date);
  }
};

// 页面显示时刷新习惯列表
onMounted(() => {
  // 监听页面显示事件
  uni.$on('pageShow', () => {
    if (habitListRef.value) {
      habitListRef.value.refreshHabits();
    }
  });
});

// 页面显示时刷新数据
onShow(() => {
  if (habitListRef.value) {
    habitListRef.value.refreshHabits();
  }
});
</script>

<style scoped lang="scss">
.home-container {
  padding: 20rpx;
  background-color: #f5f5f5;
  min-height: 100vh;
}
</style>
