<template>
  <el-carousel height="200px">
    <el-carousel-item v-for="item in list" :key="item.id">
      <img :src="item.src" />
    </el-carousel-item>
  </el-carousel>
</template>
<script>
export default {
  data() {
    return {
      list: [
        { id: 1, src: require("@/assets/img/1.jpg") },
        { id: 2, src: require("@/assets/img/2.jpg") },
        { id: 3, src: require("@/assets/img/3.jpg") },
        { id: 4, src: require("@/assets/img/4.jpg") }
      ]
    };
  }
};
</script>
