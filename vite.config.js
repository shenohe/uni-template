import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
// import { visualizer } from "rollup-plugin-visualizer";
import Unocss from 'unocss/vite'
// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    uni(),
    Unocss(),
    // visualizer()
  ],
  css: {  
    preprocessorOptions: {  
      scss: {  
        // 取消sass废弃API的报警
        silenceDeprecations: ['legacy-js-api', 'color-functions', 'import'],  
      },  
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5172,
    open: false,
    // 配置HMR (热重载) WebSocket
    hmr: {
      port: 5172,
      host: '0.0.0.0'
    },
    // 添加代理配置解决混合内容问题
    proxy: {
      '/api': {
        target: '',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        secure: false // 允许代理到HTTP服务器
      }
    },
  },
})
