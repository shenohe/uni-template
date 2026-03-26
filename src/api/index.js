import {
	http
} from '@/utils/request.js'
const baseUrl = '/ai-tap/v1/aitap/'
const Api = {
  login: `${baseUrl}login`,
  config: `${baseUrl}channel/config/read`,
  configUpdate: `${baseUrl}channel/config/save`,
  list: `${baseUrl}channel/configs`
};
export function login(data) {
  return http.post(Api.login, data);
}

export const getChannelInfo = (data) => {
  return http.post(`${baseUrl}user/channel/instance`, data)
}

export const getChannelConfig = (data) => {
  return http.post(Api.config, data);
}

export const setChannelConfig = (data) => {
  return http.post(Api.configUpdate, data);
}

export const getChannelList = (data) => {
  return http.post(Api.list, data);
}

export function getConfig(appid) {
  return http.get(`/platform-business/open/product/app/${appid}`);
}