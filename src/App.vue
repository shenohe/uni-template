<script>
import { getConfig } from '@/api'
import { ref } from 'vue'
const isDebugger = ref(false)
export default {
  onLaunch: function () {
    isDebugger.value = uni.getStorageSync('isDebugger')
    const appId = isDebugger.value ? import.meta.env.VITE_APPID_TEST : import.meta.env.VITE_APPID
    console.log('App Launch', appId)
    getConfig(appId).then(res => {
      uni.setStorageSync('app_config', res.data)
    })
  },
  onShow: function () {
    console.log('App Show')
  },
  onHide: function () {
    console.log('App Hide')
  },
}
</script>

<style lang="scss">
	/* 注意要写在第一行，同时给style标签加入lang="scss"属性 */
	@import "uview-plus/index.scss";
</style>
