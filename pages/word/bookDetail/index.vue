<template>
  <view class="book-detail-container">
    <view class="header">
      <view class="book-info">
        <text class="book-name">{{ book.name }}</text>
        <text class="book-desc">{{ book.description }}</text>
        <text class="word-count">共 {{ words.length }} 个单词</text>
      </view>
      <view class="add-btn" @click="addWord">
        <text class="add-icon">+</text>
      </view>
    </view>

    <view class="word-list">
      <view
        class="word-item"
        v-for="word in words"
        :key="word.id"
        @click="goToWordDetail(word)"
      >
        <view class="word-content">
          <view class="word-main" @click.stop="playWordPronunciation(word)">
            <text class="word-text" :class="{ playing: playingWord === word.id }">
              {{ word.word }}
            </text>
            <view class="play-hint" v-if="!word.audioUrl">
              <text class="hint-icon">🔊</text>
            </view>
            <view class="playing-indicator" v-else-if="playingWord === word.id">
              <text class="playing-text">播放中...</text>
            </view>
            <view class="audio-ready" v-else>
              <text class="ready-icon">✓</text>
            </view>
          </view>
          <text class="word-pronunciation" v-if="word.pronunciation">
            [{{ word.pronunciation }}]
          </text>
          <text class="word-meaning">{{ word.meaning }}</text>
        </view>
        <view class="word-actions">
          <text class="action-btn" @click.stop="editWord(word)">编辑</text>
          <text class="action-btn delete" @click.stop="deleteWord(word.id)">删除</text>
        </view>
      </view>

      <view v-if="words.length === 0" class="empty-state">
        <text class="empty-text">还没有单词</text>
        <text class="empty-desc">点击右上角 + 号添加第一个单词</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { onLoad, onShow } from "@dcloudio/uni-app";
import { wordStorage } from "@/utils/wordStorage.js";
import { pronunciationService } from "@/utils/pronunciationService.js";

const book = ref({});
const words = ref([]);
const bookId = ref("");
const playingWord = ref(null); // 当前播放的单词ID
const currentAudioContext = ref(null); // 当前音频上下文
const audioCache = ref(new Map()); // 音频缓存

// 页面加载时获取参数
onLoad((options) => {
  if (options.bookId) {
    bookId.value = options.bookId;
    loadBookData();
    loadWords();
  }
});

// 页面显示时刷新数据
onShow(() => {
  if (bookId.value) {
    loadWords();
  }
});

// 加载单词本信息
const loadBookData = async () => {
  try {
    const bookData = await wordStorage.getBookById(bookId.value);
    if (bookData) {
      book.value = bookData;
    } else {
      uni.showToast({
        title: "单词本不存在",
        icon: "none",
      });
      uni.navigateBack();
    }
  } catch (error) {
    console.error("加载单词本信息失败:", error);
  }
};

// 加载单词列表
const loadWords = async () => {
  try {
    words.value = await wordStorage.getWordsByBookId(bookId.value);
  } catch (error) {
    console.error("加载单词列表失败:", error);
    words.value = [];
  }
};

// 添加单词
const addWord = () => {
  uni.navigateTo({
    url: `/pages/word/addWord/index?bookId=${bookId.value}`,
  });
};

// 编辑单词
const editWord = (word) => {
  uni.navigateTo({
    url: `/pages/word/addWord/index?bookId=${bookId.value}&wordId=${word.id}`,
  });
};

// 删除单词
const deleteWord = (wordId) => {
  uni.showModal({
    title: "确认删除",
    content: "确定要删除这个单词吗？",
    success: async (res) => {
      if (res.confirm) {
        try {
          const success = await wordStorage.deleteWord(bookId.value, wordId);
          if (success) {
            await loadWords(); // 重新加载单词列表
            uni.showToast({
              title: "删除成功",
              icon: "success",
            });
          } else {
            uni.showToast({
              title: "删除失败，请重试",
              icon: "none",
            });
          }
        } catch (error) {
          console.error("删除单词失败:", error);
          uni.showToast({
            title: "删除失败，请重试",
            icon: "none",
          });
        }
      }
    },
  });
};

// 进入单词详情
const goToWordDetail = (word) => {
  // 这里可以添加单词详情页面的跳转逻辑
  console.log("查看单词详情:", word);
};

// 播放单词发音
const playWordPronunciation = async (word) => {
  if (!word || !word.word) return;

  // 如果正在播放同一个单词，停止播放
  if (playingWord.value === word.id) {
    stopCurrentAudio();
    return;
  }

  // 停止当前播放的音频
  stopCurrentAudio();

  try {
    // 检查是否有缓存的音频数据
    let audioData = audioCache.value.get(word.word);
    
    // 如果单词已有音频数据，使用现有的
    if (word.audioUrl && word.audioData) {
      audioData = {
        url: word.audioUrl,
        source: word.audioSource || 'unknown',
        word: word.word,
        voice: word.voiceType || 'UK'
      };
      audioCache.value.set(word.word, audioData);
    }

    // 如果没有音频数据，获取新的
    if (!audioData) {
      uni.showLoading({
        title: '获取发音中...'
      });

      // 获取发音数据
      audioData = await pronunciationService.getPronunciationAudio(word.word, 'UK');
      audioCache.value.set(word.word, audioData);

      // 更新单词的音频信息
      await wordStorage.addAudioToWord(bookId.value, word.id, audioData);
      
      // 刷新单词列表以显示音频状态
      await loadWords();

      uni.hideLoading();
      uni.showToast({
        title: '获取发音成功',
        icon: 'success',
        duration: 1000
      });
    }

    // 播放音频
    await playAudio(audioData.url, word.id);

  } catch (error) {
    uni.hideLoading();
    console.error('播放发音失败:', error);
    uni.showToast({
      title: error.message || '播放失败',
      icon: 'none'
    });
  }
};

// 播放音频
const playAudio = async (audioUrl, wordId) => {
  if (!audioUrl) {
    throw new Error('音频地址无效');
  }

  return new Promise((resolve, reject) => {
    const innerAudioContext = uni.createInnerAudioContext();
    currentAudioContext.value = innerAudioContext;
    
    innerAudioContext.src = audioUrl;
    innerAudioContext.autoplay = false;
    innerAudioContext.loop = false;

    innerAudioContext.onPlay(() => {
      console.log('开始播放单词:', wordId);
      playingWord.value = wordId;
    });

    innerAudioContext.onEnded(() => {
      console.log('播放结束');
      playingWord.value = null;
      currentAudioContext.value = null;
      resolve();
    });

    innerAudioContext.onError((error) => {
      console.error('音频播放错误:', error);
      playingWord.value = null;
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
      playingWord.value = null;
      currentAudioContext.value = null;
    });

    try {
      innerAudioContext.play();
    } catch (error) {
      playingWord.value = null;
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
  playingWord.value = null;
};

// 组件卸载时清理
onUnmounted(() => {
  stopCurrentAudio();
});
</script>

<style scoped lang="scss">
.book-detail-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  background: #fff;
  padding: 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1rpx solid #eee;

  .book-info {
    flex: 1;

    .book-name {
      display: block;
      font-size: 36rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 10rpx;
    }

    .book-desc {
      display: block;
      font-size: 24rpx;
      color: #666;
      margin-bottom: 8rpx;
    }

    .word-count {
      font-size: 22rpx;
      color: #999;
    }
  }

  .add-btn {
    width: 60rpx;
    height: 60rpx;
    background: #007aff;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;

    .add-icon {
      color: #fff;
      font-size: 32rpx;
      font-weight: bold;
    }
  }
}

.word-list {
  padding: 20rpx;
}

.word-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;

  .word-content {
    flex: 1;

    .word-main {
      display: flex;
      align-items: center;
      gap: 15rpx;
      margin-bottom: 10rpx;
      padding: 15rpx 20rpx;
      background: linear-gradient(135deg, #007aff 0%, #5ac8fa 100%);
      border-radius: 12rpx;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;

      &:active {
        transform: scale(0.98);
        box-shadow: 0 2rpx 8rpx rgba(0, 122, 255, 0.4);
      }

      .word-text {
        font-size: 32rpx;
        font-weight: bold;
        color: #fff;
        text-shadow: 0 1rpx 2rpx rgba(0, 0, 0, 0.2);

        &.playing {
          animation: text-pulse 1.5s infinite;
        }
      }

      .play-hint {
        .hint-icon {
          font-size: 18rpx;
          color: rgba(255, 255, 255, 0.8);
        }
      }

      .playing-indicator {
        .playing-text {
          font-size: 16rpx;
          color: rgba(255, 255, 255, 0.9);
          animation: fade-pulse 1s infinite;
        }
      }

      .audio-ready {
        .ready-icon {
          font-size: 18rpx;
          color: #4caf50;
          background: rgba(255, 255, 255, 0.9);
          border-radius: 50%;
          padding: 2rpx 4rpx;
        }
      }
    }
    .word-pronunciation {
      font-size: 26rpx;
      color: #666;
      padding: 10rpx 0;
    }
    .word-meaning {
      display: block;
      font-size: 26rpx;
      color: #666;
      margin-bottom: 15rpx;
      line-height: 1.4;
    }

    .word-meta {
      .difficulty {
        font-size: 20rpx;
        padding: 6rpx 12rpx;
        border-radius: 12rpx;
        color: #fff;

        &.easy {
          background: #52c41a;
        }

        &.medium {
          background: #faad14;
        }

        &.hard {
          background: #f5222d;
        }
      }
    }
  }

  .word-actions {
    display: flex;
    gap: 20rpx;

    .action-btn {
      padding: 10rpx 20rpx;
      border-radius: 20rpx;
      font-size: 24rpx;
      background: #f0f0f0;
      color: #333;

      &.delete {
        background: #ff4757;
        color: #fff;
      }
    }
  }
}

.empty-state {
  text-align: center;
  padding: 100rpx 0;

  .empty-text {
    display: block;
    font-size: 32rpx;
    color: #999;
    margin-bottom: 20rpx;
  }

  .empty-desc {
    font-size: 24rpx;
    color: #ccc;
  }
}

// 动画效果
@keyframes text-pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

@keyframes fade-pulse {
  0%, 100% {
    opacity: 0.9;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
