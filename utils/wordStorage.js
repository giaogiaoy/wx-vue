// 单词本数据存储工具 - 直接操作 words.json 文件
import wordsData from "@/data/words.json";

export class WordStorage {
  constructor() {
    this.wordsData = wordsData;
  }

  // 保存单词本数据到 JSON 文件（模拟，实际在小程序中会同步到本地存储）
  async saveBooks(books) {
    try {
      this.wordsData.books = books;
      // 在实际项目中，这里应该写入到 words.json 文件
      // 但在小程序环境中，我们使用本地存储来模拟文件操作
      const booksData = {
        books: books,
        updateTime: new Date().toISOString(),
      };
      uni.setStorageSync("words_json_data", JSON.stringify(this.wordsData));
      console.log("单词本数据保存成功:", booksData);
      return true;
    } catch (error) {
      console.error("保存单词本数据失败:", error);
      return false;
    }
  }

  // 加载单词本数据
  async loadBooks() {
    try {
      // 先尝试从本地存储加载（模拟从 words.json 读取）
      const storedData = uni.getStorageSync("words_json_data");
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        this.wordsData = parsedData;
        console.log("从本地存储加载单词本数据:", parsedData);
        return parsedData.books || [];
      }

      // 如果本地存储没有数据，使用 words.json 中的默认数据
      console.log("使用默认单词本数据:", this.wordsData);
      return this.wordsData.books || [];
    } catch (error) {
      console.error("加载单词本数据失败:", error);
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
        createTime: new Date().toISOString().split("T")[0],
        words: [],
      };
      books.push(newBook);
      const success = await this.saveBooks(books);
      return success ? newBook : null;
    } catch (error) {
      console.error("添加单词本失败:", error);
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
          description: bookData.description,
        };
        const success = await this.saveBooks(books);
        return success ? books[bookIndex] : null;
      }
      return null;
    } catch (error) {
      console.error("更新单词本失败:", error);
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
      console.error("删除单词本失败:", error);
      return false;
    }
  }

  // 根据ID获取单词本
  async getBookById(bookId) {
    try {
      const books = await this.loadBooks();
      return books.find((book) => book.id === bookId) || null;
    } catch (error) {
      console.error("获取单词本失败:", error);
      return null;
    }
  }

  // ==================== 单词操作方法 ====================

  // 添加单词到指定单词本
  async addWord(bookId, wordData) {
    try {
      const books = await this.loadBooks();
      const bookIndex = books.findIndex((book) => book.id === bookId);
      if (bookIndex !== -1) {
        const newWord = {
          id: `word_${Date.now()}`,
          word: wordData.word,
          pronunciation: wordData.pronunciation || "",
          meaning: wordData.meaning,
          difficulty: wordData.difficulty || "easy",
          // 新增音频相关字段
          audioData: wordData.audioData || null, // 音频数据对象
          audioUrl: wordData.audioData?.url || null, // 音频URL
          audioSource: wordData.audioData?.source || null, // 音频来源
          voiceType: wordData.audioData?.voice || 'UK', // 发音类型（UK/US）
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString(),
        };
        if (!books[bookIndex].words) {
          books[bookIndex].words = [];
        }
        books[bookIndex].words.push(newWord);
        const success = await this.saveBooks(books);
        return success ? newWord : null;
      }
      return null;
    } catch (error) {
      console.error("添加单词失败:", error);
      return null;
    }
  }

  // 更新单词
  async updateWord(bookId, wordId, wordData) {
    try {
      const books = await this.loadBooks();
      const bookIndex = books.findIndex((book) => book.id === bookId);
      if (bookIndex !== -1 && books[bookIndex].words) {
        const wordIndex = books[bookIndex].words.findIndex(
          (word) => word.id === wordId
        );
        if (wordIndex !== -1) {
          const originalWord = books[bookIndex].words[wordIndex];
          books[bookIndex].words[wordIndex] = {
            ...originalWord,
            word: wordData.word,
            pronunciation: wordData.pronunciation || "",
            meaning: wordData.meaning,
            difficulty: wordData.difficulty || "easy",
            // 更新音频相关字段
            audioData: wordData.audioData !== undefined ? wordData.audioData : originalWord.audioData,
            audioUrl: wordData.audioData?.url || originalWord.audioUrl,
            audioSource: wordData.audioData?.source || originalWord.audioSource,
            voiceType: wordData.audioData?.voice || originalWord.voiceType || 'UK',
            updateTime: new Date().toISOString(),
          };
          const success = await this.saveBooks(books);
          return success ? books[bookIndex].words[wordIndex] : null;
        }
      }
      return null;
    } catch (error) {
      console.error("更新单词失败:", error);
      return null;
    }
  }

  // 删除单词
  async deleteWord(bookId, wordId) {
    try {
      const books = await this.loadBooks();
      const bookIndex = books.findIndex((book) => book.id === bookId);
      if (bookIndex !== -1 && books[bookIndex].words) {
        books[bookIndex].words = books[bookIndex].words.filter(
          (word) => word.id !== wordId
        );
        return await this.saveBooks(books);
      }
      return false;
    } catch (error) {
      console.error("删除单词失败:", error);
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
      console.error("获取单词失败:", error);
      return null;
    }
  }

  // 获取单词本中的所有单词
  async getWordsByBookId(bookId) {
    try {
      const book = await this.getBookById(bookId);
      return book ? book.words || [] : [];
    } catch (error) {
      console.error("获取单词列表失败:", error);
      return [];
    }
  }

  // ==================== 音频相关方法 ====================

  // 为单词添加音频数据
  async addAudioToWord(bookId, wordId, audioData) {
    try {
      const books = await this.loadBooks();
      const bookIndex = books.findIndex((book) => book.id === bookId);
      if (bookIndex !== -1 && books[bookIndex].words) {
        const wordIndex = books[bookIndex].words.findIndex(
          (word) => word.id === wordId
        );
        if (wordIndex !== -1) {
          books[bookIndex].words[wordIndex] = {
            ...books[bookIndex].words[wordIndex],
            audioData: audioData,
            audioUrl: audioData.url,
            audioSource: audioData.source,
            voiceType: audioData.voice || 'UK',
            updateTime: new Date().toISOString(),
          };
          const success = await this.saveBooks(books);
          return success ? books[bookIndex].words[wordIndex] : null;
        }
      }
      return null;
    } catch (error) {
      console.error("添加音频数据失败:", error);
      return null;
    }
  }

  // 批量为单词添加音频数据
  async batchAddAudio(bookId, wordAudioMap) {
    try {
      const books = await this.loadBooks();
      const bookIndex = books.findIndex((book) => book.id === bookId);
      if (bookIndex !== -1 && books[bookIndex].words) {
        let updatedCount = 0;
        
        books[bookIndex].words.forEach((word, index) => {
          if (wordAudioMap.has(word.word)) {
            const audioData = wordAudioMap.get(word.word);
            books[bookIndex].words[index] = {
              ...word,
              audioData: audioData,
              audioUrl: audioData.url,
              audioSource: audioData.source,
              voiceType: audioData.voice || 'UK',
              updateTime: new Date().toISOString(),
            };
            updatedCount++;
          }
        });

        if (updatedCount > 0) {
          const success = await this.saveBooks(books);
          return success ? updatedCount : 0;
        }
      }
      return 0;
    } catch (error) {
      console.error("批量添加音频数据失败:", error);
      return 0;
    }
  }

  // 获取没有音频数据的单词列表
  async getWordsWithoutAudio(bookId) {
    try {
      const words = await this.getWordsByBookId(bookId);
      return words.filter(word => !word.audioUrl && !word.audioData);
    } catch (error) {
      console.error("获取无音频单词列表失败:", error);
      return [];
    }
  }

  // 清理无效的音频数据
  async cleanInvalidAudio(bookId) {
    try {
      const books = await this.loadBooks();
      const bookIndex = books.findIndex((book) => book.id === bookId);
      if (bookIndex !== -1 && books[bookIndex].words) {
        let cleanedCount = 0;
        
        books[bookIndex].words.forEach((word, index) => {
          if (word.audioUrl && !word.audioData) {
            // 清理只有URL但没有完整音频数据的记录
            books[bookIndex].words[index] = {
              ...word,
              audioUrl: null,
              audioSource: null,
              updateTime: new Date().toISOString(),
            };
            cleanedCount++;
          }
        });

        if (cleanedCount > 0) {
          const success = await this.saveBooks(books);
          return success ? cleanedCount : 0;
        }
      }
      return 0;
    } catch (error) {
      console.error("清理无效音频数据失败:", error);
      return 0;
    }
  }

  // 获取音频统计信息
  async getAudioStats(bookId) {
    try {
      const words = await this.getWordsByBookId(bookId);
      const total = words.length;
      const withAudio = words.filter(word => word.audioUrl && word.audioData).length;
      const withoutAudio = total - withAudio;
      
      // 按音频来源分组统计
      const sourceStats = {};
      words.forEach(word => {
        if (word.audioSource) {
          sourceStats[word.audioSource] = (sourceStats[word.audioSource] || 0) + 1;
        }
      });

      // 按发音类型分组统计
      const voiceStats = {};
      words.forEach(word => {
        if (word.voiceType) {
          voiceStats[word.voiceType] = (voiceStats[word.voiceType] || 0) + 1;
        }
      });

      return {
        total,
        withAudio,
        withoutAudio,
        percentage: total > 0 ? Math.round((withAudio / total) * 100) : 0,
        sourceStats,
        voiceStats
      };
    } catch (error) {
      console.error("获取音频统计信息失败:", error);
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

// 创建单例实例
export const wordStorage = new WordStorage();
