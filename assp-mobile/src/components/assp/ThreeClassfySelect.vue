<template>
  <div class="condition">
    <HeaderBar> <span slot="title">选择点将门户</span> </HeaderBar>
    <van-row type="flex" class="content">
      <van-col
        span="10"
        v-for="(item, index) in threeClassifyList"
        :key="index"
        :offset="index % 2 === 0 ? 1 : 2"
      >
        <div
          @click="lineonConfirm(item, index)"
          :class="[
            'default',
            'ellipsis',
            { 'is-select': selectLine === item.code }
          ]"
        >
          {{ item.value }}
        </div>
      </van-col>
    </van-row>
    <div class="btn-content">
      <van-button class="start-dj" type="primary" block @click="starDj"
        >开始点将</van-button
      >
    </div>
  </div>
</template>

<script>
export default {
  name: "selectDjScondition",
  data() {
    return {
      threeClassifyList: [
        { value: "欧派营销第一事业部", code: "yiguiDj" },
        { value: "欧派营销第二事业部", code: "chuguiDj" },
        { value: "欧派营销第三事业部", code: "dajiajuDj" }
      ],
      selectLine: ""
    };
  },
  methods: {
    starDj() {
      if (!this.selectLine) {
        this.$message("请选择事业部");
        return;
      }
      this.$router.push({
        path: this.selectLine,
        query: {
          isToLogin: this.selectLine
        }
      });
    },
    lineonConfirm(item) {
      this.selectLine = item.code;
    }
  }
};
</script>
<style scoped>
.condition {
  height: 100%;
  width: 100%;
  background-color: #f5f5f5;
}
div >>> .van-cell:not(:last-child)::after {
  position: absolute;
  box-sizing: border-box;
  content: " ";
  pointer-events: none;
  right: 0;
  bottom: 0;
  left: 0px !important;
  border-bottom: 1px solid #ebedf0;
  -webkit-transform: scaleY(0.5);
  transform: scaleY(0.5);
}

div >>> .van-field__label {
  color: rgba(0, 0, 0, 1);
  -webkit-box-flex: 0;
  -webkit-flex: none;
  flex: none;
  box-sizing: border-box;
  width: 80px;
}

.title-divider {
  margin: 0;
  padding: 10px 10px 10px;
  color: rgba(69, 90, 100, 0.6);
  font-weight: normal;
  font-size: 14px;
  line-height: 16px;
  background: #f7f8fa;
  text-align: center;
}
.name {
  font-size: 15px;
  color: rgba(0, 0, 0, 1);
  font-weight: bold;
  padding: 12px 16px 18px 24px;
  margin-top: 12px;
  background-color: white;
}
.default {
  color: #323233;
  background-color: #f5f5f5;
  border: 1px solid #ebedf0;
  width: 100%;
  margin: 7px 0;
  text-align: center;
  padding: 8px 14px;
  border-radius: 50px;
  box-sizing: border-box;
}
.is-select {
  color: #fff;
  background-color: rgba(255, 127, 38, 1);
  border: 1px solid rgba(255, 127, 38, 1);
}
.content {
  max-height: 35%;
  overflow: auto;
  background-color: white;
}
.btn-content {
  position: fixed;
  bottom: 0;
  width: 100%;
  height: 73px;
  background: #ffffff;
}
.start-dj {
  margin: 12px;
  font-size: 18px;
  width: calc(100% - 24px);
  background-color: rgba(255, 127, 38, 1);
  border-color: rgba(255, 127, 38, 1);
  padding: 12px;
  border-radius: 4px;
}
.ellipsis {
  display: inline-block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  width: 100%;
}
</style>
