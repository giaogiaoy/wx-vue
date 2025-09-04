<template>
  <view class="my-container">
    <view class="user-header">
      <view class="avatar-section">
        <image class="avatar" src="/static/logo.png" mode="aspectFill"></image>
        <view class="user-info">
          <text class="username">用户名</text>
          <text class="user-desc">学习爱好者</text>
        </view>
      </view>
    </view>
    
    <view class="stats-section">
      <view class="stat-item">
        <text class="stat-number">128</text>
        <text class="stat-label">已学单词</text>
      </view>
      <view class="stat-item">
        <text class="stat-number">15</text>
        <text class="stat-label">学习天数</text>
      </view>
      <view class="stat-item">
        <text class="stat-number">85%</text>
        <text class="stat-label">正确率</text>
      </view>
    </view>
    
    <view class="menu-section">
      <view class="menu-item">
        <text class="menu-icon">📚</text>
        <text class="menu-text">学习记录</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item">
        <text class="menu-icon">⭐</text>
        <text class="menu-text">收藏夹</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item">
        <text class="menu-icon">📊</text>
        <text class="menu-text">学习统计</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item">
        <text class="menu-icon">⚙️</text>
        <text class="menu-text">设置</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item">
        <text class="menu-icon">❓</text>
        <text class="menu-text">帮助与反馈</text>
        <text class="menu-arrow">></text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from "vue";
</script>

<style scoped lang="scss">
.my-container {
  background-color: #f8f9fa;
  min-height: 100vh;
}

.user-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 60rpx 40rpx 40rpx;
  color: white;
}

.avatar-section {
  display: flex;
  align-items: center;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
  margin-right: 30rpx;
}

.user-info {
  flex: 1;
}

.username {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.user-desc {
  display: block;
  font-size: 28rpx;
  opacity: 0.9;
}

.stats-section {
  display: flex;
  background: white;
  margin: -20rpx 20rpx 40rpx;
  border-radius: 20rpx;
  padding: 40rpx 20rpx;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.1);
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 48rpx;
  font-weight: bold;
  color: #667eea;
  margin-bottom: 10rpx;
}

.stat-label {
  display: block;
  font-size: 24rpx;
  color: #666;
}

.menu-section {
  padding: 0 20rpx;
}

.menu-item {
  display: flex;
  align-items: center;
  background: white;
  padding: 30rpx;
  margin-bottom: 20rpx;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
}

.menu-icon {
  font-size: 40rpx;
  margin-right: 20rpx;
  width: 60rpx;
  text-align: center;
}

.menu-text {
  flex: 1;
  font-size: 32rpx;
  color: #333;
}

.menu-arrow {
  font-size: 32rpx;
  color: #999;
}
</style>
