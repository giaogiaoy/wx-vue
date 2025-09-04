<template>
  <view class="book-list">
    <view class="book-item" v-for="book in books" :key="book.id" @click="selectBook(book)">
      <view class="book-name">{{ book.name }}</view>
      <view class="book-description">{{ book.description }}</view>
      <view class="book-info">
        <text class="word-count">{{ book.words.length }}个单词</text>
        <text class="create-time">{{ book.createTime }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import wordsData from "@/data/words.json";

export default {
  name: "BookList",
  data() {
    return {
      books: []
    };
  },
  mounted() {
    this.loadBooks();
  },
  methods: {
    loadBooks() {
      this.books = wordsData.books || [];
    },
    selectBook(book) {
      this.$emit('selectBook', book);
    }
  }
};
</script>

<style scoped>
.book-list {
  padding: 20rpx;
}

.book-item {
  background: #fff;
  border-radius: 10rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}

.book-name {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.book-description {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 20rpx;
}

.book-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.word-count {
  font-size: 24rpx;
  color: #999;
}

.create-time {
  font-size: 24rpx;
  color: #999;
}
</style>
