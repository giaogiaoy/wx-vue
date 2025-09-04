"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_wordStorage = require("../../../utils/wordStorage.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const books = common_vendor.ref([]);
    const loadBooks = async () => {
      try {
        books.value = await utils_wordStorage.wordStorage.loadBooks();
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/word/bookList/index.vue:47", "加载单词本数据失败:", error);
        books.value = [];
      }
    };
    const addBook = () => {
      common_vendor.index.navigateTo({
        url: "/pages/word/addBook/index"
      });
    };
    const editBook = (book) => {
      common_vendor.index.navigateTo({
        url: `/pages/word/addBook/index?id=${book.id}`
      });
    };
    const deleteBook = (bookId) => {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这个单词本吗？",
        success: async (res) => {
          if (res.confirm) {
            try {
              const success = await utils_wordStorage.wordStorage.deleteBook(bookId);
              if (success) {
                await loadBooks();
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
              common_vendor.index.__f__("error", "at pages/word/bookList/index.vue:88", "删除单词本失败:", error);
              common_vendor.index.showToast({
                title: "删除失败，请重试",
                icon: "none"
              });
            }
          }
        }
      });
    };
    const goToBookDetail = (book) => {
      common_vendor.index.navigateTo({
        url: `/pages/word/bookDetail/index?bookId=${book.id}`
      });
    };
    common_vendor.onMounted(() => {
      loadBooks();
    });
    common_vendor.onShow(() => {
      loadBooks();
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(addBook),
        b: common_vendor.f(books.value, (book, k0, i0) => {
          return {
            a: common_vendor.t(book.name),
            b: common_vendor.t(book.description),
            c: common_vendor.t(book.words.length),
            d: common_vendor.o(($event) => editBook(book), book.id),
            e: common_vendor.o(($event) => deleteBook(book.id), book.id),
            f: book.id,
            g: common_vendor.o(($event) => goToBookDetail(book), book.id)
          };
        }),
        c: books.value.length === 0
      }, books.value.length === 0 ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-cb5d6c4c"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/word/bookList/index.js.map
