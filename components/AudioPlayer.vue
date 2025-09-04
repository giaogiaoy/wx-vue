<template>
  <view class="audio-player">
    <button 
      class="play-btn" 
      :class="{ 
        playing: isPlaying,
        disabled: !audioUrl,
        [size]: true,
        [theme]: true
      }"
      @click="togglePlay"
      :disabled="!audioUrl || isLoading"
    >
      <view class="play-icon" v-if="!isPlaying && !isLoading">
        <text class="iconfont">▶</text>
      </view>
      <view class="loading-icon" v-else-if="isLoading">
        <text class="loading-text">...</text>
      </view>
      <view class="pause-icon" v-else>
        <text class="iconfont">⏸</text>
      </view>
    </button>
    
    <view class="audio-info" v-if="showInfo && audioData">
      <text class="word-text">{{ audioData.word }}</text>
      <text class="voice-type">{{ audioData.voice === 'UK' ? '英式' : '美式' }}</text>
    </view>
  </view>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue';
import { pronunciationService } from '@/utils/pronunciationService.js';

// 定义props
const props = defineProps({
  // 音频URL或音频数据对象
  audioUrl: {
    type: [String, Object],
    default: null
  },
  // 音频数据对象（包含word, voice, source等信息）
  audioData: {
    type: Object,
    default: () => ({})
  },
  // 按钮大小: small, medium, large
  size: {
    type: String,
    default: 'medium'
  },
  // 主题: primary, secondary, minimal
  theme: {
    type: String,
    default: 'primary'
  },
  // 是否显示音频信息
  showInfo: {
    type: Boolean,
    default: false
  },
  // 自动播放
  autoPlay: {
    type: Boolean,
    default: false
  }
});

// 定义emits
const emit = defineEmits(['play', 'pause', 'ended', 'error']);

// 响应式数据
const isPlaying = ref(false);
const isLoading = ref(false);
const innerAudioContext = ref(null);

// 获取实际的音频URL
const getAudioUrl = () => {
  if (typeof props.audioUrl === 'string') {
    return props.audioUrl;
  } else if (props.audioUrl && props.audioUrl.url) {
    return props.audioUrl.url;
  } else if (props.audioData && props.audioData.url) {
    return props.audioData.url;
  }
  return null;
};

// 切换播放状态
const togglePlay = async () => {
  const url = getAudioUrl();
  if (!url) {
    uni.showToast({
      title: '音频地址无效',
      icon: 'none'
    });
    return;
  }

  if (isPlaying.value) {
    pauseAudio();
  } else {
    await playAudio();
  }
};

// 播放音频
const playAudio = async () => {
  const url = getAudioUrl();
  if (!url) return;

  try {
    isLoading.value = true;
    
    // 如果已有音频上下文，先销毁
    if (innerAudioContext.value) {
      innerAudioContext.value.destroy();
    }

    // 创建新的音频上下文
    innerAudioContext.value = uni.createInnerAudioContext();
    innerAudioContext.value.src = url;

    // 设置音频事件监听
    setupAudioListeners();

    // 播放音频
    innerAudioContext.value.play();
    
  } catch (error) {
    console.error('播放音频失败:', error);
    isLoading.value = false;
    emit('error', error);
    uni.showToast({
      title: '播放失败',
      icon: 'none'
    });
  }
};

// 暂停音频
const pauseAudio = () => {
  if (innerAudioContext.value) {
    innerAudioContext.value.pause();
  }
  isPlaying.value = false;
  emit('pause');
};

// 停止音频
const stopAudio = () => {
  if (innerAudioContext.value) {
    innerAudioContext.value.stop();
    innerAudioContext.value.destroy();
    innerAudioContext.value = null;
  }
  isPlaying.value = false;
  isLoading.value = false;
};

// 设置音频事件监听器
const setupAudioListeners = () => {
  if (!innerAudioContext.value) return;

  // 播放开始
  innerAudioContext.value.onPlay(() => {
    console.log('音频开始播放');
    isPlaying.value = true;
    isLoading.value = false;
    emit('play');
  });

  // 播放结束
  innerAudioContext.value.onEnded(() => {
    console.log('音频播放结束');
    isPlaying.value = false;
    isLoading.value = false;
    emit('ended');
    // 自动销毁音频上下文
    if (innerAudioContext.value) {
      innerAudioContext.value.destroy();
      innerAudioContext.value = null;
    }
  });

  // 播放错误
  innerAudioContext.value.onError((error) => {
    console.error('音频播放错误:', error);
    isPlaying.value = false;
    isLoading.value = false;
    emit('error', error);
    uni.showToast({
      title: '播放失败',
      icon: 'none'
    });
  });

  // 暂停
  innerAudioContext.value.onPause(() => {
    console.log('音频暂停');
    isPlaying.value = false;
  });

  // 停止
  innerAudioContext.value.onStop(() => {
    console.log('音频停止');
    isPlaying.value = false;
    isLoading.value = false;
  });
};

// 监听audioUrl变化
watch(() => props.audioUrl, (newUrl) => {
  // 如果URL变化，停止当前播放
  if (isPlaying.value) {
    stopAudio();
  }
  
  // 如果设置了自动播放，播放新音频
  if (props.autoPlay && newUrl) {
    setTimeout(() => {
      playAudio();
    }, 100);
  }
});

// 组件卸载时清理
onUnmounted(() => {
  stopAudio();
});

// 暴露方法给父组件
defineExpose({
  play: playAudio,
  pause: pauseAudio,
  stop: stopAudio,
  isPlaying: () => isPlaying.value,
  isLoading: () => isLoading.value
});
</script>

<style scoped lang="scss">
.audio-player {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.play-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: #007aff;
  color: #fff;
  transition: all 0.3s ease;
  
  // 尺寸变体
  &.small {
    width: 60rpx;
    height: 60rpx;
    
    .play-icon, .pause-icon, .loading-icon {
      font-size: 20rpx;
    }
  }
  
  &.medium {
    width: 80rpx;
    height: 80rpx;
    
    .play-icon, .pause-icon, .loading-icon {
      font-size: 24rpx;
    }
  }
  
  &.large {
    width: 100rpx;
    height: 100rpx;
    
    .play-icon, .pause-icon, .loading-icon {
      font-size: 28rpx;
    }
  }
  
  // 主题变体
  &.primary {
    background: #007aff;
    
    &:active {
      background: #0056cc;
    }
  }
  
  &.secondary {
    background: #34c759;
    
    &:active {
      background: #28a745;
    }
  }
  
  &.minimal {
    background: #f0f0f0;
    color: #333;
    
    &:active {
      background: #e0e0e0;
    }
  }
  
  // 状态
  &.playing {
    animation: pulse 2s infinite;
  }
  
  &.disabled {
    background: #ccc !important;
    color: #999 !important;
  }
  
  .play-icon, .pause-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    
    .iconfont {
      font-style: normal;
    }
  }
  
  .loading-icon {
    .loading-text {
      animation: loading 1s infinite;
    }
  }
}

.audio-info {
  display: flex;
  flex-direction: column;
  gap: 5rpx;
  
  .word-text {
    font-size: 28rpx;
    font-weight: bold;
    color: #333;
  }
  
  .voice-type {
    font-size: 22rpx;
    color: #666;
  }
}

// 动画
@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

@keyframes loading {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
