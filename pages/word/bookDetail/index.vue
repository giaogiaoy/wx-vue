<template>
  <view class="book-detail-container">
    <view class="header">
      <text class="title">{{ bookInfo.name }}</text>
      <view class="header-actions">
        <text class="action-btn" @click="editBook">编辑</text>
        <text class="action-btn" @click="startStudy">开始学习</text>
      </view>
    </view>
    
    <view class="book-info">
      <text class="description">{{ bookInfo.description }}</text>
      <text class="stats">{{ bookInfo.words.length }} 个单词</text>
    </view>
    
    <view class="word-list">
      <view 
        class="word-item" 
        v-for="word in bookInfo.words" 
        :key="word.id"
        @click="showWordDetail(word)"
      >
        <view class="word-content">
          <text class="word">{{ word.word }}</text>
          <text class="pronunciation">[{{ word.pronunciation }}]</text>
        </view>
        <text class="meaning">{{ word.meaning }}</text>
        <view class="word-tags">
          <text 
            class="tag" 
            v-for="tag in word.tags" 
            :key="tag"
          >{{ tag }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { wordStorage } from "@/utils/wordStorage.js";

const bookInfo = ref({
  id: '',
  name: '',
  description: '',
  words: []
});

// 加载单词本详情
const loadBookDetail = async (bookId) => {
  try {
    const book = await wordStorage.getBookById(bookId);
    if (book) {
      bookInfo.value = book;
    } else {
      uni.showToast({
        title: "单词本不存在",
        icon: "none"
      });
      setTimeout(() => {
        uni.navigateBack();
      }, 1500);
    }
  } catch (error) {
    console.error("加载单词本详情失败:", error);
    uni.showToast({
      title: "加载失败",
      icon: "none"
    });
  }
};

// 编辑单词本
const editBook = () => {
  uni.navigateTo({
    url: `/pages/word/addBook/index?id=${bookInfo.value.id}`
  });
};

// 开始学习
const startStudy = () => {
  if (bookInfo.value.words.length === 0) {
    uni.showToast({
      title: '单词本为空',
      icon: 'none'
    });
    return;
  }
  
  uni.navigateTo({
    url: `/pages/word/study/index?bookId=${bookInfo.value.id}`
  });
};

// 显示单词详情
const showWordDetail = (word) => {
  uni.showModal({
    title: word.word,
    content: `音标: ${word.pronunciation}\n释义: ${word.meaning}\n例句: ${word.example}`,
    showCancel: false,
    confirmText: '知道了'
  });
};

onMounted(() => {
  // 获取页面参数
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  const options = currentPage.options;
  
  if (options.bookId) {
    loadBookDetail(options.bookId);
  } else {
    uni.showToast({
      title: '参数错误',
      icon: 'none'
    });
    setTimeout(() => {
      uni.navigateBack();
    }, 1500);
  }
});
</script>

<style scoped lang="scss">
.book-detail-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  background: #fff;
  padding: 20rpx 30rpx;
  border-bottom: 1rpx solid #eee;
  
  .title {
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 15rpx;
    display: block;
  }
  
  .header-actions {
    display: flex;
    gap: 20rpx;
    
    .action-btn {
      padding: 10rpx 20rpx;
      border-radius: 20rpx;
      font-size: 24rpx;
      background: #007aff;
      color: #fff;
    }
  }
}

.book-info {
  background: #fff;
  padding: 30rpx;
  margin: 20rpx;
  border-radius: 16rpx;
  
  .description {
    display: block;
    font-size: 28rpx;
    color: #333;
    margin-bottom: 15rpx;
  }
  
  .stats {
    font-size: 24rpx;
    color: #666;
  }
}

.word-list {
  padding: 0 20rpx;
}

.word-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  
  .word-content {
    margin-bottom: 15rpx;
    
    .word {
      font-size: 32rpx;
      font-weight: bold;
      color: #007aff;
      margin-right: 15rpx;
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
    margin-bottom: 15rpx;
  }
  
  .word-tags {
    display: flex;
    gap: 10rpx;
    flex-wrap: wrap;
    
    .tag {
      padding: 6rpx 12rpx;
      background: #f0f0f0;
      border-radius: 12rpx;
      font-size: 20rpx;
      color: #666;
    }
  }
}
</style>
