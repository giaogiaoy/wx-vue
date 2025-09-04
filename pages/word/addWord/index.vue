<template>
  <view class="add-word-container">
    <view class="header">
      <text class="title">{{ isEdit ? "编辑单词" : "添加单词" }}</text>
    </view>

    <view class="form-container">
      <view class="form-item">
        <text class="label">单词 *</text>
        <input
          class="input"
          v-model="formData.word"
          placeholder="请输入英文单词"
          maxlength="50"
        />
      </view>

      <view class="form-item">
        <text class="label">音标</text>
        <view class="input-group">
          <input
            class="input"
            v-model="formData.pronunciation"
            placeholder="请输入音标（可选）"
            maxlength="100"
          />
          <button
            class="get-pronunciation-btn"
            @click="getPronunciation"
            :disabled="!formData.word.trim() || isGettingPronunciation"
          >
            {{ isGettingPronunciation ? "获取中..." : "获取音标" }}
          </button>
        </view>
      </view>

      <view class="form-item">
        <text class="label">发音</text>
        <view class="audio-group">
          <view class="audio-controls">
            <button
              class="voice-btn"
              :class="{ active: selectedVoice === 'UK' }"
              @click="selectedVoice = 'UK'"
            >
              英式
            </button>
            <button
              class="voice-btn"
              :class="{ active: selectedVoice === 'US' }"
              @click="selectedVoice = 'US'"
            >
              美式
            </button>
          </view>
          <view class="audio-actions">
            <button
              class="get-audio-btn"
              @click="getPronunciationAudio"
              :disabled="!formData.word.trim() || isGettingAudio"
            >
              {{ isGettingAudio ? "获取中..." : "获取发音" }}
            </button>
            <button
              class="play-audio-btn"
              @click="playPronunciation"
              :disabled="!audioData || isPlaying"
              v-if="audioData"
            >
              {{ isPlaying ? "播放中..." : "播放" }}
            </button>
          </view>
        </view>
        <view class="audio-info" v-if="audioData">
          <text class="audio-source">来源: {{ audioData.source }}</text>
        </view>
        <button
          class="full-pronunciation-btn"
          @click="getFullPronunciation"
          :disabled="!formData.word.trim()"
        >
          一键获取音标和发音
        </button>
      </view>

      <view class="form-item">
        <text class="label">中文释义 *</text>
        <textarea
          class="textarea"
          v-model="formData.meaning"
          placeholder="请输入中文释义"
          maxlength="200"
        ></textarea>
      </view>

      <view class="button-group">
        <button class="btn cancel-btn" @click="onCancel">取消</button>
        <button class="btn save-btn" @click="onSave" :disabled="!canSave">
          {{ isEdit ? "保存" : "添加" }}
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { wordStorage } from "@/utils/wordStorage.js";
import { pronunciationService } from "@/utils/pronunciationService.js";

const formData = ref({
  word: "",
  pronunciation: "",
  meaning: "",
  difficulty: "easy",
});

const isEdit = ref(false);
const bookId = ref("");
const wordId = ref("");

// 发音相关状态
const selectedVoice = ref("UK"); // UK, US
const isGettingPronunciation = ref(false);
const isGettingAudio = ref(false);
const isPlaying = ref(false);
const audioData = ref(null);

// 计算是否可以保存
const canSave = computed(() => {
  return formData.value.word.trim() && formData.value.meaning.trim();
});

// 页面加载时获取参数
onLoad((options) => {
  if (options.bookId) {
    bookId.value = options.bookId;
  }

  if (options.wordId) {
    isEdit.value = true;
    wordId.value = options.wordId;
    loadWordData();
  }
});

// 加载单词数据（编辑模式）
const loadWordData = async () => {
  try {
    const word = await wordStorage.getWordById(bookId.value, wordId.value);
    if (word) {
      formData.value.word = word.word;
      formData.value.pronunciation = word.pronunciation || "";
      formData.value.meaning = word.meaning;
      formData.value.difficulty = word.difficulty || "easy";
    } else {
      uni.showToast({
        title: "单词不存在",
        icon: "none",
      });
      uni.navigateBack();
    }
  } catch (error) {
    console.error("加载单词数据失败:", error);
    uni.showToast({
      title: "加载失败",
      icon: "none",
    });
  }
};

// 保存单词
const onSave = async () => {
  if (!formData.value.word.trim()) {
    uni.showToast({
      title: "请输入单词",
      icon: "none",
    });
    return;
  }

  if (!formData.value.meaning.trim()) {
    uni.showToast({
      title: "请输入中文释义",
      icon: "none",
    });
    return;
  }

  try {
    // 准备保存的数据，包含音频信息
    const saveData = {
      ...formData.value,
      audioData: audioData.value
        ? {
            url: audioData.value.url,
            source: audioData.value.source,
            voice: selectedVoice.value,
          }
        : null,
    };

    let result;
    if (isEdit.value) {
      result = await wordStorage.updateWord(bookId.value, wordId.value, saveData);
    } else {
      result = await wordStorage.addWord(bookId.value, saveData);
    }

    if (result) {
      uni.showToast({
        title: isEdit.value ? "保存成功" : "添加成功",
        icon: "success",
      });
      setTimeout(() => {
        uni.navigateBack();
      }, 1500);
    } else {
      uni.showToast({
        title: isEdit.value ? "保存失败" : "添加失败",
        icon: "none",
      });
    }
  } catch (error) {
    console.error("保存单词失败:", error);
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

// 获取音标
const getPronunciation = async () => {
  if (!formData.value.word.trim()) {
    uni.showToast({
      title: "请先输入单词",
      icon: "none",
    });
    return;
  }

  isGettingPronunciation.value = true;
  try {
    const pronunciation = await pronunciationService.getPronunciation(
      formData.value.word.trim()
    );
    formData.value.pronunciation = pronunciation;
    uni.showToast({
      title: "获取音标成功",
      icon: "success",
    });
  } catch (error) {
    console.error("获取音标失败:", error);
    uni.showToast({
      title: "获取音标失败",
      icon: "none",
    });
  } finally {
    isGettingPronunciation.value = false;
  }
};

// 获取发音音频
const getPronunciationAudio = async () => {
  if (!formData.value.word.trim()) {
    uni.showToast({
      title: "请先输入单词",
      icon: "none",
    });
    return;
  }

  isGettingAudio.value = true;
  try {
    const audio = await pronunciationService.getPronunciationAudio(
      formData.value.word.trim(),
      selectedVoice.value
    );
    audioData.value = audio;
    uni.showToast({
      title: "获取发音成功",
      icon: "success",
    });
  } catch (error) {
    console.error("获取发音失败:", error);
    uni.showToast({
      title: error.message || "获取发音失败",
      icon: "none",
    });
  } finally {
    isGettingAudio.value = false;
  }
};

// 播放发音
const playPronunciation = async () => {
  if (!audioData.value) {
    uni.showToast({
      title: "请先获取发音",
      icon: "none",
    });
    return;
  }

  isPlaying.value = true;
  try {
    await pronunciationService.playAudio(audioData.value.url);
  } catch (error) {
    console.error("播放发音失败:", error);
    uni.showToast({
      title: "播放失败",
      icon: "none",
    });
  } finally {
    isPlaying.value = false;
  }
};

// 一键获取音标和发音
const getFullPronunciation = async () => {
  if (!formData.value.word.trim()) {
    uni.showToast({
      title: "请先输入单词",
      icon: "none",
    });
    return;
  }

  uni.showLoading({
    title: "获取中...",
  });

  try {
    // 同时获取音标和发音
    const [pronunciation, audio] = await Promise.all([
      pronunciationService.getPronunciation(formData.value.word.trim()),
      pronunciationService.getPronunciationAudio(
        formData.value.word.trim(),
        selectedVoice.value
      ),
    ]);

    formData.value.pronunciation = pronunciation;
    audioData.value = audio;

    uni.hideLoading();
    uni.showToast({
      title: "获取成功",
      icon: "success",
    });
  } catch (error) {
    console.error("获取发音信息失败:", error);
    uni.hideLoading();
    uni.showToast({
      title: "获取失败",
      icon: "none",
    });
  }
};
</script>

<style scoped lang="scss">
.add-word-container {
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

.input-group {
  display: flex;
  align-items: center;
  gap: 20rpx;

  .input {
    flex: 1;
  }

  .get-pronunciation-btn {
    padding: 20rpx 30rpx;
    background: #007aff;
    color: #fff;
    border: none;
    border-radius: 12rpx;
    font-size: 24rpx;
    white-space: nowrap;

    &:disabled {
      background: #ccc;
      color: #999;
    }
  }
}

.audio-group {
  .audio-controls {
    display: flex;
    gap: 20rpx;
    margin-bottom: 20rpx;

    .voice-btn {
      flex: 1;
      padding: 15rpx;
      background: #f8f8f8;
      color: #666;
      border: none;
      border-radius: 12rpx;
      font-size: 26rpx;
      transition: all 0.3s;

      &.active {
        background: #007aff;
        color: #fff;
      }
    }
  }

  .audio-actions {
    display: flex;
    gap: 20rpx;

    .get-audio-btn,
    .play-audio-btn {
      flex: 1;
      padding: 20rpx;
      border: none;
      border-radius: 12rpx;
      font-size: 26rpx;
      font-weight: bold;
    }

    .get-audio-btn {
      background: #34c759;
      color: #fff;

      &:disabled {
        background: #ccc;
        color: #999;
      }
    }

    .play-audio-btn {
      background: #ff9500;
      color: #fff;

      &:disabled {
        background: #ccc;
        color: #999;
      }
    }
  }

  .audio-info {
    margin-top: 15rpx;
    padding: 10rpx 15rpx;
    background: #f0f0f0;
    border-radius: 8rpx;

    .audio-source {
      font-size: 22rpx;
      color: #666;
    }
  }

  .full-pronunciation-btn {
    width: 100%;
    margin-top: 20rpx;
    padding: 25rpx;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    border: none;
    border-radius: 12rpx;
    font-size: 28rpx;
    font-weight: bold;

    &:disabled {
      background: #ccc;
      color: #999;
    }
  }
}

.difficulty-options {
  display: flex;
  gap: 20rpx;

  .difficulty-option {
    flex: 1;
    padding: 20rpx;
    background: #f8f8f8;
    border-radius: 12rpx;
    text-align: center;
    transition: all 0.3s;

    &.active {
      background: #007aff;

      .difficulty-text {
        color: #fff;
      }
    }

    .difficulty-text {
      font-size: 26rpx;
      color: #666;
    }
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
