<template>
  <view class="wordbook">
    <view class="card">
      <view class="card-header">
        <text class="card-title">今日单词</text>
        <text class="word-count">{{ currentWordIndex + 1 }}/{{ words.length }}</text>
      </view>

      <view class="word-content" v-if="words.length > 0">
        <view class="word-item">
          <text class="word">{{ currentWord.word }}</text>
          <text class="pronunciation">[{{ currentWord.pronunciation }}]</text>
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
import { ref, computed } from "vue";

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

const currentWord = computed(() => {
  return words.value[currentWordIndex.value] || {};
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

    .word {
      display: block;
      font-size: 48rpx;
      font-weight: bold;
      color: #007aff;
      margin-bottom: 10rpx;
    }

    .pronunciation {
      font-size: 24rpx;
      color: #999;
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
</style>
