"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_wordStorage = require("../../../utils/wordStorage.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const formData = common_vendor.ref({
      name: "",
      description: ""
    });
    const isEdit = common_vendor.ref(false);
    const bookId = common_vendor.ref("");
    common_vendor.onLoad((options) => {
      if (options.id) {
        isEdit.value = true;
        bookId.value = options.id;
        loadBookData();
      }
    });
    const loadBookData = async () => {
      try {
        const book = await utils_wordStorage.wordStorage.getBookById(bookId.value);
        if (book) {
          formData.value.name = book.name;
          formData.value.description = book.description;
        } else {
          common_vendor.index.showToast({
            title: "单词本不存在",
            icon: "none"
          });
          common_vendor.index.navigateBack();
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/word/addBook/index.vue:75", "加载单词本数据失败:", error);
        common_vendor.index.showToast({
          title: "加载失败",
          icon: "none"
        });
      }
    };
    const onSave = async () => {
      if (!formData.value.name.trim()) {
        common_vendor.index.showToast({
          title: "请输入单词本名称",
          icon: "none"
        });
        return;
      }
      try {
        let result;
        if (isEdit.value) {
          result = await utils_wordStorage.wordStorage.updateBook(bookId.value, formData.value);
        } else {
          result = await utils_wordStorage.wordStorage.addBook(formData.value);
        }
        if (result) {
          common_vendor.index.showToast({
            title: isEdit.value ? "保存成功" : "创建成功",
            icon: "success"
          });
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 1500);
        } else {
          common_vendor.index.showToast({
            title: isEdit.value ? "保存失败" : "创建失败",
            icon: "none"
          });
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/word/addBook/index.vue:116", "保存单词本失败:", error);
        common_vendor.index.showToast({
          title: "操作失败",
          icon: "none"
        });
      }
    };
    const onCancel = () => {
      common_vendor.index.navigateBack();
    };
    return (_ctx, _cache) => {
      return {
        a: common_vendor.t(isEdit.value ? "编辑单词本" : "添加单词本"),
        b: formData.value.name,
        c: common_vendor.o(($event) => formData.value.name = $event.detail.value),
        d: formData.value.description,
        e: common_vendor.o(($event) => formData.value.description = $event.detail.value),
        f: common_vendor.o(onCancel),
        g: common_vendor.t(isEdit.value ? "保存" : "创建"),
        h: common_vendor.o(onSave),
        i: !formData.value.name.trim()
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-f53d230e"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/word/addBook/index.js.map
