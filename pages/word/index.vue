<template>
  <view class="word-container">
    <view class="content">
      <view class="book-section">
        <view class="section-header">
          <text class="section-title">我的单词本</text>
          <view class="add-btn" @click="addBook">
            <text class="add-icon">+</text>
          </view>
        </view>
      </view>

      <view class="book-list">
        <view
          class="book-item"
          v-for="book in books"
          :key="book.id"
          @click="goToBookDetail(book)"
        >
                      <view class="book-info">
              <text class="book-name">{{ book.name }}</text>
              <text class="book-desc">{{ book.description }}</text>
              <text class="book-stats">{{ book.words.length }} 个单词</text>
            </view>
          <view class="book-actions">
            <text class="action-btn" @click.stop="editBook(book)">编辑</text>
            <text class="action-btn delete" @click.stop="deleteBook(book.id)">删除</text>
          </view>
        </view>

        <view v-if="books.length === 0" class="empty-state">
          <text class="empty-text">还没有单词本</text>
          <text class="empty-desc">点击右上角 + 号创建第一个单词本</text>
        </view>
      </view>

      <Schedule />
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { onShow } from "@dcloudio/uni-app";
import Schedule from "./components/schedule/index.vue";
import { wordStorage } from "@/utils/wordStorage.js";

const books = ref([]);

// 加载单词本数据
const loadBooks = async () => {
  try {
    books.value = await wordStorage.loadBooks();
  } catch (error) {
    console.error("加载单词本数据失败:", error);
    books.value = [];
  }
};

// 添加单词本
const addBook = () => {
  uni.navigateTo({
    url: "/pages/word/addBook/index",
  });
};

// 编辑单词本
const editBook = (book) => {
  uni.navigateTo({
    url: `/pages/word/addBook/index?id=${book.id}`,
  });
};

// 删除单词本
const deleteBook = (bookId) => {
  uni.showModal({
    title: "确认删除",
    content: "确定要删除这个单词本吗？",
    success: async (res) => {
      if (res.confirm) {
        try {
          const success = await wordStorage.deleteBook(bookId);
          if (success) {
            await loadBooks(); // 重新加载数据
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
          console.error("删除单词本失败:", error);
          uni.showToast({
            title: "删除失败，请重试",
            icon: "none",
          });
        }
      }
    },
  });
};

// 进入单词本详情
const goToBookDetail = (book) => {
  uni.navigateTo({
    url: `/pages/word/bookDetail/index?bookId=${book.id}`,
  });
};

onMounted(() => {
  loadBooks();
});

// 页面显示时刷新数据
onShow(() => {
  loadBooks();
});
</script>

<style scoped lang="scss">
.word-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  background: #fff;
  padding: 20rpx;
  text-align: center;
  border-bottom: 1rpx solid #eee;

  .title {
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
  }
}

.content {
  padding: 20rpx;
}

.book-section {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .section-title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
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
}

.book-list {
  margin-bottom: 20rpx;
}

.book-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;

  .book-info {
    flex: 1;

    .book-name {
      display: block;
      font-size: 32rpx;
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

    .book-stats {
      font-size: 22rpx;
      color: #999;
    }
  }

  .book-actions {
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
</style>
