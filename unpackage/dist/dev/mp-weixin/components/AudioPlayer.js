"use strict";
const common_vendor = require("../common/vendor.js");
const utils_pronunciationService = require("../utils/pronunciationService.js");
const _sfc_main = {
  __name: "AudioPlayer",
  props: {
    // 音频URL
    audioUrl: {
      type: String,
      default: ""
    },
    // 单词（用于生成TTS）
    word: {
      type: String,
      default: ""
    },
    // 是否自动获取发音
    autoFetch: {
      type: Boolean,
      default: false
    },
    // 播放按钮大小
    size: {
      type: String,
      default: "medium",
      // 'small', 'medium', 'large'
      validator: (value) => ["small", "medium", "large"].includes(value)
    },
    // 是否显示加载状态
    showLoading: {
      type: Boolean,
      default: true
    }
  },
  emits: ["play", "pause", "ended", "error", "loaded"],
  setup(__props, { expose: __expose, emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const isPlaying = common_vendor.ref(false);
    const isLoading = common_vendor.ref(false);
    const currentAudioUrl = common_vendor.ref(props.audioUrl);
    const audioContext = common_vendor.ref(null);
    common_vendor.watch(() => props.word, async (newWord) => {
      if (newWord && props.autoFetch && !currentAudioUrl.value) {
        await fetchPronunciation(newWord);
      }
    });
    common_vendor.watch(() => props.audioUrl, (newUrl) => {
      currentAudioUrl.value = newUrl;
      if (audioContext.value) {
        audioContext.value.src = newUrl;
      }
    });
    const fetchPronunciation = async (word) => {
      if (!word)
        return;
      try {
        isLoading.value = true;
        const result = await utils_pronunciationService.pronunciationService.getPronunciation(word);
        currentAudioUrl.value = result.audioUrl;
        emit("loaded", result);
      } catch (error) {
        common_vendor.index.__f__("error", "at components/AudioPlayer.vue:88", "获取发音失败:", error);
        emit("error", error);
        common_vendor.index.showToast({
          title: "获取发音失败",
          icon: "none",
          duration: 2e3
        });
      } finally {
        isLoading.value = false;
      }
    };
    const togglePlay = async () => {
      if (isLoading.value)
        return;
      if (!currentAudioUrl.value && props.word) {
        await fetchPronunciation(props.word);
        if (!currentAudioUrl.value)
          return;
      }
      if (!currentAudioUrl.value) {
        common_vendor.index.showToast({
          title: "没有可播放的音频",
          icon: "none",
          duration: 2e3
        });
        return;
      }
      if (isPlaying.value) {
        pauseAudio();
      } else {
        playAudio();
      }
    };
    const playAudio = () => {
      try {
        if (audioContext.value) {
          audioContext.value.destroy();
        }
        audioContext.value = common_vendor.index.createInnerAudioContext();
        audioContext.value.src = currentAudioUrl.value;
        audioContext.value.autoplay = true;
        audioContext.value.onPlay(() => {
          isPlaying.value = true;
          emit("play");
          common_vendor.index.__f__("log", "at components/AudioPlayer.vue:143", "开始播放发音:", props.word);
        });
        audioContext.value.onPause(() => {
          isPlaying.value = false;
          emit("pause");
        });
        audioContext.value.onEnded(() => {
          isPlaying.value = false;
          emit("ended");
          common_vendor.index.__f__("log", "at components/AudioPlayer.vue:154", "发音播放完成:", props.word);
        });
        audioContext.value.onError((error) => {
          isPlaying.value = false;
          common_vendor.index.__f__("error", "at components/AudioPlayer.vue:159", "音频播放出错:", error);
          emit("error", error);
          if (props.word && currentAudioUrl.value.includes("http")) {
            common_vendor.index.__f__("log", "at components/AudioPlayer.vue:164", "尝试使用TTS播放");
            const ttsUrl = utils_pronunciationService.pronunciationService.generateTTSUrl(props.word);
            currentAudioUrl.value = ttsUrl;
            setTimeout(() => playAudio(), 500);
          } else {
            common_vendor.index.showToast({
              title: "播放失败",
              icon: "none",
              duration: 2e3
            });
          }
        });
      } catch (error) {
        common_vendor.index.__f__("error", "at components/AudioPlayer.vue:178", "创建音频播放器失败:", error);
        emit("error", error);
      }
    };
    const pauseAudio = () => {
      if (audioContext.value) {
        audioContext.value.pause();
      }
    };
    const stopAudio = () => {
      if (audioContext.value) {
        audioContext.value.stop();
        isPlaying.value = false;
      }
    };
    common_vendor.onUnmounted(() => {
      if (audioContext.value) {
        audioContext.value.destroy();
        audioContext.value = null;
      }
    });
    __expose({
      play: playAudio,
      pause: pauseAudio,
      stop: stopAudio,
      togglePlay,
      fetchPronunciation,
      isPlaying,
      isLoading
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: !isPlaying.value
      }, !isPlaying.value ? {} : {}, {
        b: isPlaying.value ? 1 : "",
        c: !__props.audioUrl ? 1 : "",
        d: common_vendor.o(togglePlay),
        e: isLoading.value
      }, isLoading.value ? {} : {});
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-cf57d396"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../.sourcemap/mp-weixin/components/AudioPlayer.js.map
