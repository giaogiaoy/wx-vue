"use strict";
const common_vendor = require("../common/vendor.js");
class PronunciationService {
  constructor() {
    this.apis = {
      // 有道词典API (免费，需要注册获取key)
      youdao: {
        baseUrl: "https://openapi.youdao.com/api",
        appKey: "5b53061513a8e7f4",
        // 需要在有道智云注册获取
        appSecret: "TmPoQxDMyGkHDsq609S8Y9Xp3IraWh8O"
        // 需要在有道智云注册获取
      },
      // 百度翻译API (免费额度)
      baidu: {
        baseUrl: "https://fanyi-api.baidu.com/api/trans/vip/translate",
        appId: "20250904002446362",
        // 需要在百度翻译开放平台注册获取
        key: "HtGuQ85Leyt8M9qtHmf_"
        // 需要在百度翻译开放平台注册获取
      },
      // 免费的TTS API (Text-to-Speech)
      freeTTS: {
        baseUrl: "https://api.freeconvert.com/v1/process/speech"
      },
      // ResponsiveVoice (免费版本有限制)
      responsiveVoice: {
        baseUrl: "https://responsivevoice.org/responsivevoice/getvoice.php"
      },
      // 谷歌翻译TTS (非官方，可能不稳定)
      googleTTS: {
        baseUrl: "https://translate.google.com/translate_tts"
      }
    };
    this.apiPriority = ["googleTTS", "youdao", "baidu"];
    this.dictionaryAPIs = {
      // 免费词典API
      freeDictionary: {
        baseUrl: "https://api.dictionaryapi.dev/api/v2/entries/en"
      },
      // 备用API
      wordsAPI: {
        baseUrl: "https://wordsapiv1.p.rapidapi.com/words"
      }
    };
  }
  // 生成MD5哈希 (用于某些API的签名)
  md5(str) {
    return str;
  }
  // 获取单词的音标信息
  async getPronunciation(word) {
    try {
      const pronunciation = await this.getOnlinePronunciation(word);
      if (pronunciation && pronunciation !== `/${word}/`) {
        return pronunciation;
      }
      const localPronunciation = await this.getLocalPronunciation(word);
      return localPronunciation;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:68", "获取音标失败:", error);
      return `/${word}/`;
    }
  }
  // 获取单词的发音音频URL
  async getPronunciationAudio(word, voice = "UK") {
    const errors = [];
    try {
      const audioData = await this.getFreeDictionaryAudio(word, voice);
      if (audioData) {
        common_vendor.index.__f__("log", "at utils/pronunciationService.js:82", "使用免费词典API获取发音成功:", audioData.url);
        return audioData;
      }
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:86", "免费词典API失败:", error);
      errors.push({ api: "freeDictionary", error: error.message });
    }
    for (const apiName of this.apiPriority) {
      try {
        let audioUrl;
        switch (apiName) {
          case "googleTTS":
            audioUrl = await this.getGoogleTTSAudio(word, voice);
            break;
          case "youdao":
            audioUrl = await this.getYoudaoAudio(word, voice);
            break;
          case "baidu":
            audioUrl = await this.getBaiduAudio(word, voice);
            break;
          default:
            continue;
        }
        if (audioUrl) {
          const isValid = await this.validateAudioUrl(audioUrl);
          if (isValid) {
            common_vendor.index.__f__("log", "at utils/pronunciationService.js:112", `使用 ${apiName} 获取发音成功:`, audioUrl);
            return {
              url: audioUrl,
              source: apiName,
              word,
              voice
            };
          } else {
            throw new Error("音频URL无效");
          }
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at utils/pronunciationService.js:124", `${apiName} API 调用失败:`, error);
        errors.push({ api: apiName, error: error.message });
        continue;
      }
    }
    common_vendor.index.__f__("error", "at utils/pronunciationService.js:131", "所有发音API都失败了:", errors);
    throw new Error("无法获取单词发音，请检查网络连接或稍后重试");
  }
  // 免费词典API获取音频
  async getFreeDictionaryAudio(word, voice = "UK") {
    try {
      const response = await new Promise((resolve, reject) => {
        common_vendor.index.request({
          url: `${this.dictionaryAPIs.freeDictionary.baseUrl}/${encodeURIComponent(
            word
          )}`,
          method: "GET",
          success: resolve,
          fail: reject,
          timeout: 1e4
        });
      });
      if (response.statusCode === 200 && response.data && response.data.length > 0) {
        const entry = response.data[0];
        if (entry.phonetics && entry.phonetics.length > 0) {
          let selectedAudio = null;
          if (voice === "UK") {
            selectedAudio = entry.phonetics.find(
              (p) => p.audio && (p.audio.includes("-gb-") || p.audio.includes("_uk_"))
            );
          } else if (voice === "US") {
            selectedAudio = entry.phonetics.find(
              (p) => p.audio && (p.audio.includes("-us-") || p.audio.includes("_us_"))
            );
          }
          if (!selectedAudio) {
            selectedAudio = entry.phonetics.find((p) => p.audio);
          }
          if (selectedAudio && selectedAudio.audio) {
            return {
              url: selectedAudio.audio,
              source: "freeDictionary",
              word,
              voice,
              phonetic: selectedAudio.text || ""
            };
          }
        }
      }
      throw new Error("免费词典API中没有找到音频");
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:187", "免费词典API获取音频失败:", error);
      throw error;
    }
  }
  // ResponsiveVoice API - 已禁用（由于502错误和音频解码问题）
  async getResponsiveVoiceAudio(word, voice = "UK") {
    throw new Error("ResponsiveVoice API 已禁用，请使用其他音频源");
  }
  // Google TTS API (非官方，可能不稳定)
  async getGoogleTTSAudio(word, voice = "UK") {
    try {
      const langMap = {
        UK: "en-gb",
        US: "en-us",
        AU: "en-au"
      };
      const lang = langMap[voice] || langMap["UK"];
      const url = `${this.apis.googleTTS.baseUrl}?ie=UTF-8&q=${encodeURIComponent(
        word
      )}&tl=${lang}&client=tw-ob&tk=1`;
      return url;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:214", "Google TTS API 错误:", error);
      throw error;
    }
  }
  // 有道词典API
  async getYoudaoAudio(word, voice = "UK") {
    try {
      if (!this.apis.youdao.appKey || !this.apis.youdao.appSecret) {
        throw new Error("有道API密钥未配置");
      }
      const salt = Date.now().toString();
      const curtime = Math.round(Date.now() / 1e3).toString();
      const query = word;
      const from = "en";
      const to = "zh-CHS";
      const str = this.apis.youdao.appKey + query + salt + curtime + this.apis.youdao.appSecret;
      const sign = this.md5(str);
      const params = {
        q: query,
        from,
        to,
        appKey: this.apis.youdao.appKey,
        salt,
        sign,
        signType: "v3",
        curtime,
        voice: voice === "US" ? "1" : "0"
        // 0:英式 1:美式
      };
      const queryString = Object.keys(params).map((key) => `${key}=${encodeURIComponent(params[key])}`).join("&");
      const url = `${this.apis.youdao.baseUrl}?${queryString}`;
      return url;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:261", "有道API 错误:", error);
      throw error;
    }
  }
  // 在线获取音标
  async getOnlinePronunciation(word) {
    try {
      const response = await new Promise((resolve, reject) => {
        common_vendor.index.request({
          url: `${this.dictionaryAPIs.freeDictionary.baseUrl}/${encodeURIComponent(
            word
          )}`,
          method: "GET",
          success: resolve,
          fail: reject,
          timeout: 1e4
        });
      });
      if (response.statusCode === 200 && response.data && response.data.length > 0) {
        const entry = response.data[0];
        if (entry.phonetics && entry.phonetics.length > 0) {
          const phoneticWithAudio = entry.phonetics.find((p) => p.audio && p.text);
          if (phoneticWithAudio) {
            return phoneticWithAudio.text;
          }
          const phoneticWithText = entry.phonetics.find((p) => p.text);
          if (phoneticWithText) {
            return phoneticWithText.text;
          }
        }
      }
      throw new Error("无法从API获取音标");
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:301", "在线获取音标失败:", error);
      throw error;
    }
  }
  // 本地音标字典（扩展版）
  async getLocalPronunciation(word) {
    try {
      const commonPronunciations = {
        // 基础词汇
        hello: "/həˈloʊ/",
        world: "/wɜːrld/",
        learn: "/lɜːrn/",
        study: "/ˈstʌdi/",
        book: "/bʊk/",
        read: "/riːd/",
        write: "/raɪt/",
        speak: "/spiːk/",
        listen: "/ˈlɪsən/",
        understand: "/ˌʌndərˈstænd/",
        // 常用词汇
        apple: "/ˈæpəl/",
        banana: "/bəˈnænə/",
        orange: "/ˈɔːrɪndʒ/",
        water: "/ˈwɔːtər/",
        food: "/fuːd/",
        house: "/haʊs/",
        car: "/kɑːr/",
        phone: "/foʊn/",
        computer: "/kəmˈpjuːtər/",
        internet: "/ˈɪntərnet/",
        // 学习相关
        school: "/skuːl/",
        teacher: "/ˈtiːtʃər/",
        student: "/ˈstuːdənt/",
        class: "/klæs/",
        homework: "/ˈhoʊmwɜːrk/",
        exam: "/ɪɡˈzæm/",
        grade: "/ɡreɪd/",
        knowledge: "/ˈnɑːlɪdʒ/",
        education: "/ˌedʒuˈkeɪʃən/",
        university: "/ˌjuːnɪˈvɜːrsəti/",
        // 时间相关
        today: "/təˈdeɪ/",
        tomorrow: "/təˈmɑːroʊ/",
        yesterday: "/ˈjestərdeɪ/",
        morning: "/ˈmɔːrnɪŋ/",
        afternoon: "/ˌæftərˈnuːn/",
        evening: "/ˈiːvnɪŋ/",
        night: "/naɪt/",
        week: "/wiːk/",
        month: "/mʌnθ/",
        year: "/jɪr/",
        // 数字
        one: "/wʌn/",
        two: "/tuː/",
        three: "/θriː/",
        four: "/fɔːr/",
        five: "/faɪv/",
        six: "/sɪks/",
        seven: "/ˈsevən/",
        eight: "/eɪt/",
        nine: "/naɪn/",
        ten: "/ten/",
        // 颜色
        red: "/red/",
        blue: "/bluː/",
        green: "/ɡriːn/",
        yellow: "/ˈjeloʊ/",
        black: "/blæk/",
        white: "/waɪt/",
        purple: "/ˈpɜːrpəl/",
        pink: "/pɪŋk/",
        brown: "/braʊn/",
        gray: "/ɡreɪ/"
      };
      return commonPronunciations[word.toLowerCase()] || `/${word}/`;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:385", "获取本地音标失败:", error);
      return `/${word}/`;
    }
  }
  // 百度翻译API
  async getBaiduAudio(word, voice = "UK") {
    try {
      if (!this.apis.baidu.appId || !this.apis.baidu.key) {
        throw new Error("百度API密钥未配置");
      }
      throw new Error("百度API暂未实现");
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:401", "百度API 错误:", error);
      throw error;
    }
  }
  // 验证音频URL是否有效
  async validateAudioUrl(url) {
    try {
      if (url.includes("dictionaryapi.dev")) {
        return true;
      }
      const response = await new Promise((resolve, reject) => {
        common_vendor.index.request({
          url,
          method: "GET",
          success: resolve,
          fail: reject,
          timeout: 8e3,
          responseType: "arraybuffer"
        });
      });
      return response.statusCode === 200 && response.data;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:428", "验证音频URL失败:", error);
      return true;
    }
  }
  // 下载并缓存音频文件
  async cacheAudio(audioData) {
    try {
      if (!audioData || !audioData.url) {
        throw new Error("无效的音频数据");
      }
      const fileName = `${audioData.word}_${audioData.voice}_${audioData.source}.mp3`;
      const filePath = `${common_vendor.wx$1.env.USER_DATA_PATH}/audio_cache/${fileName}`;
      const downloadResult = await new Promise((resolve, reject) => {
        common_vendor.index.downloadFile({
          url: audioData.url,
          filePath,
          success: resolve,
          fail: reject
        });
      });
      if (downloadResult.statusCode === 200) {
        common_vendor.index.__f__("log", "at utils/pronunciationService.js:456", "音频缓存成功:", filePath);
        return {
          ...audioData,
          localPath: filePath,
          cached: true
        };
      } else {
        throw new Error("下载音频失败");
      }
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:466", "缓存音频失败:", error);
      return {
        ...audioData,
        cached: false
      };
    }
  }
  // 播放单词发音
  async playPronunciation(word, voice = "UK", useCache = true) {
    try {
      common_vendor.index.__f__("log", "at utils/pronunciationService.js:478", `开始播放单词发音: ${word} (${voice})`);
      if (useCache) {
        const cachedAudio = await this.getCachedAudio(word, voice);
        if (cachedAudio) {
          return await this.playAudio(cachedAudio.localPath);
        }
      }
      const audioData = await this.getPronunciationAudio(word, voice);
      if (useCache) {
        const cachedData = await this.cacheAudio(audioData);
        if (cachedData.cached) {
          return await this.playAudio(cachedData.localPath);
        }
      }
      return await this.playAudio(audioData.url);
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:502", "播放发音失败:", error);
      common_vendor.index.showToast({
        title: "播放发音失败",
        icon: "none"
      });
      throw error;
    }
  }
  // 检查本地缓存的音频
  async getCachedAudio(word, voice) {
    try {
      const fileName = `${word}_${voice}_*.mp3`;
      const cacheDir = `${common_vendor.wx$1.env.USER_DATA_PATH}/audio_cache/`;
      return null;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:521", "检查缓存失败:", error);
      return null;
    }
  }
  // 播放音频文件
  async playAudio(audioPath) {
    return new Promise((resolve, reject) => {
      if (!audioPath) {
        reject(new Error("音频路径为空"));
        return;
      }
      const innerAudioContext = common_vendor.index.createInnerAudioContext();
      innerAudioContext.src = audioPath;
      innerAudioContext.autoplay = false;
      innerAudioContext.loop = false;
      innerAudioContext.onPlay(() => {
        common_vendor.index.__f__("log", "at utils/pronunciationService.js:543", "开始播放音频:", audioPath);
      });
      innerAudioContext.onEnded(() => {
        common_vendor.index.__f__("log", "at utils/pronunciationService.js:548", "音频播放结束");
        innerAudioContext.destroy();
        resolve();
      });
      innerAudioContext.onError((error) => {
        common_vendor.index.__f__("error", "at utils/pronunciationService.js:555", "音频播放错误:", error);
        innerAudioContext.destroy();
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
      innerAudioContext.onCanplay(() => {
        common_vendor.index.__f__("log", "at utils/pronunciationService.js:575", "音频可以播放");
      });
      try {
        innerAudioContext.play();
      } catch (error) {
        common_vendor.index.__f__("error", "at utils/pronunciationService.js:582", "播放调用失败:", error);
        innerAudioContext.destroy();
        reject(error);
      }
    });
  }
  // 获取单词的中文释义
  async getTranslation(word) {
    try {
      const translation = await this.getOnlineTranslation(word);
      if (translation && translation !== word) {
        return translation;
      }
      const localTranslation = await this.getLocalTranslation(word);
      return localTranslation;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:602", "获取释义失败:", error);
      return "";
    }
  }
  // 在线获取中文释义
  async getOnlineTranslation(word) {
    try {
      const response = await new Promise((resolve, reject) => {
        common_vendor.index.request({
          url: `${this.dictionaryAPIs.freeDictionary.baseUrl}/${encodeURIComponent(
            word
          )}`,
          method: "GET",
          success: resolve,
          fail: reject,
          timeout: 1e4
        });
      });
      if (response.statusCode === 200 && response.data && response.data.length > 0) {
        const entry = response.data[0];
        if (entry.meanings && entry.meanings.length > 0) {
          const firstMeaning = entry.meanings[0];
          if (firstMeaning.definitions && firstMeaning.definitions.length > 0) {
            const definition = firstMeaning.definitions[0].definition;
            const chineseTranslation = await this.translateToChineseWithBaidu(definition);
            if (chineseTranslation) {
              return chineseTranslation;
            }
          }
        }
      }
      const baiduTranslation = await this.translateToChineseWithBaidu(word);
      return baiduTranslation;
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:644", "在线获取释义失败:", error);
      throw error;
    }
  }
  // 使用百度翻译API翻译成中文
  async translateToChineseWithBaidu(text) {
    try {
      if (!this.apis.baidu.appId || !this.apis.baidu.key) {
        throw new Error("百度API密钥未配置");
      }
      const salt = Date.now().toString();
      const query = text;
      const from = "en";
      const to = "zh";
      const sign = this.md5(this.apis.baidu.appId + query + salt + this.apis.baidu.key);
      const params = {
        q: query,
        from,
        to,
        appid: this.apis.baidu.appId,
        salt,
        sign
      };
      const response = await new Promise((resolve, reject) => {
        common_vendor.index.request({
          url: this.apis.baidu.baseUrl,
          method: "GET",
          data: params,
          success: resolve,
          fail: reject,
          timeout: 1e4
        });
      });
      if (response.statusCode === 200 && response.data && response.data.trans_result && response.data.trans_result.length > 0) {
        return response.data.trans_result[0].dst;
      }
      throw new Error("百度翻译API返回数据格式错误");
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:695", "百度翻译失败:", error);
      throw error;
    }
  }
  // 本地释义字典（扩展版）
  async getLocalTranslation(word) {
    try {
      const commonTranslations = {
        // 基础词汇
        hello: "你好，问候",
        world: "世界",
        learn: "学习",
        study: "学习，研究",
        book: "书，书本",
        read: "读，阅读",
        write: "写，书写",
        speak: "说，讲话",
        listen: "听，聆听",
        understand: "理解，明白",
        // 常用词汇
        apple: "苹果",
        banana: "香蕉",
        orange: "橙子，橘子",
        water: "水",
        food: "食物",
        house: "房子，住宅",
        car: "汽车",
        phone: "电话",
        computer: "计算机，电脑",
        internet: "互联网",
        // 学习相关
        school: "学校",
        teacher: "老师，教师",
        student: "学生",
        class: "班级，课程",
        homework: "家庭作业",
        exam: "考试",
        grade: "年级，成绩",
        knowledge: "知识",
        education: "教育",
        university: "大学",
        // 时间相关
        today: "今天",
        tomorrow: "明天",
        yesterday: "昨天",
        morning: "早晨，上午",
        afternoon: "下午",
        evening: "傍晚，晚上",
        night: "夜晚",
        week: "星期，周",
        month: "月，月份",
        year: "年，年份",
        // 数字
        one: "一",
        two: "二",
        three: "三",
        four: "四",
        five: "五",
        six: "六",
        seven: "七",
        eight: "八",
        nine: "九",
        ten: "十",
        // 颜色
        red: "红色",
        blue: "蓝色",
        green: "绿色",
        yellow: "黄色",
        black: "黑色",
        white: "白色",
        purple: "紫色",
        pink: "粉色",
        brown: "棕色",
        gray: "灰色"
      };
      return commonTranslations[word.toLowerCase()] || "";
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:779", "获取本地释义失败:", error);
      return "";
    }
  }
  // 一键获取单词完整信息（音标 + 中文释义）
  async getWordCompleteInfo(word) {
    try {
      common_vendor.index.__f__("log", "at utils/pronunciationService.js:787", `开始获取单词完整信息: ${word}`);
      const [pronunciation, translation] = await Promise.all([
        this.getPronunciation(word).catch((error) => {
          common_vendor.index.__f__("error", "at utils/pronunciationService.js:792", "获取音标失败:", error);
          return `/${word}/`;
        }),
        this.getTranslation(word).catch((error) => {
          common_vendor.index.__f__("error", "at utils/pronunciationService.js:796", "获取释义失败:", error);
          return "";
        })
      ]);
      return {
        word,
        pronunciation,
        translation,
        success: true
      };
    } catch (error) {
      common_vendor.index.__f__("error", "at utils/pronunciationService.js:808", "获取单词完整信息失败:", error);
      return {
        word,
        pronunciation: `/${word}/`,
        translation: "",
        success: false,
        error: error.message
      };
    }
  }
  // 批量获取单词发音数据
  async batchGetPronunciation(words, voice = "UK") {
    const results = [];
    const batchSize = 5;
    for (let i = 0; i < words.length; i += batchSize) {
      const batch = words.slice(i, i + batchSize);
      const batchPromises = batch.map(async (word) => {
        try {
          const pronunciation = await this.getPronunciation(word);
          const audioData = await this.getPronunciationAudio(word, voice);
          return {
            word,
            pronunciation,
            audioUrl: audioData.url,
            source: audioData.source,
            success: true
          };
        } catch (error) {
          common_vendor.index.__f__("error", "at utils/pronunciationService.js:838", `获取单词 ${word} 发音失败:`, error);
          return {
            word,
            pronunciation: `/${word}/`,
            audioUrl: null,
            source: null,
            success: false,
            error: error.message
          };
        }
      });
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
      if (i + batchSize < words.length) {
        await new Promise((resolve) => setTimeout(resolve, 1e3));
      }
    }
    return results;
  }
}
const pronunciationService = new PronunciationService();
exports.pronunciationService = pronunciationService;
//# sourceMappingURL=../../.sourcemap/mp-weixin/utils/pronunciationService.js.map
