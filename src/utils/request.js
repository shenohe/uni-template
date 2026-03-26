// 临时解决方案：设置完整的 API 基础 URL
// 请将下面的 URL 替换为您的实际 API 服务器地址
const isDebugger = uni.getStorageSync('isDebugger')
console.log(isDebugger)
const baseUrl = isDebugger ?  import.meta.env.VITE_API_URL_TEST : import.meta.env.VITE_API_URL
console.log(baseUrl)
// 如果您有本地开发服务器，请替换为：
// const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// 或者如果您的 API 服务器在其他地址，请替换为实际地址：
// const baseUrl = import.meta.env.VITE_API_URL || 'https://api.example.com/api';

//封装请求体统一代码
function requestFn(method, url, data={}, isformData) {
	let contentType = 'application/json'
  const noCode = data.noCode;
  const isArraybuffer = data.arraybuffer;
  const noTip = data.noTip;
	if (isformData === true) {
		//如果需要post请求为formData格式请求参数 则传入第四个值为true 修改请求头
		contentType = 'application/x-www-form-urlencoded'
	}
   // 处理 GET 请求参数
  let finalUrl = baseUrl + url;
  if (method.toUpperCase() === 'GET' && Object.keys(data).length > 0) {
    // 过滤掉 null 和空字符串，并拼接参数到 URL
    const params = Object.entries(data)
    .filter(([_, value]) => value !== null && value !== '')  // 过滤掉 null 和空字符串
    .map(([key, value]) => {
      // 处理数组或对象类型的值
      const paramValue = typeof value === 'object' ? 
        JSON.stringify(value) : value;
      return `${key}=${paramValue}`;
    })
    .join('&');
  
    // 只有在有参数的情况下才添加问号
    if (params) {
      finalUrl += (url.includes('?') ? '&' : '?') + params;
    }
    
    // GET 请求将 data 设为空对象
    data = {};
  }
	return new Promise((resolve, reject) => {
		const showLoading = data.showLoading==null?true:data.showLoading
		delete data.showLoading
    const header = {
      'x-user-token': uni.getStorageSync('x-user-token'),
      'authorization': 'Bearer ' + uni.getStorageSync('x-user-token'),
    }
		uni.request({
			url: finalUrl,
			method,
			data: {
				...data
			},
      header,
      responseType: isArraybuffer ? 'arraybuffer' : null,
			success: async res => {
				console.log('res', res, res.data.code)
				if(showLoading){
					uni.hideLoading()
				}
        console.log(res.data.code)
				if (res.data.code == 0 || noCode) {
					resolve(res.data)
				}
				//如果未登录
				else if (res.data.code == 4010000 || res.data.code == 4000000) {
					console.log("检测到token过期---》〉");
					uni.reLaunch({
            url: '/pages/login/index',
          });

				} else {
					if (!noTip) {
            // 发生错误
            if (res.data.message || res.data.msg) {
              uni.showToast({
                title: res.data.message || res.data.msg, //res[1].data.message,
                icon: 'none',
                duration: 3000
              })
            } else {
              uni.showToast({
                title: '网络错误',
                icon: "none"
              })
            }
          }
					reject(res.data)
				}
			},
			fail: responce => {

				uni.hideLoading()
				uni.showToast({
					title: '网络错误',
					icon: "none"
				})
				console.log(responce)
				reject(responce)
			}

		})
	})
}

const uploadFile= (file, data,filePath='/v1/data/admin/upload',fileName='file') => { //url,
	return new Promise((resolve, reject) => {
    const header = getHeader()
		uni.uploadFile({
			url: baseUrl + filePath,
			file:file,
			name: fileName,
			header,
			formData:{
				...data
			},
			success(res) {

				uni.hideLoading()
				let data = JSON.parse(res.data)
				if (data.code == 0) {
					resolve(data)
				}
				//如果未登录
				else if (data.code == '403') {

					uni.setStorageSync('TREASURE_TOKEN', '')
					uni.showToast({
						title: '获取登录状态失败，请重新授权',
						icon: "none"
					})
					setTimeout(() => {
						uni.reLaunch({
							url: '/pages/login/login'
						})
					}, 1000)


					reject(data)
				} else {

					// 发生错误
					if (data.message) {
						uni.showToast({
							title: data.message, //res[1].data.message,
							icon: 'none',
							duration: 3000
						})
					} else {
						uni.showToast({
							title: '网络错误',
							icon: "none"
						})
					}

					reject(data)
				}
			},

			fail(err) {
				reject(err)
				uni.hideLoading()
				uni.showToast({
					title: '网络错误',
					icon: "none"
				})

			}
		});
	})
}
export const getPlatform = () => {
	//默认web
	let platform = 5;
	//#ifdef APP-PLUS || APP-NVUE
	const system = uni.getSystemInfoSync();
	if (system.platform === "ios") {
		platform = 1;
	} else {
		platform = 2;
	}
	//#endif

	//#ifdef H5
	platform = 3;
	//#endif

	//#ifdef MP-WEIXIN
	platform = 4;
	//#endif
	return platform;
};
//判断浏览器是否是微信浏览器
export const checkIsWechatBrowser = () => {
	return new Promise((resolve, reject) => { //debugger;
		let platform = getPlatform();
		if (platform === 3) {
			resolve(
				navigator.userAgent.toLowerCase().match(/MicroMessenger/i) ==
				"micromessenger"
			);
		} else {
			reject(false);
		}
	})
};





//定义请求方法

const http = {
	get(url, params) {
		return requestFn('GET', url, params)
	},
	del(url, params, isformData) {
		return requestFn('DELETE', url, params, isformData)
	},
	post(url, params, isformData) {
		return requestFn('POST', url, params, isformData)
	},
	put(url, params) {
		return requestFn('PUT', url, params)
	},
	delete(url, params) {
		return requestFn('DELETE', url, params)
	},
}
export {
	uploadFile,
	http
}


export default requestFn
