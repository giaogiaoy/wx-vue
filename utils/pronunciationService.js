// 单词发音服务 - 支持多个API平台
export class PronunciationService {
  constructor() {
    // API配置
    this.apis = {
      // 有道词典API (免费，需要注册获取key)
      youdao: {
        baseUrl: "https://openapi.youdao.com/api",
        appKey: "5b53061513a8e7f4", // 需要在有道智云注册获取
        appSecret: "TmPoQxDMyGkHDsq609S8Y9Xp3IraWh8O", // 需要在有道智云注册获取
      },
      // 百度翻译API (免费额度)
      baidu: {
        baseUrl: "https://fanyi-api.baidu.com/api/trans/vip/translate",
        appId: "20250904002446362", // 需要在百度翻译开放平台注册获取
        key: "HtGuQ85Leyt8M9qtHmf_", // 需要在百度翻译开放平台注册获取
      },

      // 免费的TTS API (Text-to-Speech)
      freeTTS: {
        baseUrl: "https://api.freeconvert.com/v1/process/speech",
      },
      // ResponsiveVoice (免费版本有限制)
      responsiveVoice: {
        baseUrl: "https://responsivevoice.org/responsivevoice/getvoice.php",
      },
      // 谷歌翻译TTS (非官方，可能不稳定)
      googleTTS: {
        baseUrl: "https://translate.google.com/translate_tts",
      },
    };

    // 默认使用的API优先级（移除有问题的API）
    this.apiPriority = ["googleTTS", "youdao", "baidu"];

    // 免费在线词典API（用于获取音标）
    this.dictionaryAPIs = {
      // 免费词典API
      freeDictionary: {
        baseUrl: "https://api.dictionaryapi.dev/api/v2/entries/en",
      },
      // 备用API
      wordsAPI: {
        baseUrl: "https://wordsapiv1.p.rapidapi.com/words",
      },
    };
  }

  // 生成MD5哈希 (用于某些API的签名)
  md5(str) {
    // 简化版MD5实现，实际项目中建议使用crypto-js库
    return str; // 这里简化处理，实际需要真正的MD5实现
  }

  // 获取单词的音标信息
  async getPronunciation(word) {
    try {
      // 优先尝试在线API获取音标
      const pronunciation = await this.getOnlinePronunciation(word);
      if (pronunciation && pronunciation !== `/${word}/`) {
        return pronunciation;
      }

      // 如果在线API失败，使用本地音标字典
      const localPronunciation = await this.getLocalPronunciation(word);
      return localPronunciation;
    } catch (error) {
      console.error("获取音标失败:", error);
      // 返回默认的音标格式
      return `/${word}/`;
    }
  }

  // 获取单词的发音音频URL
  async getPronunciationAudio(word, voice = "UK") {
    const errors = [];

    // 首先尝试从免费词典API获取音频
    try {
      const audioData = await this.getFreeDictionaryAudio(word, voice);
      if (audioData) {
        console.log("使用免费词典API获取发音成功:", audioData.url);
        return audioData;
      }
    } catch (error) {
      console.error("免费词典API失败:", error);
      errors.push({ api: "freeDictionary", error: error.message });
    }

    // 按优先级尝试其他API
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
          // 验证音频URL是否可用
          const isValid = await this.validateAudioUrl(audioUrl);
          if (isValid) {
            console.log(`使用 ${apiName} 获取发音成功:`, audioUrl);
            return {
              url: audioUrl,
              source: apiName,
              word: word,
              voice: voice,
            };
          } else {
            throw new Error("音频URL无效");
          }
        }
      } catch (error) {
        console.error(`${apiName} API 调用失败:`, error);
        errors.push({ api: apiName, error: error.message });
        continue;
      }
    }

    // 所有API都失败了
    console.error("所有发音API都失败了:", errors);
    throw new Error("无法获取单词发音，请检查网络连接或稍后重试");
  }

  // 免费词典API获取音频
  async getFreeDictionaryAudio(word, voice = "UK") {
    try {
      const response = await new Promise((resolve, reject) => {
        uni.request({
          url: `${this.dictionaryAPIs.freeDictionary.baseUrl}/${encodeURIComponent(
            word
          )}`,
          method: "GET",
          success: resolve,
          fail: reject,
          timeout: 10000,
        });
      });

      if (response.statusCode === 200 && response.data && response.data.length > 0) {
        const entry = response.data[0];
        if (entry.phonetics && entry.phonetics.length > 0) {
          // 根据语音类型选择合适的音频
          let selectedAudio = null;

          if (voice === "UK") {
            // 优先选择英式发音
            selectedAudio = entry.phonetics.find(
              (p) => p.audio && (p.audio.includes("-gb-") || p.audio.includes("_uk_"))
            );
          } else if (voice === "US") {
            // 优先选择美式发音
            selectedAudio = entry.phonetics.find(
              (p) => p.audio && (p.audio.includes("-us-") || p.audio.includes("_us_"))
            );
          }

          // 如果没找到特定口音，选择第一个有音频的
          if (!selectedAudio) {
            selectedAudio = entry.phonetics.find((p) => p.audio);
          }

          if (selectedAudio && selectedAudio.audio) {
            return {
              url: selectedAudio.audio,
              source: "freeDictionary",
              word: word,
              voice: voice,
              phonetic: selectedAudio.text || "",
            };
          }
        }
      }

      throw new Error("免费词典API中没有找到音频");
    } catch (error) {
      console.error("免费词典API获取音频失败:", error);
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
        AU: "en-au",
      };

      const lang = langMap[voice] || langMap["UK"];
      // 使用更可靠的Google TTS参数
      const url = `${this.apis.googleTTS.baseUrl}?ie=UTF-8&q=${encodeURIComponent(
        word
      )}&tl=${lang}&client=tw-ob&tk=1`;

      return url;
    } catch (error) {
      console.error("Google TTS API 错误:", error);
      throw error;
    }
  }

  // 有道词典API
  async getYoudaoAudio(word, voice = "UK") {
    try {
      // 注意：需要注册有道智云获取appKey和appSecret
      if (!this.apis.youdao.appKey || !this.apis.youdao.appSecret) {
        throw new Error("有道API密钥未配置");
      }

      const salt = Date.now().toString();
      const curtime = Math.round(Date.now() / 1000).toString();
      const query = word;
      const from = "en";
      const to = "zh-CHS";

      // 构建签名
      const str =
        this.apis.youdao.appKey + query + salt + curtime + this.apis.youdao.appSecret;
      const sign = this.md5(str);

      const params = {
        q: query,
        from: from,
        to: to,
        appKey: this.apis.youdao.appKey,
        salt: salt,
        sign: sign,
        signType: "v3",
        curtime: curtime,
        voice: voice === "US" ? "1" : "0", // 0:英式 1:美式
      };

      // 构建URL
      const queryString = Object.keys(params)
        .map((key) => `${key}=${encodeURIComponent(params[key])}`)
        .join("&");

      const url = `${this.apis.youdao.baseUrl}?${queryString}`;

      // 实际项目中需要发送请求获取音频URL
      // 这里返回构建的URL作为示例
      return url;
    } catch (error) {
      console.error("有道API 错误:", error);
      throw error;
    }
  }

  // 在线获取音标
  async getOnlinePronunciation(word) {
    try {
      // 使用免费词典API获取音标
      const response = await new Promise((resolve, reject) => {
        uni.request({
          url: `${this.dictionaryAPIs.freeDictionary.baseUrl}/${encodeURIComponent(
            word
          )}`,
          method: "GET",
          success: resolve,
          fail: reject,
          timeout: 10000,
        });
      });

      if (response.statusCode === 200 && response.data && response.data.length > 0) {
        const entry = response.data[0];
        if (entry.phonetics && entry.phonetics.length > 0) {
          // 优先选择有音频的音标
          const phoneticWithAudio = entry.phonetics.find((p) => p.audio && p.text);
          if (phoneticWithAudio) {
            return phoneticWithAudio.text;
          }

          // 如果没有音频，选择第一个有文本的音标
          const phoneticWithText = entry.phonetics.find((p) => p.text);
          if (phoneticWithText) {
            return phoneticWithText.text;
          }
        }
      }

      throw new Error("无法从API获取音标");
    } catch (error) {
      console.error("在线获取音标失败:", error);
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
        gray: "/ɡreɪ/",
      };

      return commonPronunciations[word.toLowerCase()] || `/${word}/`;
    } catch (error) {
      console.error("获取本地音标失败:", error);
      return `/${word}/`;
    }
  }

  // 百度翻译API
  async getBaiduAudio(word, voice = "UK") {
    try {
      if (!this.apis.baidu.appId || !this.apis.baidu.key) {
        throw new Error("百度API密钥未配置");
      }

      // 百度翻译API的音频获取逻辑
      // 实际项目中需要实现具体的API调用
      throw new Error("百度API暂未实现");
    } catch (error) {
      console.error("百度API 错误:", error);
      throw error;
    }
  }

  // 验证音频URL是否有效
  async validateAudioUrl(url) {
    try {
      // 对于免费词典API的音频，直接返回true（因为是可信来源）
      if (url.includes("dictionaryapi.dev")) {
        return true;
      }

      // 对于其他API，使用简单的GET请求验证
      const response = await new Promise((resolve, reject) => {
        uni.request({
          url: url,
          method: "GET",
          success: resolve,
          fail: reject,
          timeout: 8000,
          responseType: "arraybuffer",
        });
      });

      return response.statusCode === 200 && response.data;
    } catch (error) {
      console.error("验证音频URL失败:", error);
      // 对于验证失败的情况，我们仍然尝试播放，让音频组件自己处理错误
      return true;
    }
  }

  // 下载并缓存音频文件
  async cacheAudio(audioData) {
    try {
      if (!audioData || !audioData.url) {
        throw new Error("无效的音频数据");
      }

      // 生成缓存文件名
      const fileName = `${audioData.word}_${audioData.voice}_${audioData.source}.mp3`;
      const filePath = `${wx.env.USER_DATA_PATH}/audio_cache/${fileName}`;

      // 下载音频文件
      const downloadResult = await new Promise((resolve, reject) => {
        uni.downloadFile({
          url: audioData.url,
          filePath: filePath,
          success: resolve,
          fail: reject,
        });
      });

      if (downloadResult.statusCode === 200) {
        console.log("音频缓存成功:", filePath);
        return {
          ...audioData,
          localPath: filePath,
          cached: true,
        };
      } else {
        throw new Error("下载音频失败");
      }
    } catch (error) {
      console.error("缓存音频失败:", error);
      // 返回原始数据，使用在线播放
      return {
        ...audioData,
        cached: false,
      };
    }
  }

  // 播放单词发音
  async playPronunciation(word, voice = "UK", useCache = true) {
    try {
      console.log(`开始播放单词发音: ${word} (${voice})`);

      // 如果启用缓存，先检查本地是否有缓存的音频
      if (useCache) {
        const cachedAudio = await this.getCachedAudio(word, voice);
        if (cachedAudio) {
          return await this.playAudio(cachedAudio.localPath);
        }
      }

      // 获取在线音频
      const audioData = await this.getPronunciationAudio(word, voice);

      // 尝试缓存音频
      if (useCache) {
        const cachedData = await this.cacheAudio(audioData);
        if (cachedData.cached) {
          return await this.playAudio(cachedData.localPath);
        }
      }

      // 直接播放在线音频
      return await this.playAudio(audioData.url);
    } catch (error) {
      console.error("播放发音失败:", error);
      uni.showToast({
        title: "播放发音失败",
        icon: "none",
      });
      throw error;
    }
  }

  // 检查本地缓存的音频
  async getCachedAudio(word, voice) {
    try {
      const fileName = `${word}_${voice}_*.mp3`;
      const cacheDir = `${wx.env.USER_DATA_PATH}/audio_cache/`;

      // 在实际项目中，这里需要实现文件系统的检查逻辑
      // 简化处理，返回null表示没有缓存
      return null;
    } catch (error) {
      console.error("检查缓存失败:", error);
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

      const innerAudioContext = uni.createInnerAudioContext();

      // 设置音频属性
      innerAudioContext.src = audioPath;
      innerAudioContext.autoplay = false;
      innerAudioContext.loop = false;

      // 播放成功
      innerAudioContext.onPlay(() => {
        console.log("开始播放音频:", audioPath);
      });

      // 播放结束
      innerAudioContext.onEnded(() => {
        console.log("音频播放结束");
        innerAudioContext.destroy();
        resolve();
      });

      // 播放错误
      innerAudioContext.onError((error) => {
        console.error("音频播放错误:", error);
        innerAudioContext.destroy();

        // 提供更友好的错误信息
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

      // 加载失败
      innerAudioContext.onCanplay(() => {
        console.log("音频可以播放");
      });

      // 开始播放
      try {
        innerAudioContext.play();
      } catch (error) {
        console.error("播放调用失败:", error);
        innerAudioContext.destroy();
        reject(error);
      }
    });
  }

  // 获取单词的中文释义
  async getTranslation(word) {
    try {
      // 优先尝试在线API获取释义
      const translation = await this.getOnlineTranslation(word);
      if (translation && translation !== word) {
        return translation;
      }

      // 如果在线API失败，使用本地释义字典
      const localTranslation = await this.getLocalTranslation(word);
      return localTranslation;
    } catch (error) {
      console.error("获取释义失败:", error);
      // 返回空字符串，让用户手动输入
      return "";
    }
  }

  // 在线获取中文释义
  async getOnlineTranslation(word) {
    try {
      // 首先尝试免费词典API获取释义
      const response = await new Promise((resolve, reject) => {
        uni.request({
          url: `${this.dictionaryAPIs.freeDictionary.baseUrl}/${encodeURIComponent(
            word
          )}`,
          method: "GET",
          success: resolve,
          fail: reject,
          timeout: 10000,
        });
      });

      if (response.statusCode === 200 && response.data && response.data.length > 0) {
        const entry = response.data[0];
        if (entry.meanings && entry.meanings.length > 0) {
          // 提取第一个词性的定义
          const firstMeaning = entry.meanings[0];
          if (firstMeaning.definitions && firstMeaning.definitions.length > 0) {
            const definition = firstMeaning.definitions[0].definition;
            // 由于免费词典API返回的是英文定义，我们需要翻译成中文
            const chineseTranslation = await this.translateToChineseWithBaidu(definition);
            if (chineseTranslation) {
              return chineseTranslation;
            }
          }
        }
      }

      // 如果免费词典API失败，直接使用百度翻译API
      const baiduTranslation = await this.translateToChineseWithBaidu(word);
      return baiduTranslation;
    } catch (error) {
      console.error("在线获取释义失败:", error);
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

      // 构建签名 (简化版，实际需要MD5)
      const sign = this.md5(this.apis.baidu.appId + query + salt + this.apis.baidu.key);

      const params = {
        q: query,
        from: from,
        to: to,
        appid: this.apis.baidu.appId,
        salt: salt,
        sign: sign,
      };

      const response = await new Promise((resolve, reject) => {
        uni.request({
          url: this.apis.baidu.baseUrl,
          method: "GET",
          data: params,
          success: resolve,
          fail: reject,
          timeout: 10000,
        });
      });

      if (
        response.statusCode === 200 &&
        response.data &&
        response.data.trans_result &&
        response.data.trans_result.length > 0
      ) {
        return response.data.trans_result[0].dst;
      }

      throw new Error("百度翻译API返回数据格式错误");
    } catch (error) {
      console.error("百度翻译失败:", error);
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
        gray: "灰色",
      };

      return commonTranslations[word.toLowerCase()] || "";
    } catch (error) {
      console.error("获取本地释义失败:", error);
      return "";
    }
  }

  // 一键获取单词完整信息（音标 + 中文释义）
  async getWordCompleteInfo(word) {
    try {
      console.log(`开始获取单词完整信息: ${word}`);

      // 并行获取音标和中文释义
      const [pronunciation, translation] = await Promise.all([
        this.getPronunciation(word).catch((error) => {
          console.error("获取音标失败:", error);
          return `/${word}/`;
        }),
        this.getTranslation(word).catch((error) => {
          console.error("获取释义失败:", error);
          return "";
        }),
      ]);

      return {
        word: word,
        pronunciation: pronunciation,
        translation: translation,
        success: true,
      };
    } catch (error) {
      console.error("获取单词完整信息失败:", error);
      return {
        word: word,
        pronunciation: `/${word}/`,
        translation: "",
        success: false,
        error: error.message,
      };
    }
  }

  // 批量获取单词发音数据
  async batchGetPronunciation(words, voice = "UK") {
    const results = [];
    const batchSize = 5; // 每批处理5个单词，避免API限制

    for (let i = 0; i < words.length; i += batchSize) {
      const batch = words.slice(i, i + batchSize);
      const batchPromises = batch.map(async (word) => {
        try {
          const pronunciation = await this.getPronunciation(word);
          const audioData = await this.getPronunciationAudio(word, voice);
          return {
            word: word,
            pronunciation: pronunciation,
            audioUrl: audioData.url,
            source: audioData.source,
            success: true,
          };
        } catch (error) {
          console.error(`获取单词 ${word} 发音失败:`, error);
          return {
            word: word,
            pronunciation: `/${word}/`,
            audioUrl: null,
            source: null,
            success: false,
            error: error.message,
          };
        }
      });

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);

      // 添加延迟，避免API频率限制
      if (i + batchSize < words.length) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    return results;
  }
}

// 创建单例实例
export const pronunciationService = new PronunciationService();
