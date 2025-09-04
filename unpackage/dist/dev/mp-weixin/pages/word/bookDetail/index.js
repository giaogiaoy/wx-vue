"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_wordStorage = require("../../../utils/wordStorage.js");
const utils_pronunciationService = require("../../../utils/pronunciationService.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const book = common_vendor.ref({});
    const words = common_vendor.ref([]);
    const bookId = common_vendor.ref("");
    const playingWord = common_vendor.ref(null);
    const currentAudioContext = common_vendor.ref(null);
    const audioCache = common_vendor.ref(/* @__PURE__ */ new Map());
    common_vendor.onLoad((options) => {
      if (options.bookId) {
        bookId.value = options.bookId;
        loadBookData();
        loadWords();
      }
    });
    common_vendor.onShow(() => {
      if (bookId.value) {
        loadWords();
      }
    });
    const loadBookData = async () => {
      try {
        const bookData = await utils_wordStorage.wordStorage.getBookById(bookId.value);
        if (bookData) {
          book.value = bookData;
        } else {
          common_vendor.index.showToast({
            title: "单词本不存在",
            icon: "none"
          });
          common_vendor.index.navigateBack();
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/word/bookDetail/index.vue:98", "加载单词本信息失败:", error);
      }
    };
    const loadWords = async () => {
      try {
        words.value = await utils_wordStorage.wordStorage.getWordsByBookId(bookId.value);
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/word/bookDetail/index.vue:107", "加载单词列表失败:", error);
        words.value = [];
      }
    };
    const addWord = () => {
      common_vendor.index.navigateTo({
        url: `/pages/word/addWord/index?bookId=${bookId.value}`
      });
    };
    const editWord = (word) => {
      common_vendor.index.navigateTo({
        url: `/pages/word/addWord/index?bookId=${bookId.value}&wordId=${word.id}`
      });
    };
    const deleteWord = (wordId) => {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这个单词吗？",
        success: async (res) => {
          if (res.confirm) {
            try {
              const success = await utils_wordStorage.wordStorage.deleteWord(bookId.value, wordId);
              if (success) {
                await loadWords();
                common_vendor.index.showToast({
                  title: "删除成功",
                  icon: "success"
                });
              } else {
                common_vendor.index.showToast({
                  title: "删除失败，请重试",
                  icon: "none"
                });
              }
            } catch (error) {
              common_vendor.index.__f__("error", "at pages/word/bookDetail/index.vue:148", "删除单词失败:", error);
              common_vendor.index.showToast({
                title: "删除失败，请重试",
                icon: "none"
              });
            }
          }
        }
      });
    };
    const goToWordDetail = (word) => {
      common_vendor.index.__f__("log", "at pages/word/bookDetail/index.vue:162", "查看单词详情:", word);
    };
    const playWordPronunciation = async (word) => {
      if (!word || !word.word)
        return;
      if (playingWord.value === word.id) {
        stopCurrentAudio();
        return;
      }
      stopCurrentAudio();
      try {
        let audioData = audioCache.value.get(word.word);
        if (word.audioUrl && word.audioData) {
          audioData = {
            url: word.audioUrl,
            source: word.audioSource || "unknown",
            word: word.word,
            voice: word.voiceType || "UK"
          };
          audioCache.value.set(word.word, audioData);
        }
        if (!audioData) {
          common_vendor.index.showLoading({
            title: "获取发音中..."
          });
          audioData = await utils_pronunciationService.pronunciationService.getPronunciationAudio(word.word, "UK");
          audioCache.value.set(word.word, audioData);
          await utils_wordStorage.wordStorage.addAudioToWord(bookId.value, word.id, audioData);
          await loadWords();
          common_vendor.index.hideLoading();
          common_vendor.index.showToast({
            title: "获取发音成功",
            icon: "success",
            duration: 1e3
          });
        }
        await playAudio(audioData.url, word.id);
      } catch (error) {
        common_vendor.index.hideLoading();
        common_vendor.index.__f__("error", "at pages/word/bookDetail/index.vue:222", "播放发音失败:", error);
        common_vendor.index.showToast({
          title: error.message || "播放失败",
          icon: "none"
        });
      }
    };
    const playAudio = async (audioUrl, wordId) => {
      if (!audioUrl) {
        throw new Error("音频地址无效");
      }
      return new Promise((resolve, reject) => {
        const innerAudioContext = common_vendor.index.createInnerAudioContext();
        currentAudioContext.value = innerAudioContext;
        innerAudioContext.src = audioUrl;
        innerAudioContext.autoplay = false;
        innerAudioContext.loop = false;
        innerAudioContext.onPlay(() => {
          common_vendor.index.__f__("log", "at pages/word/bookDetail/index.vue:245", "开始播放单词:", wordId);
          playingWord.value = wordId;
        });
        innerAudioContext.onEnded(() => {
          common_vendor.index.__f__("log", "at pages/word/bookDetail/index.vue:250", "播放结束");
          playingWord.value = null;
          currentAudioContext.value = null;
          resolve();
        });
        innerAudioContext.onError((error) => {
          common_vendor.index.__f__("error", "at pages/word/bookDetail/index.vue:257", "音频播放错误:", error);
          playingWord.value = null;
          currentAudioContext.value = null;
          let errorMessage = "播放失败";
          if (error.errMsg) {
            if (error.errMsg.includes("decode")) {
              errorMessage = "音频格式不支持";
            } else if (error.errMsg.includes("network")) {
              errorMessage = "网络连接失败";
            } else if (error.errMsg.includes("timeout")) {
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
    const stopCurrentAudio = () => {
      if (currentAudioContext.value) {
        currentAudioContext.value.stop();
        currentAudioContext.value.destroy();
        currentAudioContext.value = null;
      }
      playingWord.value = null;
    };
    common_vendor.onUnmounted(() => {
      stopCurrentAudio();
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.t(book.value.name),
        b: common_vendor.t(book.value.description),
        c: common_vendor.t(words.value.length),
        d: common_vendor.o(addWord),
        e: common_vendor.f(words.value, (word, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(word.word),
            b: playingWord.value === word.id ? 1 : "",
            c: !word.audioUrl
          }, !word.audioUrl ? {} : playingWord.value === word.id ? {} : {}, {
            d: playingWord.value === word.id,
            e: common_vendor.o(($event) => playWordPronunciation(word), word.id),
            f: word.pronunciation
          }, word.pronunciation ? {
            g: common_vendor.t(word.pronunciation)
          } : {}, {
            h: common_vendor.t(word.meaning),
            i: common_vendor.o(($event) => editWord(word), word.id),
            j: common_vendor.o(($event) => deleteWord(word.id), word.id),
            k: word.id,
            l: common_vendor.o(($event) => goToWordDetail(word), word.id)
          });
        }),
        f: words.value.length === 0
      }, words.value.length === 0 ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-ac357be7"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/word/bookDetail/index.js.map
