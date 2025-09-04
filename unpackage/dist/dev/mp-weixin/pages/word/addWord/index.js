"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_wordStorage = require("../../../utils/wordStorage.js");
const utils_pronunciationService = require("../../../utils/pronunciationService.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const formData = common_vendor.ref({
      word: "",
      pronunciation: "",
      meaning: "",
      difficulty: "easy"
    });
    const isEdit = common_vendor.ref(false);
    const bookId = common_vendor.ref("");
    const wordId = common_vendor.ref("");
    const selectedVoice = common_vendor.ref("UK");
    const isGettingPronunciation = common_vendor.ref(false);
    const isGettingAudio = common_vendor.ref(false);
    const isPlaying = common_vendor.ref(false);
    const audioData = common_vendor.ref(null);
    const canSave = common_vendor.computed(() => {
      return formData.value.word.trim() && formData.value.meaning.trim();
    });
    common_vendor.onLoad((options) => {
      if (options.bookId) {
        bookId.value = options.bookId;
      }
      if (options.wordId) {
        isEdit.value = true;
        wordId.value = options.wordId;
        loadWordData();
      }
    });
    const loadWordData = async () => {
      try {
        const word = await utils_wordStorage.wordStorage.getWordById(bookId.value, wordId.value);
        if (word) {
          formData.value.word = word.word;
          formData.value.pronunciation = word.pronunciation || "";
          formData.value.meaning = word.meaning;
          formData.value.difficulty = word.difficulty || "easy";
        } else {
          common_vendor.index.showToast({
            title: "单词不存在",
            icon: "none"
          });
          common_vendor.index.navigateBack();
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/word/addWord/index.vue:165", "加载单词数据失败:", error);
        common_vendor.index.showToast({
          title: "加载失败",
          icon: "none"
        });
      }
    };
    const onSave = async () => {
      if (!formData.value.word.trim()) {
        common_vendor.index.showToast({
          title: "请输入单词",
          icon: "none"
        });
        return;
      }
      if (!formData.value.meaning.trim()) {
        common_vendor.index.showToast({
          title: "请输入中文释义",
          icon: "none"
        });
        return;
      }
      try {
        const saveData = {
          ...formData.value,
          audioData: audioData.value ? {
            url: audioData.value.url,
            source: audioData.value.source,
            voice: selectedVoice.value
          } : null
        };
        let result;
        if (isEdit.value) {
          result = await utils_wordStorage.wordStorage.updateWord(bookId.value, wordId.value, saveData);
        } else {
          result = await utils_wordStorage.wordStorage.addWord(bookId.value, saveData);
        }
        if (result) {
          common_vendor.index.showToast({
            title: isEdit.value ? "保存成功" : "添加成功",
            icon: "success"
          });
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 1500);
        } else {
          common_vendor.index.showToast({
            title: isEdit.value ? "保存失败" : "添加失败",
            icon: "none"
          });
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/word/addWord/index.vue:226", "保存单词失败:", error);
        common_vendor.index.showToast({
          title: "操作失败",
          icon: "none"
        });
      }
    };
    const onCancel = () => {
      common_vendor.index.navigateBack();
    };
    const getPronunciation = async () => {
      if (!formData.value.word.trim()) {
        common_vendor.index.showToast({
          title: "请先输入单词",
          icon: "none"
        });
        return;
      }
      isGettingPronunciation.value = true;
      try {
        const pronunciation = await utils_pronunciationService.pronunciationService.getPronunciation(
          formData.value.word.trim()
        );
        formData.value.pronunciation = pronunciation;
        common_vendor.index.showToast({
          title: "获取音标成功",
          icon: "success"
        });
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/word/addWord/index.vue:260", "获取音标失败:", error);
        common_vendor.index.showToast({
          title: "获取音标失败",
          icon: "none"
        });
      } finally {
        isGettingPronunciation.value = false;
      }
    };
    const getPronunciationAudio = async () => {
      if (!formData.value.word.trim()) {
        common_vendor.index.showToast({
          title: "请先输入单词",
          icon: "none"
        });
        return;
      }
      isGettingAudio.value = true;
      try {
        const audio = await utils_pronunciationService.pronunciationService.getPronunciationAudio(
          formData.value.word.trim(),
          selectedVoice.value
        );
        audioData.value = audio;
        common_vendor.index.showToast({
          title: "获取发音成功",
          icon: "success"
        });
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/word/addWord/index.vue:292", "获取发音失败:", error);
        common_vendor.index.showToast({
          title: error.message || "获取发音失败",
          icon: "none"
        });
      } finally {
        isGettingAudio.value = false;
      }
    };
    const playPronunciation = async () => {
      if (!audioData.value) {
        common_vendor.index.showToast({
          title: "请先获取发音",
          icon: "none"
        });
        return;
      }
      isPlaying.value = true;
      try {
        await utils_pronunciationService.pronunciationService.playAudio(audioData.value.url);
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/word/addWord/index.vue:316", "播放发音失败:", error);
        common_vendor.index.showToast({
          title: "播放失败",
          icon: "none"
        });
      } finally {
        isPlaying.value = false;
      }
    };
    const getFullPronunciation = async () => {
      if (!formData.value.word.trim()) {
        common_vendor.index.showToast({
          title: "请先输入单词",
          icon: "none"
        });
        return;
      }
      common_vendor.index.showLoading({
        title: "获取中..."
      });
      try {
        const [pronunciation, audio] = await Promise.all([
          utils_pronunciationService.pronunciationService.getPronunciation(formData.value.word.trim()),
          utils_pronunciationService.pronunciationService.getPronunciationAudio(
            formData.value.word.trim(),
            selectedVoice.value
          )
        ]);
        formData.value.pronunciation = pronunciation;
        audioData.value = audio;
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({
          title: "获取成功",
          icon: "success"
        });
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/word/addWord/index.vue:359", "获取发音信息失败:", error);
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({
          title: "获取失败",
          icon: "none"
        });
      }
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.t(isEdit.value ? "编辑单词" : "添加单词"),
        b: formData.value.word,
        c: common_vendor.o(($event) => formData.value.word = $event.detail.value),
        d: formData.value.pronunciation,
        e: common_vendor.o(($event) => formData.value.pronunciation = $event.detail.value),
        f: common_vendor.t(isGettingPronunciation.value ? "获取中..." : "获取音标"),
        g: common_vendor.o(getPronunciation),
        h: !formData.value.word.trim() || isGettingPronunciation.value,
        i: selectedVoice.value === "UK" ? 1 : "",
        j: common_vendor.o(($event) => selectedVoice.value = "UK"),
        k: selectedVoice.value === "US" ? 1 : "",
        l: common_vendor.o(($event) => selectedVoice.value = "US"),
        m: common_vendor.t(isGettingAudio.value ? "获取中..." : "获取发音"),
        n: common_vendor.o(getPronunciationAudio),
        o: !formData.value.word.trim() || isGettingAudio.value,
        p: audioData.value
      }, audioData.value ? {
        q: common_vendor.t(isPlaying.value ? "播放中..." : "播放"),
        r: common_vendor.o(playPronunciation),
        s: !audioData.value || isPlaying.value
      } : {}, {
        t: audioData.value
      }, audioData.value ? {
        v: common_vendor.t(audioData.value.source)
      } : {}, {
        w: common_vendor.o(getFullPronunciation),
        x: !formData.value.word.trim(),
        y: formData.value.meaning,
        z: common_vendor.o(($event) => formData.value.meaning = $event.detail.value),
        A: common_vendor.o(onCancel),
        B: common_vendor.t(isEdit.value ? "保存" : "添加"),
        C: common_vendor.o(onSave),
        D: !canSave.value
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-96e60a4a"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/word/addWord/index.js.map
