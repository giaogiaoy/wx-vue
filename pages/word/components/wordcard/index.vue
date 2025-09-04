<template>
  <view class="wordbook">
    <view class="card">
      <view class="card-header">
        <text class="card-title">今日单词</text>
        <text class="word-count">{{ currentWordIndex + 1 }}/{{ words.length }}</text>
      </view>

      <view class="word-content" v-if="words.length > 0">
        <view class="word-item">
          <view class="word-header">
            <view 
              class="word-clickable" 
              @click="playWordPronunciation"
              :class="{ playing: isPlaying, loading: isGettingAudio }"
            >
              <text class="word">{{ currentWord.word }}</text>
              <view class="play-indicator" v-if="currentWordAudio">
                <text class="play-icon">🔊</text>
              </view>
              <view class="loading-indicator" v-else-if="isGettingAudio">
                <text class="loading-text">...</text>
              </view>
              <view class="click-hint" v-else>
                <text class="hint-text">点击发音</text>
              </view>
            </view>
          </view>
          <view class="pronunciation-section">
            <text class="pronunciation">[{{ currentWord.pronunciation }}]</text>
            <view class="audio-status" v-if="currentWordAudio">
              <text class="audio-source">{{ currentWordAudio.source }}</text>
            </view>
          </view>
        </view>
        <text class="meaning">{{ currentWord.meaning }}</text>
        <text class="example">{{ currentWord.example }}</text>
      </view>

      <view class="actions">
        <button
          class="btn btn-secondary"
          @click="prevWord"
          :disabled="currentWordIndex === 0"
        >
          上一个
        </button>
        <button
          class="btn btn-primary"
          @click="nextWord"
          :disabled="currentWordIndex === words.length - 1"
        >
          下一个
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from "vue";
import AudioPlayer from "@/components/AudioPlayer.vue";
import { pronunciationService } from "@/utils/pronunciationService.js";

// 简单的单词数据
const words = ref([
  {
    word: "hello",
    pronunciation: "həˈloʊ",
    meaning: "你好，问候",
    example: "Hello, how are you?",
  },
  {
    word: "world",
    pronunciation: "wɜːrld",
    meaning: "世界",
    example: "The world is beautiful.",
  },
  {
    word: "learn",
    pronunciation: "lɜːrn",
    meaning: "学习",
    example: "I want to learn English.",
  },
  {
    word: "study",
    pronunciation: "ˈstʌdi",
    meaning: "学习，研究",
    example: "I study every day.",
  },
  {
    word: "practice",
    pronunciation: "ˈpræktɪs",
    meaning: "练习",
    example: "Practice makes perfect.",
  },
]);

const currentWordIndex = ref(0);
const isGettingAudio = ref(false);
const isPlaying = ref(false);
const audioCache = ref(new Map()); // 缓存音频数据
const currentAudioContext = ref(null); // 当前播放的音频上下文

const currentWord = computed(() => {
  return words.value[currentWordIndex.value] || {};
});

// 当前单词的音频数据
const currentWordAudio = computed(() => {
  const word = currentWord.value.word;
  return word ? audioCache.value.get(word) : null;
});

const nextWord = () => {
  if (currentWordIndex.value < words.value.length - 1) {
    currentWordIndex.value++;
  }
};

const prevWord = () => {
  if (currentWordIndex.value > 0) {
    currentWordIndex.value--;
  }
};

// 点击单词播放发音
const playWordPronunciation = async () => {
  const word = currentWord.value.word;
  if (!word) return;
  
  // 如果正在播放，停止播放
  if (isPlaying.value) {
    stopCurrentAudio();
    return;
  }

  try {
    // 检查是否已有缓存的音频
    let audioData = audioCache.value.get(word);
    
    // 如果没有音频数据，先获取
    if (!audioData) {
      isGettingAudio.value = true;
      
      // 同时获取音标和发音
      const [pronunciation, audio] = await Promise.all([
        pronunciationService.getPronunciation(word),
        pronunciationService.getPronunciationAudio(word, 'UK')
      ]);
      
      // 更新音标
      if (pronunciation && pronunciation !== `/${word}/`) {
        words.value[currentWordIndex.value].pronunciation = pronunciation.replace(/[\/]/g, '');
      }
      
      audioData = audio;
      audioCache.value.set(word, audioData);
      
      uni.showToast({
        title: '获取发音成功',
        icon: 'success',
        duration: 1000
      });
    }

    // 播放音频
    await playAudio(audioData.url);
    
  } catch (error) {
    console.error('播放发音失败:', error);
    uni.showToast({
      title: error.message || '播放失败',
      icon: 'none'
    });
  } finally {
    isGettingAudio.value = false;
  }
};

// 播放音频
const playAudio = async (audioUrl) => {
  if (!audioUrl) {
    throw new Error('音频地址无效');
  }

  return new Promise((resolve, reject) => {
    // 停止当前播放的音频
    stopCurrentAudio();

    const innerAudioContext = uni.createInnerAudioContext();
    currentAudioContext.value = innerAudioContext;
    
    innerAudioContext.src = audioUrl;
    innerAudioContext.autoplay = false;
    innerAudioContext.loop = false;

    innerAudioContext.onPlay(() => {
      console.log('开始播放:', currentWord.value.word);
      isPlaying.value = true;
    });

    innerAudioContext.onEnded(() => {
      console.log('播放结束');
      isPlaying.value = false;
      currentAudioContext.value = null;
      resolve();
    });

    innerAudioContext.onError((error) => {
      console.error('音频播放错误:', error);
      isPlaying.value = false;
      currentAudioContext.value = null;
      
      let errorMessage = "播放失败";
      if (error.errMsg) {
        if (error.errMsg.includes('decode')) {
          errorMessage = "音频格式不支持";
        } else if (error.errMsg.includes('network')) {
          errorMessage = "网络连接失败";
        } else if (error.errMsg.includes('timeout')) {
          errorMessage = "加载超时";
        }
      }
      
      reject(new Error(errorMessage));
    });

    innerAudioContext.onStop(() => {
      isPlaying.value = false;
      currentAudioContext.value = null;
    });

    try {
      innerAudioContext.play();
    } catch (error) {
      isPlaying.value = false;
      currentAudioContext.value = null;
      reject(error);
    }
  });
};

// 停止当前播放的音频
const stopCurrentAudio = () => {
  if (currentAudioContext.value) {
    currentAudioContext.value.stop();
    currentAudioContext.value.destroy();
    currentAudioContext.value = null;
  }
  isPlaying.value = false;
};

// 获取单词发音（保留原方法作为备用）
const getWordAudio = async () => {
  const word = currentWord.value.word;
  if (!word) return;

  isGettingAudio.value = true;
  try {
    const audioData = await pronunciationService.getPronunciationAudio(word, 'UK');
    audioCache.value.set(word, audioData);
    
    uni.showToast({
      title: '获取发音成功',
      icon: 'success'
    });
  } catch (error) {
    console.error('获取发音失败:', error);
    uni.showToast({
      title: '获取发音失败',
      icon: 'none'
    });
  } finally {
    isGettingAudio.value = false;
  }
};

// 音频播放回调
const onAudioPlay = () => {
  console.log('开始播放:', currentWord.value.word);
};

const onAudioError = (error) => {
  console.error('播放出错:', error);
  uni.showToast({
    title: '播放失败',
    icon: 'none'
  });
};

// 监听单词变化
watch(currentWord, async (newWord, oldWord) => {
  if (newWord.word && newWord.word !== oldWord?.word) {
    // 切换单词时停止当前播放
    stopCurrentAudio();
    
    // 可选：自动获取新单词的发音
    // if (!audioCache.value.has(newWord.word)) {
    //   await getWordAudio();
    // }
  }
}, { immediate: true });

// 组件卸载时清理
onUnmounted(() => {
  stopCurrentAudio();
});
</script>

<style scoped lang="scss">
.wordbook {
  margin-bottom: 20rpx;
}

.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;

  .card-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
  }

  .word-count {
    font-size: 24rpx;
    color: #666;
  }
}

.word-content {
  text-align: center;
  margin-bottom: 40rpx;

  .word-item {
    margin-bottom: 20rpx;

    .word-header {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 15rpx;

      .word-clickable {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 20rpx 40rpx;
        border-radius: 16rpx;
        background: linear-gradient(135deg, #007aff 0%, #5ac8fa 100%);
        box-shadow: 0 8rpx 16rpx rgba(0, 122, 255, 0.3);
        cursor: pointer;
        transition: all 0.3s ease;
        position: relative;
        min-width: 200rpx;

        &:active {
          transform: scale(0.95);
          box-shadow: 0 4rpx 8rpx rgba(0, 122, 255, 0.4);
        }

        &.loading {
          background: linear-gradient(135deg, #999 0%, #ccc 100%);
          box-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.2);
        }

        &.playing {
          background: linear-gradient(135deg, #34c759 0%, #30d158 100%);
          box-shadow: 0 8rpx 16rpx rgba(52, 199, 89, 0.4);
          animation: pulse 2s infinite;
        }

        .word {
          font-size: 48rpx;
          font-weight: bold;
          color: #fff;
          margin-bottom: 8rpx;
          text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.2);
        }

        .play-indicator {
          .play-icon {
            font-size: 20rpx;
            color: #fff;
            opacity: 0.9;
          }
        }

        .loading-indicator {
          .loading-text {
            font-size: 20rpx;
            color: #fff;
            opacity: 0.8;
            animation: loading-pulse 1.5s infinite;
          }
        }

        .click-hint {
          .hint-text {
            font-size: 18rpx;
            color: rgba(255, 255, 255, 0.8);
            font-weight: normal;
          }
        }
      }
    }

    .pronunciation-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 10rpx;
      margin-bottom: 10rpx;

      .pronunciation {
        font-size: 26rpx;
        color: #666;
        font-weight: 500;
      }

      .audio-status {
        .audio-source {
          font-size: 18rpx;
          color: #999;
          background: #f0f0f0;
          padding: 4rpx 12rpx;
          border-radius: 12rpx;
        }
      }
    }
  }

  .meaning {
    display: block;
    font-size: 28rpx;
    color: #333;
    margin-bottom: 20rpx;
  }

  .example {
    display: block;
    font-size: 24rpx;
    color: #666;
    font-style: italic;
  }
}

.actions {
  display: flex;
  gap: 20rpx;

  .btn {
    flex: 1;
    height: 80rpx;
    border-radius: 40rpx;
    border: none;
    font-size: 28rpx;

    &.btn-primary {
      background: #007aff;
      color: #fff;
    }

    &.btn-secondary {
      background: #f0f0f0;
      color: #333;
    }

    &:disabled {
      opacity: 0.5;
    }
  }
}

// 动画效果
@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

@keyframes loading-pulse {
  0%, 100% {
    opacity: 0.8;
  }
  50% {
    opacity: 0.4;
  }
}
</style>
