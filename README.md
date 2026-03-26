# touch-weixin

基于 `uni-app + Vue 3 + Vite` 的微信小程序项目模板。

## 环境要求

- Node.js 18+
- npm 9+

## 安装依赖

```bash
npm install
```

## 本地开发

微信小程序开发：

```bash
npm run dev:mp-weixin
```

H5 开发：

```bash
npm run dev:h5
```

## 构建

构建微信小程序：

```bash
npm run build:mp-weixin
```

构建 H5：

```bash
npm run build:h5
```

微信小程序构建完成后，可使用微信开发者工具导入 `dist/build/mp-weixin` 目录运行。

## 环境变量

项目包含 `.env.development` 和 `.env.production` 占位配置，请根据实际接口地址与应用信息填写：

- `VITE_API_URL`
- `VITE_LOGIN_URL`
- `VITE_API_URL_TEST`
- `VITE_LOGIN_URL_TEST`
- `VITE_APPID`
- `VITE_APPID_TEST`

## 已验证

已在当前项目目录执行并通过：

```bash
npm install
npm run build:mp-weixin
npm run build:h5
```
