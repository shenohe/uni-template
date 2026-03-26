<template>
  <view class="index-page">
    <up-navbar
      title="应用配置"
      :autoBack="false"
      titleStyle="color: #222428; font-size: 32rpx; font-weight: medium; line-height: 44rpx;"
      height="88rpx"
      placeholder
    >
      <template #left>
        <text></text>
      </template>
    </up-navbar>
    <view class="content p-32rpx">
      <view v-for="item in list" :key="item.title" class="text-28rpx">
        <view class="flex items-center justify-between">
          <view class="flex items-center gap-32rpx">
            <image class="w-48rpx h-48rpx" :src="getImageUrl(item.icon,'svg','svgs')" mode="aspectFit"></image>
            <view >{{ item.title }}</view>
          </view>
          <text class="text-#117F92" @click="goPath(item.path)">配置</text>
        </view>
        <view class="h-1rpx bg-#CBCBCB mt-40rpx"></view>
      </view>
    </view>
    <tabbar />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { getImageUrl, goPath } from '@/utils'
import tabbar from '@/components/tabbar/index.vue'

const list = [
  {
    title: '连WIFI',
    icon: 'wifi',
    path: ''
  },
]
</script>
<style lang="scss" scoped>
.index-page {
  height: 100vh;
}
</style>