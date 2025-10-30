<template>
  <div class="header-box">
    <div class="logo">
      <img v-if="logo" :src="logo" alt="营销统一授权中心">
    </div>
  </div>
</template>

<script>
export default {
  name: "Header",
  props: {
    logo: String,
    widthClass: {
      type: String,
      default: 'lg:w-10/12'
    }
  }
}
</script>

<style lang="scss" scoped>
.header-box{
  @apply flex justify-center lg:items-end items-center bg-white bg-opacity-50 lg:bg-opacity-0 w-full h-[110px];
  .logo{
    @apply lg:w-10/12 md:w-full;

  }
  img{
    @apply h-[38px] block;
  }
}
</style>
