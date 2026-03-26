<template>
  <up-tabbar
    :value="current"
    @change="changeValue"
    :fixed="true"
    placeholder
    :border="false"
    :safeAreaInsetBottom="true"
    activeColor="#117F92"
  >
    <up-tabbar-item 
      v-for="(item, index) in barList"
      class="custom-barItem"
      :class="current === index ? 'custom-barItem-active' : ''"
      :key="`bar-${index}`"
      :text="item.text"
      @click="goPath(item.path, { type: 'reLaunch' })"
    >
      <template #active-icon>
        <image
          class="w-36rpx h-36rpx"
          :src="getImageUrl(item.active,'svg','svgs')"
        ></image>
      </template>
      <template #inactive-icon>
        <image
          class="w-36rpx h-36rpx"
          :src="getImageUrl(item.icon,'svg','svgs')"
        ></image>
      </template>
    </up-tabbar-item>
  </up-tabbar>
</template>
<script setup>
import { ref } from 'vue';
import { getImageUrl, goPath } from '@/utils/index.js';

const current = ref(0);
const barList = [
  {
    text: '配置',
    icon: 'config',
    active: 'config-active',
    path: '/pages/index/index'
  },
];
const changeValue = (value) => {
  current.value = value;
}

const setCurrent = () => {
  // 获取当前页面栈实例数组
  const pages = getCurrentPages();
  // 获取当前页面对象（数组最后一项）
  const currentPage = pages[pages.length - 1];
  // 获取当前页面路径（如：pages/index/index）
  const route = currentPage.route;
  const index = barList.findIndex((item) => item.path.indexOf(route) !== -1);
  console.log(index)
  if (index !== -1) {
    current.value = index;
  }
}
setCurrent();

</script>
<style scoped lang="scss">
:deep(.u-tabbar__content__item-wrapper) {
  padding: 16rpx 16rpx;
  height: 120rpx;
  box-sizing: border-box;
  .custom-barItem {
    height: 88rpx;
    &-active {
      background-color: rgba($color: #87CDD0, $alpha: 0.5);
      border-radius: 44rpx;
    }
  }
}
</style>
<style>
.u-tabbar {
  height: 0;
  display: block !important;
  flex: none !important;
}
</style>