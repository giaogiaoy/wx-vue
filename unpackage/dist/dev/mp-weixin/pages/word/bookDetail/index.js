"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_wordStorage = require("../../../utils/wordStorage.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const bookInfo = common_vendor.ref({
      id: "",
      name: "",
      description: "",
      words: []
    });
    const loadBookDetail = async (bookId) => {
      try {
        const book = await utils_wordStorage.wordStorage.getBookById(bookId);
        if (book) {
          bookInfo.value = book;
        } else {
          common_vendor.index.showToast({
            title: "单词本不存在",
            icon: "none"
          });
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 1500);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/word/bookDetail/index.vue:67", "加载单词本详情失败:", error);
        common_vendor.index.showToast({
          title: "加载失败",
          icon: "none"
        });
      }
    };
    const editBook = () => {
      common_vendor.index.navigateTo({
        url: `/pages/word/addBook/index?id=${bookInfo.value.id}`
      });
    };
    const startStudy = () => {
      if (bookInfo.value.words.length === 0) {
        common_vendor.index.showToast({
          title: "单词本为空",
          icon: "none"
        });
        return;
      }
      common_vendor.index.navigateTo({
        url: `/pages/word/study/index?bookId=${bookInfo.value.id}`
      });
    };
    const showWordDetail = (word) => {
      common_vendor.index.showModal({
        title: word.word,
        content: `音标: ${word.pronunciation}
释义: ${word.meaning}
例句: ${word.example}`,
        showCancel: false,
        confirmText: "知道了"
      });
    };
    common_vendor.onMounted(() => {
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const options = currentPage.options;
      if (options.bookId) {
        loadBookDetail(options.bookId);
      } else {
        common_vendor.index.showToast({
          title: "参数错误",
          icon: "none"
        });
        setTimeout(() => {
          common_vendor.index.navigateBack();
        }, 1500);
      }
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.t(bookInfo.value.name),
        b: common_vendor.o(editBook),
        c: common_vendor.o(startStudy),
        d: common_vendor.t(bookInfo.value.description),
        e: common_vendor.t(bookInfo.value.words.length),
        f: common_vendor.f(bookInfo.value.words, (word, k0, i0) => {
          return {
            a: common_vendor.t(word.word),
            b: common_vendor.t(word.pronunciation),
            c: common_vendor.t(word.meaning),
            d: common_vendor.f(word.tags, (tag, k1, i1) => {
              return {
                a: common_vendor.t(tag),
                b: tag
              };
            }),
            e: word.id,
            f: common_vendor.o(($event) => showWordDetail(word), word.id)
          };
        })
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-ac357be7"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/word/bookDetail/index.js.map
