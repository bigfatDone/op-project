<template>
  <div class="ninePalace">
    <div class="ninePalace_wrapper">
      <div
        class="ninePalace_wrapper-item"
        :style="itemWidthStyle"
        v-for="(item, index) in ninePalaceData"
        :key="index"
        @click="goto(item)"
      >
        <div class="image">
          <img @load="loadImg()" :src="`${ossPath}${item.img}`" alt="" @error="imgError()"/>
        </div>
        <p class="title">{{ item.name }}</p>
      </div>
    </div>
  </div>
</template>

<script>
import { imgError } from "@/mixins/imgError.js";
export default {
  mixins: [imgError],
  name: "commonNinePalace",
  props: {
    ninePalaceData: {
      type: Array,
      default: () => {
        return [];
      },
    },
    colQty: {
      type: Number,
      default: 5,
    },
  },
  data() {
    return {
      ossPath: window.context.oss,
    };
  },
  computed: {
    itemWidthStyle() {
      return `width: ${100 / this.colQty}vw`;
    },
  },
  methods: {
    goto(item) {
      console.log(item);
    },
    loadImg() {
      this.$emit("loadImg");
    },
  },
};
</script>

<style lang="postcss" scoped>
.ninePalace_wrapper {
  background-color: #fff;
  width: 100%;
  padding-bottom: 10px;
  border-radius: 6px;
  margin: 0 auto;
  white-space: nowrap;
}
.ninePalace_wrapper-item {
  position: relative;
  text-align: center;
  padding: 0 5px;
  box-sizing: border-box;
  margin-top: 8px;
  font-size: 12px;
  height: 10vh;
  display: inline-block;
}
.ninePalace_wrapper-item .image {
  width: 100%;
  height: calc(100% - 2em);
  flex: 1;
  overflow: hidden;
}
.ninePalace_wrapper-item .image img {
  display: block;
  height: 100%;
  object-fit: contain;
  vertical-align: middle;
  margin: auto;
  width: 100%;
}
.ninePalace_wrapper-item .title {
  white-space: nowrap;
  overflow: hidden;
  line-height: 1.2;
  color: #000;
  margin-top: 8px;
}
</style>
