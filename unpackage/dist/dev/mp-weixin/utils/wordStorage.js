"use strict";
const common_vendor = require("../common/vendor.js");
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
class WordStorage {
  constructor() {
    this.wordsData = wordsData;
  }
  // 保存单词本数据到 JSON 文件（模拟，实际在小程序中会同步到本地存储）
  async saveBooks(books2) {
    try {
      this.wordsData.books = books2;
      const booksData = {
        books: books2,
        updateTime: (/* @__PURE__ */ new Date()).toISOString()
      };
      common_vendor.index.setStorageSync("words_json_data", JSON.stringify(this.wordsData));
      common_vendor.index.__f__("log", "at utils/wordStorage.js:20", "单词本数据保存成功:", booksData);
      return true;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:23", "保存单词本数据失败:", error);
      return false;
    }
  }
  // 加载单词本数据
  async loadBooks() {
    try {
      const storedData = common_vendor.index.getStorageSync("words_json_data");
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        this.wordsData = parsedData;
        common_vendor.index.__f__("log", "at utils/wordStorage.js:36", "从本地存储加载单词本数据:", parsedData);
        return parsedData.books || [];
      }
      common_vendor.index.__f__("log", "at utils/wordStorage.js:41", "使用默认单词本数据:", this.wordsData);
      return this.wordsData.books || [];
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:44", "加载单词本数据失败:", error);
      return [];
    }
  }
  // 添加单词本
  async addBook(bookData) {
    try {
      const books2 = await this.loadBooks();
      const newBook = {
        id: `book_${Date.now()}`,
        name: bookData.name,
        description: bookData.description,
        createTime: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
        words: []
      };
      books2.push(newBook);
      const success = await this.saveBooks(books2);
      return success ? newBook : null;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:64", "添加单词本失败:", error);
      return null;
    }
  }
  // 更新单词本
  async updateBook(bookId, bookData) {
    try {
      const books2 = await this.loadBooks();
      const bookIndex = books2.findIndex((book) => book.id === bookId);
      if (bookIndex !== -1) {
        books2[bookIndex] = {
          ...books2[bookIndex],
          name: bookData.name,
          description: bookData.description
        };
        const success = await this.saveBooks(books2);
        return success ? books2[bookIndex] : null;
      }
      return null;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:85", "更新单词本失败:", error);
      return null;
    }
  }
  // 删除单词本
  async deleteBook(bookId) {
    try {
      const books2 = await this.loadBooks();
      const filteredBooks = books2.filter((book) => book.id !== bookId);
      return await this.saveBooks(filteredBooks);
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:97", "删除单词本失败:", error);
      return false;
    }
  }
  // 根据ID获取单词本
  async getBookById(bookId) {
    try {
      const books2 = await this.loadBooks();
      return books2.find((book) => book.id === bookId) || null;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:108", "获取单词本失败:", error);
      return null;
    }
  }
  // ==================== 单词操作方法 ====================
  // 添加单词到指定单词本
  async addWord(bookId, wordData) {
    var _a, _b, _c;
    try {
      const books2 = await this.loadBooks();
      const bookIndex = books2.findIndex((book) => book.id === bookId);
      if (bookIndex !== -1) {
        const newWord = {
          id: `word_${Date.now()}`,
          word: wordData.word,
          pronunciation: wordData.pronunciation || "",
          meaning: wordData.meaning,
          difficulty: wordData.difficulty || "easy",
          // 新增音频相关字段
          audioData: wordData.audioData || null,
          // 音频数据对象
          audioUrl: ((_a = wordData.audioData) == null ? void 0 : _a.url) || null,
          // 音频URL
          audioSource: ((_b = wordData.audioData) == null ? void 0 : _b.source) || null,
          // 音频来源
          voiceType: ((_c = wordData.audioData) == null ? void 0 : _c.voice) || "UK",
          // 发音类型（UK/US）
          createTime: (/* @__PURE__ */ new Date()).toISOString(),
          updateTime: (/* @__PURE__ */ new Date()).toISOString()
        };
        if (!books2[bookIndex].words) {
          books2[bookIndex].words = [];
        }
        books2[bookIndex].words.push(newWord);
        const success = await this.saveBooks(books2);
        return success ? newWord : null;
      }
      return null;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:144", "添加单词失败:", error);
      return null;
    }
  }
  // 更新单词
  async updateWord(bookId, wordId, wordData) {
    var _a, _b, _c;
    try {
      const books2 = await this.loadBooks();
      const bookIndex = books2.findIndex((book) => book.id === bookId);
      if (bookIndex !== -1 && books2[bookIndex].words) {
        const wordIndex = books2[bookIndex].words.findIndex(
          (word) => word.id === wordId
        );
        if (wordIndex !== -1) {
          const originalWord = books2[bookIndex].words[wordIndex];
          books2[bookIndex].words[wordIndex] = {
            ...originalWord,
            word: wordData.word,
            pronunciation: wordData.pronunciation || "",
            meaning: wordData.meaning,
            difficulty: wordData.difficulty || "easy",
            // 更新音频相关字段
            audioData: wordData.audioData !== void 0 ? wordData.audioData : originalWord.audioData,
            audioUrl: ((_a = wordData.audioData) == null ? void 0 : _a.url) || originalWord.audioUrl,
            audioSource: ((_b = wordData.audioData) == null ? void 0 : _b.source) || originalWord.audioSource,
            voiceType: ((_c = wordData.audioData) == null ? void 0 : _c.voice) || originalWord.voiceType || "UK",
            updateTime: (/* @__PURE__ */ new Date()).toISOString()
          };
          const success = await this.saveBooks(books2);
          return success ? books2[bookIndex].words[wordIndex] : null;
        }
      }
      return null;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:179", "更新单词失败:", error);
      return null;
    }
  }
  // 删除单词
  async deleteWord(bookId, wordId) {
    try {
      const books2 = await this.loadBooks();
      const bookIndex = books2.findIndex((book) => book.id === bookId);
      if (bookIndex !== -1 && books2[bookIndex].words) {
        books2[bookIndex].words = books2[bookIndex].words.filter(
          (word) => word.id !== wordId
        );
        return await this.saveBooks(books2);
      }
      return false;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:197", "删除单词失败:", error);
      return false;
    }
  }
  // 根据ID获取单词
  async getWordById(bookId, wordId) {
    try {
      const book = await this.getBookById(bookId);
      if (book && book.words) {
        return book.words.find((word) => word.id === wordId) || null;
      }
      return null;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:211", "获取单词失败:", error);
      return null;
    }
  }
  // 获取单词本中的所有单词
  async getWordsByBookId(bookId) {
    try {
      const book = await this.getBookById(bookId);
      return book ? book.words || [] : [];
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:222", "获取单词列表失败:", error);
      return [];
    }
  }
  // ==================== 音频相关方法 ====================
  // 为单词添加音频数据
  async addAudioToWord(bookId, wordId, audioData) {
    try {
      const books2 = await this.loadBooks();
      const bookIndex = books2.findIndex((book) => book.id === bookId);
      if (bookIndex !== -1 && books2[bookIndex].words) {
        const wordIndex = books2[bookIndex].words.findIndex(
          (word) => word.id === wordId
        );
        if (wordIndex !== -1) {
          books2[bookIndex].words[wordIndex] = {
            ...books2[bookIndex].words[wordIndex],
            audioData,
            audioUrl: audioData.url,
            audioSource: audioData.source,
            voiceType: audioData.voice || "UK",
            updateTime: (/* @__PURE__ */ new Date()).toISOString()
          };
          const success = await this.saveBooks(books2);
          return success ? books2[bookIndex].words[wordIndex] : null;
        }
      }
      return null;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:253", "添加音频数据失败:", error);
      return null;
    }
  }
  // 批量为单词添加音频数据
  async batchAddAudio(bookId, wordAudioMap) {
    try {
      const books2 = await this.loadBooks();
      const bookIndex = books2.findIndex((book) => book.id === bookId);
      if (bookIndex !== -1 && books2[bookIndex].words) {
        let updatedCount = 0;
        books2[bookIndex].words.forEach((word, index) => {
          if (wordAudioMap.has(word.word)) {
            const audioData = wordAudioMap.get(word.word);
            books2[bookIndex].words[index] = {
              ...word,
              audioData,
              audioUrl: audioData.url,
              audioSource: audioData.source,
              voiceType: audioData.voice || "UK",
              updateTime: (/* @__PURE__ */ new Date()).toISOString()
            };
            updatedCount++;
          }
        });
        if (updatedCount > 0) {
          const success = await this.saveBooks(books2);
          return success ? updatedCount : 0;
        }
      }
      return 0;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:288", "批量添加音频数据失败:", error);
      return 0;
    }
  }
  // 获取没有音频数据的单词列表
  async getWordsWithoutAudio(bookId) {
    try {
      const words = await this.getWordsByBookId(bookId);
      return words.filter((word) => !word.audioUrl && !word.audioData);
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:299", "获取无音频单词列表失败:", error);
      return [];
    }
  }
  // 清理无效的音频数据
  async cleanInvalidAudio(bookId) {
    try {
      const books2 = await this.loadBooks();
      const bookIndex = books2.findIndex((book) => book.id === bookId);
      if (bookIndex !== -1 && books2[bookIndex].words) {
        let cleanedCount = 0;
        books2[bookIndex].words.forEach((word, index) => {
          if (word.audioUrl && !word.audioData) {
            books2[bookIndex].words[index] = {
              ...word,
              audioUrl: null,
              audioSource: null,
              updateTime: (/* @__PURE__ */ new Date()).toISOString()
            };
            cleanedCount++;
          }
        });
        if (cleanedCount > 0) {
          const success = await this.saveBooks(books2);
          return success ? cleanedCount : 0;
        }
      }
      return 0;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:332", "清理无效音频数据失败:", error);
      return 0;
    }
  }
  // 获取音频统计信息
  async getAudioStats(bookId) {
    try {
      const words = await this.getWordsByBookId(bookId);
      const total = words.length;
      const withAudio = words.filter((word) => word.audioUrl && word.audioData).length;
      const withoutAudio = total - withAudio;
      const sourceStats = {};
      words.forEach((word) => {
        if (word.audioSource) {
          sourceStats[word.audioSource] = (sourceStats[word.audioSource] || 0) + 1;
        }
      });
      const voiceStats = {};
      words.forEach((word) => {
        if (word.voiceType) {
          voiceStats[word.voiceType] = (voiceStats[word.voiceType] || 0) + 1;
        }
      });
      return {
        total,
        withAudio,
        withoutAudio,
        percentage: total > 0 ? Math.round(withAudio / total * 100) : 0,
        sourceStats,
        voiceStats
      };
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/wordStorage.js:370", "获取音频统计信息失败:", error);
      return {
        total: 0,
        withAudio: 0,
        withoutAudio: 0,
        percentage: 0,
        sourceStats: {},
        voiceStats: {}
      };
    }
  }
}
const wordStorage = new WordStorage();
exports.wordStorage = wordStorage;
//# sourceMappingURL=../../.sourcemap/mp-weixin/utils/wordStorage.js.map
