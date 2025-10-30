<template>
  <div id="default-page" class="default-page" :style="{ backgroundImage: `url('${backgroundImage}')` }">
    <Header  :logo="logo" :width-class="`lg:w-[92%]`" />
    <slot />
    <Footer :icpIcon="$assets.icpIcon" />
    <FloatButtonList />
  </div>
</template>

<script lang="ts" setup>
import Footer from "~/components/Footer.vue";
import Header from "~/components/Header.vue";
import { onMounted } from "#imports";
const { $assets, _route } = useNuxtApp()
const logo = ref('')

const backgroundImage = ref('')
onMounted(async () => {
  logo.value = $assets.logo
  backgroundImage.value = $assets.advertBg
})

</script>

<style lang="scss">
.default-page{
  @apply flex flex-1 w-full h-screen flex-col items-center box-content relative;
  background-repeat: no-repeat;
  background-size: cover;
}
#default-page{
  position: relative;
  .particles-js-canvas-el{
    position: absolute;
    left: 0;
    top: 0;
    z-index: 1;
  }
  .login-form{
    z-index: 99;
  }
}
.box{
  background-repeat: no-repeat;
  background-position: center left;
  background-attachment: fixed;
  -webkit-background-size: cover;
  -moz-background-size: cover;
  -o-background-size: cover;
  background-size: cover;
}

.customer-service-container{
  bottom: 280px !important;
  z-index: 100;
}
@media (min-width: 768px) and (max-width: 1024px) {
  .customer-service-container{
    height: 80px !important;
    bottom: 80px !important;
  }
}
@media (max-width: 768px) {
    .customer-service-container{
      height: 40px !important;
      bottom: 80px !important;
    }
}
</style>
