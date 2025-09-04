<template>
  <view class="add-book-container">
    <view class="header">
      <text class="title">{{ isEdit ? '编辑单词本' : '添加单词本' }}</text>
    </view>

    <view class="form-container">
      <view class="form-item">
        <text class="label">单词本名称</text>
        <input 
          class="input" 
          v-model="formData.name" 
          placeholder="请输入单词本名称" 
          maxlength="20"
        />
      </view>

      <view class="form-item">
        <text class="label">描述</text>
        <textarea 
          class="textarea" 
          v-model="formData.description" 
          placeholder="请输入单词本描述（可选）" 
          maxlength="100"
        ></textarea>
      </view>

      <view class="button-group">
        <button class="btn cancel-btn" @click="onCancel">取消</button>
        <button class="btn save-btn" @click="onSave" :disabled="!formData.name.trim()">
          {{ isEdit ? '保存' : '创建' }}
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { wordStorage } from "@/utils/wordStorage.js";

const formData = ref({
  name: "",
  description: "",
});

const isEdit = ref(false);
const bookId = ref("");

// 页面加载时获取参数
onLoad((options) => {
  if (options.id) {
    isEdit.value = true;
    bookId.value = options.id;
    loadBookData();
  }
});

// 加载单词本数据（编辑模式）
const loadBookData = async () => {
  try {
    const book = await wordStorage.getBookById(bookId.value);
    if (book) {
      formData.value.name = book.name;
      formData.value.description = book.description;
    } else {
      uni.showToast({
        title: "单词本不存在",
        icon: "none",
      });
      uni.navigateBack();
    }
  } catch (error) {
    console.error("加载单词本数据失败:", error);
    uni.showToast({
      title: "加载失败",
      icon: "none",
    });
  }
};

// 保存单词本
const onSave = async () => {
  if (!formData.value.name.trim()) {
    uni.showToast({
      title: "请输入单词本名称",
      icon: "none",
    });
    return;
  }

  try {
    let result;
    if (isEdit.value) {
      result = await wordStorage.updateBook(bookId.value, formData.value);
    } else {
      result = await wordStorage.addBook(formData.value);
    }

    if (result) {
      uni.showToast({
        title: isEdit.value ? "保存成功" : "创建成功",
        icon: "success",
      });
      setTimeout(() => {
        uni.navigateBack();
      }, 1500);
    } else {
      uni.showToast({
        title: isEdit.value ? "保存失败" : "创建失败",
        icon: "none",
      });
    }
  } catch (error) {
    console.error("保存单词本失败:", error);
    uni.showToast({
      title: "操作失败",
      icon: "none",
    });
  }
};

// 取消操作
const onCancel = () => {
  uni.navigateBack();
};
</script>

<style scoped lang="scss">
.add-book-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  background: #fff;
  padding: 30rpx 20rpx;
  text-align: center;
  border-bottom: 1rpx solid #eee;

  .title {
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
  }
}

.form-container {
  padding: 40rpx 30rpx;
}

.form-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);

  .label {
    display: block;
    font-size: 28rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
  }

  .input {
    width: 100%;
    font-size: 28rpx;
    color: #333;
    background: #f8f8f8;
    border-radius: 12rpx;
    padding: 20rpx;
    border: none;
    outline: none;
  }

  .textarea {
    width: 100%;
    min-height: 120rpx;
    font-size: 28rpx;
    color: #333;
    background: #f8f8f8;
    border-radius: 12rpx;
    padding: 20rpx;
    border: none;
    outline: none;
    resize: none;
  }
}

.button-group {
  display: flex;
  gap: 30rpx;
  margin-top: 60rpx;
}

.btn {
  flex: 1;
  height: 88rpx;
  border-radius: 44rpx;
  font-size: 32rpx;
  font-weight: bold;
  border: none;
  outline: none;

  &.cancel-btn {
    background: #f0f0f0;
    color: #666;
  }

  &.save-btn {
    background: #007aff;
    color: #fff;

    &:disabled {
      background: #ccc;
      color: #999;
    }
  }
}
</style>