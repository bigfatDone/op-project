<script setup>

</script>

<template>
  <view  class="order-info" style="background-color: #FFFFFF;padding: 15px;">
    <view style="display: flex">
      <wd-skeleton :row-col="[{ size: '38px', type: 'circle' }]" />
      <wd-skeleton :custom-style="{ width: '100%', marginLeft: '12px', marginTop: '12px' }" :row-col="[{ width: '100%' }]" />
    </view>
    <view style="display: flex; margin-top: 20px">
      <wd-skeleton :custom-style="{ width: '100%', marginLeft: '0px' }" :row-col="[
        { width: '100%' },
        { width: '100%' },
        { width: '100%' },
        { width: '100%' },
        ]" />
    </view>
  </view>
</template>

<style scoped lang="scss">

</style>
