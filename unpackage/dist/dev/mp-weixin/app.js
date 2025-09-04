"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
if (!Math) {
  "./pages/home/index.js";
  "./pages/addHabit/index.js";
  "./pages/word/index.js";
  "./pages/my/index.js";
  "./pages/word/bookList/index.js";
  "./pages/word/addBook/index.js";
  "./pages/word/bookDetail/index.js";
  "./pages/word/addWord/index.js";
}
const pages = [
  {
    path: "pages/index/index",
    style: {
      navigationBarTitleText: "uni-app"
    }
  }
];
const globalStyle = {
  navigationBarTextStyle: "black",
  navigationBarTitleText: "uni-app",
  navigationBarBackgroundColor: "#F8F8F8",
  backgroundColor: "#F8F8F8"
};
const uniIdRouter = {};
const App = {
  pages,
  globalStyle,
  uniIdRouter
};
function createApp() {
  const app = common_vendor.createSSRApp(App);
  return {
    app
  };
}
createApp().app.mount("#app");
exports.createApp = createApp;
//# sourceMappingURL=../.sourcemap/mp-weixin/app.js.map
