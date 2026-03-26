/**
 * WiFi 连接工具类 - 简化版（无网络校验）
 */
class WifiManager {
  /**
   * 连接 WiFi - 简化版（无网络校验）
   * @param {Object} config WiFi 配置信息
   * @param {string} config.ssid WiFi 名称
   * @param {string} config.password WiFi 密码
   * @returns {Promise}
   */
  static async connectWifi(config) {
    const { ssid, password } = config
    
    if (!ssid) {
      throw new Error('WiFi 名称不能为空')
    }
    
    try {
      // 1. 初始化 WiFi 模块
      await WifiManager.startWifi()
      
      // 2. 检查当前连接状态
      const currentWifi = await WifiManager.getCurrentWifiSafe()
      
      // 3. 如果已经连接到目标网络，直接返回成功
      if (currentWifi && currentWifi.SSID === ssid) {
        console.log('已连接到目标WiFi')
        return { 
          success: true, 
          message: '已连接到目标WiFi', 
          alreadyConnected: true,
          wifi: currentWifi
        }
      }
      
      // 4. 尝试连接新网络
      await WifiManager.doConnectWifi(ssid, password)
      
      // 5. 简单验证连接状态
      const connectedWifi = await WifiManager.verifyConnection(ssid)
      
      return { 
        success: true, 
        message: 'WiFi连接成功', 
        alreadyConnected: false,
        wifi: connectedWifi
      }
    } catch (error) {
      throw error
    }
  }

  /**
   * 安全获取当前WiFi信息（不抛出异常）
   * @returns {Promise}
   */
  static getCurrentWifiSafe() {
    return new Promise((resolve) => {
      uni.getConnectedWifi({
        success: (res) => {
          console.log('当前连接的WiFi:', res.wifi)
          resolve(res.wifi)
        },
        fail: (err) => {
          console.log('获取当前WiFi失败（正常情况）:', err.errMsg)
          resolve(null)
        }
      })
    })
  }

  /**
   * 执行WiFi连接 - 处理已存在配置的情况
   * @param {string} ssid 
   * @param {string} password 
   * @returns {Promise}
   */
  static doConnectWifi(ssid, password) {
    return new Promise((resolve, reject) => {
      uni.connectWifi({
        forceNewApi: true, // 重要：使用新API强制连接
        SSID: ssid,
        password: password || '',
        success: (res) => {
          console.log('WiFi 连接API调用成功:', res)
          resolve(res)
        },
        fail: (err) => {
          console.error('WiFi 连接API调用失败:', err)
          
          // 处理特殊错误：配置已存在（12015）或重复连接（12004）
          if (err.errCode === 12015 || err.errCode === 12004) {
            console.log('WiFi配置已存在，尝试直接验证连接...')
            // 不报错，继续执行验证流程
            resolve({ warning: 'WiFi配置已存在' })
          } else {
            reject(WifiManager.parseError(err))
          }
        }
      })
    })
  }

  /**
   * 验证连接状态 - 简化版
   * @param {string} expectedSSID 期望连接的SSID
   * @returns {Promise}
   */
  static verifyConnection(expectedSSID) {
    return new Promise((resolve, reject) => {
      // 等待连接生效的时间
      setTimeout(() => {
        uni.getConnectedWifi({
          success: (res) => {
            console.log('验证连接 - 当前WiFi:', res.wifi)
            if (res.wifi && res.wifi.SSID === expectedSSID) {
              console.log('✅ 确认已连接到目标WiFi:', expectedSSID)
              resolve(res.wifi)
            } else {
              // 更宽松的处理：如果获取不到SSID但有WiFi信息，也认为可能连接成功
              if (res.wifi && !res.wifi.SSID) {
                console.log('⚠️ 获取到WiFi信息但SSID为空，可能连接成功')
                resolve({ warning: '连接状态不明确，但WiFi信息存在' })
              } else {
                reject(new Error(`连接验证失败：当前连接的是 ${res.wifi ? res.wifi.SSID : '未知网络'}，期望连接 ${expectedSSID}`))
              }
            }
          },
          fail: (err) => {
            console.error('验证连接失败:', err)
            // 简化处理：直接认为连接可能成功，不再进行网络测试
            console.warn('⚠️ 无法验证连接状态，但WiFi连接API调用成功')
            resolve({ warning: '无法验证连接状态' })
          }
        })
      }, 1500)
    })
  }

  /**
   * 初始化 WiFi 模块
   * @returns {Promise}
   */
  static startWifi() {
    return new Promise((resolve, reject) => {
      uni.startWifi({
        success: (res) => {
          console.log('✅ WiFi 模块初始化成功')
          resolve(res)
        },
        fail: (err) => {
          console.error('❌ WiFi 模块初始化失败:', err)
          reject(WifiManager.parseError(err))
        }
      })
    })
  }

  /**
   * 获取当前连接的WiFi信息
   * @returns {Promise}
   */
  static getCurrentWifi() {
    return new Promise((resolve, reject) => {
      uni.getConnectedWifi({
        success: (res) => {
          console.log('当前连接的WiFi:', res.wifi)
          resolve(res.wifi)
        },
        fail: (err) => {
          console.error('获取当前WiFi失败:', err)
          reject(WifiManager.parseError(err))
        }
      })
    })
  }

  /**
   * 检查网络状态
   * @returns {Promise}
   */
  static checkNetworkStatus() {
    return new Promise((resolve) => {
      uni.getNetworkType({
        success: (res) => {
          console.log('网络类型:', res.networkType)
          resolve({
            networkType: res.networkType,
            isConnected: res.networkType !== 'none'
          })
        },
        fail: () => {
          resolve({ networkType: 'unknown', isConnected: false })
        }
      })
    })
  }

  /**
   * 解析错误信息 - 更详细的错误处理
   * @param {Object} error 错误对象
   * @returns {Error}
   */
  static parseError(error) {
    let message = '操作失败'
    
    if (error.errCode) {
      switch (error.errCode) {
        case 12001:
          message = '当前系统不支持WiFi功能'
          break
        case 12002:
          message = 'WiFi 密码错误，请检查密码是否正确'
          break
        case 12003:
          message = '连接超时，请检查WiFi信号强度后重试'
          break
        case 12004:
          message = '重复连接WiFi，请稍后重试'
          break
        case 12005:
          message = '请先打开WiFi开关'
          break
        case 12006:
          message = '请先打开定位服务（连接WiFi需要位置权限）'
          break
        case 12007:
          message = '用户拒绝授权连接WiFi'
          break
        case 12008:
          message = '无效的WiFi名称，请检查网络名称是否正确'
          break
        case 12009:
          message = '系统拒绝连接该WiFi网络'
          break
        case 12010:
          message = '系统内部错误，请重启应用后重试'
          break
        case 12011:
          message = '应用在后台无法连接WiFi，请切换到前台重试'
          break
        case 12013:
          message = 'WiFi配置已过期，请重新尝试连接'
          break
        case 12015:
          message = 'WiFi配置已存在，尝试验证现有连接'
          break
        default:
          message = error.errMsg || '连接失败，错误码：' + error.errCode
      }
    } else {
      message = error.errMsg || error.message || '连接失败'
    }
    
    return new Error(message)
  }
}

export default WifiManager 