import { colorList } from './theme-color'
// 动态获取本地图片（兼容微信小程序）

export const getImageUrl = (name, type = 'png', path = 'images') => {
  if (name?.indexOf('http') !== -1 || name?.indexOf('https') !== -1) {
    return name
  }
  if (name.endsWith('.png')) {
    name = name.slice(0, -4)
  } else if (name.endsWith('.jpg')) {
    name = name.slice(0, -4)
  } else if (name.endsWith('.jpeg')) {
    name = name.slice(0, -5)
  }
  // #ifdef H5
  try {
    return new URL(
      `/src/static/${path}/${name}.${type}`,
      import.meta.url,
    ).href;
  } catch (error) {
    console.log('H5环境URL构建失败，使用备用方案:', error)
    return `/static/${path}/${name}.${type}`;
  }
  // #endif
  
  // #ifndef H5
  // 微信小程序和App环境直接使用相对路径
  return `/static/${path}/${name}.${type}`;
  // #endif
};

/**
 * 获取uuid
 */
export function getUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        return (c === 'x' ? (Math.random() * 16 | 0) : ('r&0x3' | '0x8')).toString(16)
    })
}

/**
 * 全局页面导航方法
 * @param {string} url - 要跳转的页面路径
 * @param {Object} options - 导航选项
 * @param {string} options.type - 导航类型: 'navigateTo'(默认) | 'redirectTo' | 'reLaunch' | 'switchTab' | 'navigateBack'
 * @param {Object} options.params - 额外的参数选项，如animationType, animationDuration等
 */
export const goPath = (url, options = {}) => {
  const { type = 'navigateTo', params = {} } = options;
  
  const navigationConfig = {
    url,
    ...params
  };
  
  switch (type) {
    case 'redirectTo':
      uni.redirectTo(navigationConfig);
      break;
    case 'reLaunch':
      uni.reLaunch(navigationConfig);
      break;
    case 'switchTab':
      uni.switchTab(navigationConfig);
      break;
    case 'navigateBack':
      uni.navigateBack(params);
      break;
    default:
      uni.navigateTo(navigationConfig);
      break;
  }
};

// 动态设置page背景色的方法
export const changePageBackground = (color) => {
  // 方法1：通过document操作（在H5端有效）
  if (typeof document !== 'undefined') {
    const pageElement = document.querySelector('uni-page-body') || document.querySelector('body');
    if (pageElement) {
      pageElement.style.backgroundColor = color;
    }
  }
  
  // 方法2：通过uniapp的页面实例（推荐）
  const pages = getCurrentPages();
  if (pages.length > 0) {
    const currentPage = pages[pages.length - 1];
    // 在页面实例上设置样式
    if (currentPage.$el) {
      currentPage.$el.style.backgroundColor = color;
    }
  }
  
  // 方法3：通过CSS变量（需要配合CSS使用）
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--page-bg-color', color);
  }
};

// 格式化时间显示
export const formatTime = (seconds) => {
  if (!seconds || seconds < 0) return '00:00'
  
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

/**
 * 通用视频下载方法
 * @param {Object} options - 下载配置选项
 * @param {string} options.url - 视频下载地址
 * @param {string} options.fileName - 文件名（可选，默认自动生成）
 * @param {Function} options.onProgress - 进度回调函数（可选）
 * @param {Function} options.onSuccess - 成功回调函数（可选）
 * @param {Function} options.onError - 错误回调函数（可选）
 * @returns {Promise} 下载Promise
 */
export const downloadVideo = async (options = {}) => {
  const {
    url,
    fileName = `video_${Date.now()}.mp4`,
    onProgress,
    onSuccess,
    onError
  } = options

  // 验证必要参数
  if (!url) {
    const error = new Error('视频地址不能为空')
    onError?.(error)
    uni.showToast({
      title: '视频地址不存在',
      icon: 'error'
    })
    return Promise.reject(error)
  }

  // 显示初始loading
  uni.showLoading({
    title: '准备下载...',
    mask: true
  })

  try {
    // #ifdef H5
    // H5环境：创建下载链接
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    uni.hideLoading()
    uni.showToast({
      title: '开始下载',
      icon: 'success'
    })
    
    onSuccess?.({ message: '开始下载', platform: 'H5' })
    return Promise.resolve({ success: true, platform: 'H5' })
    // #endif

    // #ifdef MP-WEIXIN
    // 微信小程序：保存到相册
    return new Promise((resolve, reject) => {
      const downloadTask = uni.downloadFile({
        url: url,
        success: async (downloadRes) => {
          if (downloadRes.statusCode === 200) {
            try {
              await uni.saveVideoToPhotosAlbum({
                filePath: downloadRes.tempFilePath
              })
              
              uni.hideLoading()
              uni.showToast({
                title: '保存成功',
                icon: 'success'
              })
              
              onSuccess?.({ message: '保存成功', platform: '微信小程序', filePath: downloadRes.tempFilePath })
              resolve({ success: true, platform: '微信小程序', filePath: downloadRes.tempFilePath })
            } catch (saveError) {
              console.error('保存到相册失败:', saveError)
              uni.hideLoading()
              
              if (saveError.errMsg && saveError.errMsg.includes('auth')) {
                uni.showModal({
                  title: '权限提示',
                  content: '需要相册权限才能保存视频，请在设置中开启',
                  showCancel: false
                })
              } else {
                uni.showToast({
                  title: '保存失败',
                  icon: 'error'
                })
              }
              
              onError?.(saveError)
              reject(saveError)
            }
          } else {
            const error = new Error(`下载失败，状态码: ${downloadRes.statusCode}`)
            uni.hideLoading()
            uni.showToast({
              title: '下载失败',
              icon: 'error'
            })
            onError?.(error)
            reject(error)
          }
        },
        fail: (err) => {
          console.error('下载失败:', err)
          uni.hideLoading()
          uni.showToast({
            title: '下载失败',
            icon: 'error'
          })
          onError?.(err)
          reject(err)
        }
      })

      // 监听下载进度
      downloadTask.onProgressUpdate((res) => {
        const progress = Math.round(res.progress)
        uni.showLoading({
          title: `下载中 ${progress}%`,
          mask: true
        })
        onProgress?.(progress, res)
      })
    })
    // #endif

    // #ifdef APP-PLUS
    // App环境：下载到本地
    return new Promise((resolve, reject) => {
      const downloadTask = uni.downloadFile({
        url: url,
        success: (downloadRes) => {
          if (downloadRes.statusCode === 200) {
            // 优先保存到相册
            uni.saveVideoToPhotosAlbum({
              filePath: downloadRes.tempFilePath,
              success: () => {
                uni.hideLoading()
                uni.showToast({
                  title: '下载成功',
                  icon: 'success'
                })
                onSuccess?.({ message: '下载成功', platform: 'App', filePath: downloadRes.tempFilePath })
                resolve({ success: true, platform: 'App', filePath: downloadRes.tempFilePath })
              },
              fail: (err) => {
                console.error('保存到相册失败，尝试保存到文件系统:', err)
                // 如果保存到相册失败，尝试保存到文件系统
                const fs = uni.getFileSystemManager()
                const filePath = `${uni.env.USER_DATA_PATH}/${fileName}`
                
                fs.saveFile({
                  tempFilePath: downloadRes.tempFilePath,
                  filePath: filePath,
                  success: () => {
                    uni.hideLoading()
                    uni.showToast({
                      title: '下载成功',
                      icon: 'success'
                    })
                    onSuccess?.({ message: '下载成功', platform: 'App', filePath: filePath })
                    resolve({ success: true, platform: 'App', filePath: filePath })
                  },
                  fail: (fsError) => {
                    uni.hideLoading()
                    uni.showToast({
                      title: '下载失败',
                      icon: 'error'
                    })
                    onError?.(fsError)
                    reject(fsError)
                  }
                })
              }
            })
          } else {
            const error = new Error(`下载失败，状态码: ${downloadRes.statusCode}`)
            uni.hideLoading()
            uni.showToast({
              title: '下载失败',
              icon: 'error'
            })
            onError?.(error)
            reject(error)
          }
        },
        fail: (err) => {
          console.error('下载失败:', err)
          uni.hideLoading()
          uni.showToast({
            title: '下载失败',
            icon: 'error'
          })
          onError?.(err)
          reject(err)
        }
      })

      // 监听下载进度
      downloadTask.onProgressUpdate((res) => {
        const progress = Math.round(res.progress)
        uni.showLoading({
          title: `下载中 ${progress}%`,
          mask: true
        })
        onProgress?.(progress, res)
      })
    })
    // #endif

  } catch (error) {
    console.error('下载视频失败:', error)
    uni.hideLoading()
    uni.showToast({
      title: '下载失败',
      icon: 'error'
    })
    onError?.(error)
    return Promise.reject(error)
  }
}

export const getThemeColor = (type) => {
  const themeColor = colorList.find(item => item.type.includes(type)) 
  return themeColor || colorList.find(item => item.type.includes('default')) 
}

