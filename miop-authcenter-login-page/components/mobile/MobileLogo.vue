<script setup lang="ts">
import {fullPathByOSS} from "~/utils/ossPath";
const route = useRoute();
const logo = fullPathByOSS(`theme/mobile/${route.query?.appCode || "assp"}/logo.png`)
const welcome = fullPathByOSS(`theme/mobile/${route.query?.appCode || "assp"}/welcome.png`)
</script>

<template>
  <div class="mobile-logo px-[24px] pt-[30px]">
    <div class="mobile-logo__bg hidden"></div>
    <div class="flex justify-between pt-[50px] pb-[60px]">
      <div class="leading-10">
        <img class="welcome" :src="welcome" alt="welcome" />
        <slot></slot>
      </div>
      <img class="logo ml-auto" :src="logo" alt="">
    </div>
  </div>

</template>

<style lang="scss" scoped>
.mobile-logo {
  background-image: linear-gradient(180deg, #D7F5EB 0%, #FFFFFF 100%);
  position: relative;
  .welcome {
    @apply h-[30px];
  }
  .logo {
    @apply h-[60px] w-[60px];
  }
  &__bg {
    position: absolute;
    top: 0;
    right: 0;
    z-index: 1;
    width: 351.82px;
    height: 294.08px;
    opacity: 0.12;
    transform: rotate(-33deg);
    background-image: linear-gradient(180deg, #3ECD9D 0%, #A6FFE3 100%);
    box-shadow: 0 16px 20px 0 #D5FFF2;
  }
}
</style>
