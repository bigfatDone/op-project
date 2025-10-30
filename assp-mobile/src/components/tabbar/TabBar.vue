<template>
  <div class="tab-bar" style="height: 55px;">
    <van-tabbar v-model="active" @change="onChange">
      <!-- <van-tabbar-item icon="home-o">首页</van-tabbar-item>
        <van-tabbar-item icon="wap-nav">工作台</van-tabbar-item>
        &lt;!&ndash; <van-tabbar-item icon="friends-o">联系人</van-tabbar-item> &ndash;&gt;
        <van-tabbar-item icon="setting-o">我的</van-tabbar-item>-->
    </van-tabbar>
  </div>
</template>

<script>
import { Tabbar, TabbarItem } from "vant";
export default {
  components: {
    [Tabbar.name]: Tabbar,
    [TabbarItem.name]: TabbarItem
  },
  props: ["activeIndex"],
  data() {
    return {
      active: this.activeIndex
    };
  },
  methods: {
    onChange(event) {
      switch (this.active) {
        case 0:
          this.$router.push("/home");
          break;
        case 1:
          this.$router.push("/work");
          break;
        // case 2:
        //   this.$router.push('/mailList');
        //   break;
        case 2:
          this.$router.push("/personal");
          break;
        default:
          this.$router.push("/home");
          break;
      }
    }
  }
};
</script>
