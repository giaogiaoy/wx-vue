"use strict";
const common_vendor = require("../../../common/vendor.js");
const books = [
  {
    id: "book_001",
    name: "基础词汇",
    description: "日常基础英语单词",
    createTime: "2024-01-01",
    words: [
      {
        id: "word_001",
        word: "hello",
        pronunciation: "həˈloʊ",
        meaning: "你好，问候",
        difficulty: "easy"
      },
      {
        id: "word_002",
        word: "world",
        pronunciation: "wɜːrld",
        meaning: "世界",
        difficulty: "easy"
      },
      {
        id: "word_003",
        word: "learn",
        pronunciation: "lɜːrn",
        meaning: "学习",
        difficulty: "easy"
      }
    ]
  }
];
const wordsData = {
  books
};
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const isEdit = common_vendor.ref(false);
    const bookId = common_vendor.ref("");
    const bookForm = common_vendor.ref({
      name: "",
      description: "",
      words: []
    });
    const addWord = () => {
      bookForm.value.words.push({
        id: `word_${Date.now()}`,
        word: "",
        pronunciation: "",
        meaning: "",
        example: "",
        difficulty: "easy",
        tags: []
      });
    };
    const editWord = (index) => {
      common_vendor.index.showToast({
        title: "点击输入框编辑",
        icon: "none"
      });
    };
    const deleteWord = (index) => {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这个单词吗？",
        success: (res) => {
          if (res.confirm) {
            bookForm.value.words.splice(index, 1);
          }
        }
      });
    };
    const saveBook = () => {
      if (!bookForm.value.name.trim()) {
        common_vendor.index.showToast({
          title: "请输入单词本名称",
          icon: "none"
        });
        return;
      }
      if (bookForm.value.words.length === 0) {
        common_vendor.index.showToast({
          title: "请至少添加一个单词",
          icon: "none"
        });
        return;
      }
      const validWords = bookForm.value.words.filter(
        (word) => word.word.trim() && word.meaning.trim()
      );
      if (validWords.length === 0) {
        common_vendor.index.showToast({
          title: "请填写完整的单词信息",
          icon: "none"
        });
        return;
      }
      bookForm.value.words = validWords;
      common_vendor.index.showToast({
        title: isEdit.value ? "更新成功" : "创建成功",
        icon: "success"
      });
      setTimeout(() => {
        common_vendor.index.navigateBack();
      }, 1500);
    };
    const cancel = () => {
      common_vendor.index.navigateBack();
    };
    const loadBookData = (id) => {
      try {
        const data = wordsData;
        const book = data.books.find((b) => b.id === id);
        if (book) {
          bookForm.value = {
            name: book.name,
            description: book.description,
            words: [...book.words]
          };
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/word/addBook/index.vue:195", "加载单词本数据失败:", error);
      }
    };
    common_vendor.onMounted(() => {
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const options = currentPage.options;
      if (options.id) {
        isEdit.value = true;
        bookId.value = options.id;
        loadBookData(options.id);
      }
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.t(isEdit.value ? "编辑单词本" : "添加单词本"),
        b: bookForm.value.name,
        c: common_vendor.o(($event) => bookForm.value.name = $event.detail.value),
        d: bookForm.value.description,
        e: common_vendor.o(($event) => bookForm.value.description = $event.detail.value),
        f: common_vendor.o(addWord),
        g: common_vendor.f(bookForm.value.words, (word, index, i0) => {
          return {
            a: word.word,
            b: common_vendor.o(($event) => word.word = $event.detail.value, index),
            c: word.pronunciation,
            d: common_vendor.o(($event) => word.pronunciation = $event.detail.value, index),
            e: word.meaning,
            f: common_vendor.o(($event) => word.meaning = $event.detail.value, index),
            g: word.example,
            h: common_vendor.o(($event) => word.example = $event.detail.value, index),
            i: common_vendor.o(($event) => editWord(), index),
            j: common_vendor.o(($event) => deleteWord(index), index),
            k: index
          };
        }),
        h: bookForm.value.words.length === 0
      }, bookForm.value.words.length === 0 ? {} : {}, {
        i: common_vendor.o(cancel),
        j: common_vendor.o(saveBook)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-f53d230e"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/word/addBook/index.js.map
