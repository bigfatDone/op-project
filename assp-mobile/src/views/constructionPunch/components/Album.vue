<script>
import { Image as VanImage, ImagePreview } from "vant";
export default {
  name: "Album",
  components: {
    // eslint-disable-next-line vue/no-unused-components
    [VanImage.name]: VanImage
  },
  props: {
    list: {
      type: Array,
      default: () => []
    },
    size: {
      type: String,
      default: "90"
    },
    showSum: {
      type: Number,
      default: 0
    }
  },
  computed: {
    imgSize() {
      return `calc((100% - 10px)/3)`;
    },
    imgList() {
      return this.list.map(el => {
        if (typeof el !== "string") {
          return el.url;
        }
        console.log(el);
        return el;
      });
    }
  },
  methods: {
    onPreview(startPosition) {
      if (this.imgList.length) {
        ImagePreview(this.imgList, startPosition);
      }
    }
  }
};
</script>

<template>
  <div class="album">
    <van-image
      :width="imgSize"
      :height="size"
      :src="img"
      v-for="(img, index) in showSum > 0
        ? imgList.filter((_, _index) => _index <= showSum - 1)
        : imgList"
      :key="index"
      :style="{
        marginRight: (index + 1) % 3 === 0 ? '0' : '5px',
        marginBottom: '5px'
      }"
      @click="onPreview(index)"
    />
  </div>
</template>

<style lang="scss" scoped>
.album {
  display: flex;
  flex-flow: wrap;
  .van-image {
    border-radius: 6px;
    overflow: hidden;
  }
}
::v-deep {
  .van-image__img,
  .van-image__error,
  .van-image__loading {
    object-fit: cover;
  }
}
</style>
