<template>
  <view class="add-book-container">
    <view class="header">
      <text class="title">{{ isEdit ? "编辑单词本" : "添加单词本" }}</text>
    </view>

    <view class="form">
      <view class="form-item">
        <text class="label">单词本名称</text>
        <input
          class="input"
          v-model="bookForm.name"
          placeholder="请输入单词本名称"
          maxlength="20"
        />
      </view>

      <view class="form-item">
        <text class="label">描述</text>
        <textarea
          class="textarea"
          v-model="bookForm.description"
          placeholder="请输入单词本描述"
          maxlength="100"
        />
      </view>

      <view class="words-section">
        <view class="section-header">
          <text class="section-title">单词列表</text>
          <view class="add-word-btn" @click="addWord">
            <text class="add-icon">+</text>
          </view>
        </view>

        <view class="word-list">
          <view class="word-item" v-for="(word, index) in bookForm.words" :key="index">
            <view class="word-content">
              <input
                class="word-input"
                v-model="word.word"
                placeholder="单词"
                maxlength="30"
              />
              <input
                class="pronunciation-input"
                v-model="word.pronunciation"
                placeholder="音标"
                maxlength="30"
              />
              <input
                class="meaning-input"
                v-model="word.meaning"
                placeholder="释义"
                maxlength="50"
              />
              <input
                class="example-input"
                v-model="word.example"
                placeholder="例句"
                maxlength="100"
              />
            </view>
            <view class="word-actions">
              <text class="action-btn" @click="editWord(index)">编辑</text>
              <text class="action-btn delete" @click="deleteWord(index)">删除</text>
            </view>
          </view>

          <view v-if="bookForm.words.length === 0" class="empty-words">
            <text class="empty-text">还没有添加单词</text>
            <text class="empty-desc">点击 + 号添加第一个单词</text>
          </view>
        </view>
      </view>
    </view>

    <view class="actions">
      <button class="btn btn-cancel" @click="cancel">取消</button>
      <button class="btn btn-save" @click="saveBook">保存</button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import wordsData from "@/data/words.json";

const isEdit = ref(false);
const bookId = ref("");

const bookForm = ref({
  name: "",
  description: "",
  words: [],
});

// 添加单词
const addWord = () => {
  bookForm.value.words.push({
    id: `word_${Date.now()}`,
    word: "",
    pronunciation: "",
    meaning: "",
    example: "",
    difficulty: "easy",
    tags: [],
  });
};

// 编辑单词
const editWord = (index) => {
  // 这里可以实现更复杂的编辑逻辑
  uni.showToast({
    title: "点击输入框编辑",
    icon: "none",
  });
};

// 删除单词
const deleteWord = (index) => {
  uni.showModal({
    title: "确认删除",
    content: "确定要删除这个单词吗？",
    success: (res) => {
      if (res.confirm) {
        bookForm.value.words.splice(index, 1);
      }
    },
  });
};

// 保存单词本
const saveBook = () => {
  if (!bookForm.value.name.trim()) {
    uni.showToast({
      title: "请输入单词本名称",
      icon: "none",
    });
    return;
  }

  if (bookForm.value.words.length === 0) {
    uni.showToast({
      title: "请至少添加一个单词",
      icon: "none",
    });
    return;
  }

  // 过滤掉空的单词
  const validWords = bookForm.value.words.filter(
    (word) => word.word.trim() && word.meaning.trim()
  );

  if (validWords.length === 0) {
    uni.showToast({
      title: "请填写完整的单词信息",
      icon: "none",
    });
    return;
  }

  bookForm.value.words = validWords;

  // 这里可以添加保存到本地存储或服务器的逻辑
  uni.showToast({
    title: isEdit.value ? "更新成功" : "创建成功",
    icon: "success",
  });

  setTimeout(() => {
    uni.navigateBack();
  }, 1500);
};

// 取消
const cancel = () => {
  uni.navigateBack();
};

// 加载单词本数据（编辑模式）
const loadBookData = (id) => {
  try {
    const data = wordsData;
    const book = data.books.find((b) => b.id === id);
    if (book) {
      bookForm.value = {
        name: book.name,
        description: book.description,
        words: [...book.words],
      };
    }
  } catch (error) {
    console.error("加载单词本数据失败:", error);
  }
};

onMounted(() => {
  // 获取页面参数
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  const options = currentPage.options;

  if (options.id) {
    isEdit.value = true;
    bookId.value = options.id;
    loadBookData(options.id);
  }
});
</script>

<style scoped lang="scss">
.add-book-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  background: #fff;
  padding: 20rpx 30rpx;
  text-align: center;
  border-bottom: 1rpx solid #eee;

  .title {
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
  }
}

.form {
  padding: 20rpx;
}

.form-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;

  .label {
    display: block;
    font-size: 28rpx;
    color: #333;
    margin-bottom: 20rpx;
    font-weight: bold;
  }

  .input {
    width: 100%;
    height: 80rpx;
    border: 1rpx solid #eee;
    border-radius: 8rpx;
    padding: 0 20rpx;
    font-size: 28rpx;
    background: #fafafa;
  }

  .textarea {
    width: 100%;
    min-height: 120rpx;
    border: 1rpx solid #eee;
    border-radius: 8rpx;
    padding: 20rpx;
    font-size: 28rpx;
    background: #fafafa;
  }
}

.words-section {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30rpx;

    .section-title {
      font-size: 28rpx;
      font-weight: bold;
      color: #333;
    }

    .add-word-btn {
      width: 50rpx;
      height: 50rpx;
      background: #007aff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      .add-icon {
        color: #fff;
        font-size: 24rpx;
        font-weight: bold;
      }
    }
  }
}

.word-list {
  .word-item {
    border: 1rpx solid #eee;
    border-radius: 12rpx;
    padding: 20rpx;
    margin-bottom: 20rpx;

    .word-content {
      margin-bottom: 20rpx;

      .word-input,
      .pronunciation-input,
      .meaning-input,
      .example-input {
        width: 100%;
        height: 60rpx;
        border: 1rpx solid #eee;
        border-radius: 6rpx;
        padding: 0 15rpx;
        font-size: 24rpx;
        margin-bottom: 15rpx;
        background: #fafafa;
      }
    }

    .word-actions {
      display: flex;
      gap: 15rpx;

      .action-btn {
        padding: 8rpx 16rpx;
        border-radius: 16rpx;
        font-size: 22rpx;
        background: #f0f0f0;
        color: #333;

        &.delete {
          background: #ff4757;
          color: #fff;
        }
      }
    }
  }
}

.empty-words {
  text-align: center;
  padding: 60rpx 0;

  .empty-text {
    display: block;
    font-size: 28rpx;
    color: #999;
    margin-bottom: 15rpx;
  }

  .empty-desc {
    font-size: 22rpx;
    color: #ccc;
  }
}

.actions {
  padding: 30rpx;
  display: flex;
  gap: 20rpx;

  .btn {
    flex: 1;
    height: 80rpx;
    border-radius: 40rpx;
    border: none;
    font-size: 28rpx;

    &.btn-cancel {
      background: #f0f0f0;
      color: #333;
    }

    &.btn-save {
      background: #007aff;
      color: #fff;
    }
  }
}
</style>
