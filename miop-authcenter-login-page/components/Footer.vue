<template>
  <div class="footer-box">
    <div class="footer-box__title">Copyright © 2023 www.oppein.com(欧派集团系统公共平台) All Rights Reserved.</div>
    <div class="footer-box__desc">
      <img :src="icpIcon" />
      <a href="https://beian.miit.gov.cn/" target="_blank" class="link">粤ICP备11072976号-7</a> </div>
  </div>
</template>

<script lang="ts" setup>
defineProps<{
  icpIcon: String
}>()
</script>

<style lang="scss" scoped>
.footer-box{
  @apply h-[80px] flex flex-col w-full text-center justify-center items-center font-normal;
  z-index: 99;
  color: var(--el-color-primary-light-3);
  &__title {
    @apply text-[12px] px-10 lg:p-0;
  }
  &__desc {
    @apply leading-[18px] mt-1 text-[12px];
  }
  img{
    @apply w-[16px] h-[18px] inline-block;
  }
  .link{
    @apply inline-block h-[18px] leading-[15px] ml-2;
  }
}
</style>
