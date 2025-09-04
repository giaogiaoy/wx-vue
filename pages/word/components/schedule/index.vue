<template>
  <view class="schedule">
    <view class="card">
      <view class="card-header">
        <text class="card-title">学习进度</text>
      </view>
      
      <view class="progress-section">
        <view class="progress-item">
          <text class="label">今日学习</text>
          <text class="value">{{ todayProgress }}/{{ totalWords }} 个单词</text>
        </view>
        
        <view class="progress-bar">
          <view class="progress-fill" :style="{ width: progressPercentage + '%' }"></view>
        </view>
        
        <text class="progress-text">{{ progressPercentage }}% 完成</text>
      </view>
      
      <view class="stats">
        <view class="stat-item">
          <text class="stat-number">{{ totalLearned }}</text>
          <text class="stat-label">已学单词</text>
        </view>
        <view class="stat-item">
          <text class="stat-number">{{ streakDays }}</text>
          <text class="stat-label">连续天数</text>
        </view>
        <view class="stat-item">
          <text class="stat-number">{{ studyTime }}</text>
          <text class="stat-label">学习时长(分钟)</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';

// 简单的进度数据
const todayProgress = ref(2);
const totalWords = ref(5);
const totalLearned = ref(15);
const streakDays = ref(3);
const studyTime = ref(25);

const progressPercentage = computed(() => {
  return Math.round((todayProgress.value / totalWords.value) * 100);
});
</script>

<style scoped lang="scss">
.schedule {
  .card {
    background: #fff;
    border-radius: 16rpx;
    padding: 30rpx;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  }
  
  .card-header {
    margin-bottom: 30rpx;
    
    .card-title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
    }
  }
  
  .progress-section {
    margin-bottom: 40rpx;
    
    .progress-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20rpx;
      
      .label {
        font-size: 28rpx;
        color: #333;
      }
      
      .value {
        font-size: 28rpx;
        color: #007aff;
        font-weight: bold;
      }
    }
    
    .progress-bar {
      height: 12rpx;
      background: #f0f0f0;
      border-radius: 6rpx;
      overflow: hidden;
      margin-bottom: 15rpx;
      
      .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #007aff, #5ac8fa);
        border-radius: 6rpx;
        transition: width 0.3s ease;
      }
    }
    
    .progress-text {
      font-size: 24rpx;
      color: #666;
      text-align: center;
      display: block;
    }
  }
  
  .stats {
    display: flex;
    justify-content: space-around;
    
    .stat-item {
      text-align: center;
      
      .stat-number {
        display: block;
        font-size: 36rpx;
        font-weight: bold;
        color: #007aff;
        margin-bottom: 8rpx;
      }
      
      .stat-label {
        font-size: 24rpx;
        color: #666;
      }
    }
  }
}
</style>