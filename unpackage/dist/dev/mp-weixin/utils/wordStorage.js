"use strict";
const common_vendor = require("../common/vendor.js");
class WordStorage {
  constructor() {
    this.storageKey = "wordbooks";
  }
  // 保存单词本数据
  async saveBooks(books) {
    try {
      const booksData = {
        books,
        updateTime: (/* @__PURE__ */ new Date()).toISOString()
      };
      common_vendor.index.setStorageSync(this.storageKey, JSON.stringify(booksData));
      common_vendor.index.__f__("log", "at utils/wordStorage.js:15", "单词本数据保存成功:", booksData);
      return true;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:18", "保存单词本数据失败:", error);
      return false;
    }
  }
  // 加载单词本数据
  async loadBooks() {
    try {
      const storedData = common_vendor.index.getStorageSync(this.storageKey);
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        common_vendor.index.__f__("log", "at utils/wordStorage.js:30", "从本地存储加载单词本数据:", parsedData);
        return parsedData.books || [];
      }
      const defaultBooks = await this.loadDefaultBooks();
      await this.saveBooks(defaultBooks);
      return defaultBooks;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:39", "加载单词本数据失败:", error);
      return [];
    }
  }
  // 加载默认单词本数据
  async loadDefaultBooks() {
    try {
      return [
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
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:80", "加载默认单词本数据失败:", error);
      return [];
    }
  }
  // 添加单词本
  async addBook(bookData) {
    try {
      const books = await this.loadBooks();
      const newBook = {
        id: `book_${Date.now()}`,
        name: bookData.name,
        description: bookData.description,
        createTime: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
        words: []
      };
      books.push(newBook);
      const success = await this.saveBooks(books);
      return success ? newBook : null;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:100", "添加单词本失败:", error);
      return null;
    }
  }
  // 更新单词本
  async updateBook(bookId, bookData) {
    try {
      const books = await this.loadBooks();
      const bookIndex = books.findIndex((book) => book.id === bookId);
      if (bookIndex !== -1) {
        books[bookIndex] = {
          ...books[bookIndex],
          name: bookData.name,
          description: bookData.description
        };
        const success = await this.saveBooks(books);
        return success ? books[bookIndex] : null;
      }
      return null;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:121", "更新单词本失败:", error);
      return null;
    }
  }
  // 删除单词本
  async deleteBook(bookId) {
    try {
      const books = await this.loadBooks();
      const filteredBooks = books.filter((book) => book.id !== bookId);
      return await this.saveBooks(filteredBooks);
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:133", "删除单词本失败:", error);
      return false;
    }
  }
  // 根据ID获取单词本
  async getBookById(bookId) {
    try {
      const books = await this.loadBooks();
      return books.find((book) => book.id === bookId) || null;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:144", "获取单词本失败:", error);
      return null;
    }
  }
}
const wordStorage = new WordStorage();
exports.wordStorage = wordStorage;
//# sourceMappingURL=../../.sourcemap/mp-weixin/utils/wordStorage.js.map
