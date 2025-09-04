<template>
  <div class="datepicker">
    <div class="date-list">
      <div
        v-for="(date, index) in dateList"
        :key="index"
        class="date-item"
        :class="{ active: selectedDate === date.value }"
        @click="selectDate(date)"
      >
        <div class="date-day">{{ date.day }}</div>
        <div class="date-text">{{ date.text }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";

// 定义事件
const emit = defineEmits(['dateChange']);

// 选中的日期
const selectedDate = ref("");

// 日期列表
const dateList = ref([]);

// 获取当前时间并生成7天日期
const generateDateList = () => {
  const today = new Date();
  const dates = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekDay = date.getDay();

    // 星期几的中文
    const weekDays = ["日", "一", "二", "三", "四", "五", "六"];
    const weekDayText = weekDays[weekDay];

    // 日期显示文本
    let dateText = "";
    if (i === 0) {
      dateText = "今天";
    } else if (i === 1) {
      dateText = "明天";
    } else {
      dateText = `周${weekDayText}`;
    }

    // 生成标准日期格式 YYYY-MM-DD
    const year = date.getFullYear();
    const monthStr = month.toString().padStart(2, '0');
    const dayStr = day.toString().padStart(2, '0');
    const dateKey = `${year}-${monthStr}-${dayStr}`;

    dates.push({
      value: `${month}月${day}日`,
      day: day,
      text: dateText,
      fullDate: date,
      dateKey: dateKey
    });
  }

  dateList.value = dates;
  // 默认选中今天
  selectedDate.value = dates[0].value;
  // 发送初始日期
  emit('dateChange', dates[0]);
};

// 选择日期
const selectDate = (date) => {
  selectedDate.value = date.value;
  console.log("选中的日期:", date.value);
  // 发送日期变化事件
  emit('dateChange', date);
};

onMounted(() => {
  generateDateList();
});
</script>

<style scoped>
.datepicker {
  padding: 10px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.date-list {
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.date-item {
  flex: 1;
  height: 70px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 2px solid #e5e5e5;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fff;
}

.date-item:hover {
  border-color: #007aff;
  transform: translateY(-2px);
}

.date-item.active {
  border-color: #007aff;
  background: #007aff;
  color: #fff;
}

.date-day {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 4px;
}

.date-text {
  font-size: 12px;
  color: #666;
}

.date-item.active .date-text {
  color: #fff;
}
</style>
