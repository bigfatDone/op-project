<template>
  <div class="condition">
    <HeaderBar> <span slot="title">选择点将流程</span> </HeaderBar>
    <div class="name">所属事业部:</div>
    <van-row type="flex" class="content">
      <van-col
        span="20"
        v-for="(item, index) in lineColumns"
        :key="index"
        :offset="1"
      >
        <div
          :class="[
            'default',
            'ellipsis',
            { 'is-select': selectIndex == index }
          ]"
          @click="lineonConfirm(item, index)"
        >
          {{ item.businessLineName }} - {{ djTypes[item.djType] }}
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
import req from "@/request.js";

export default {
  components: {},
  data() {
    return {
      djsId: this.$route.params.djsId,
      djTypes: {},
      djsData: {},
      lineColumns: [],
      selectItem: null,
      selectIndex: -1
    };
  },
  created() {
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.$loading().close();
      const dicDjTypeList = res["djlx"];
      this.djTypes = {};
      dicDjTypeList.forEach(item => {
        this.djTypes[item.key] = item.name;
      });
      this.getDjsData();
    });
  },
  methods: {
    getDjsData() {
      req
        .get("${portal}/assp/djsInfo/v1/getJson?id=" + this.djsId)
        .then(res => {
          console.log(res);
          this.djsData = res.data;
          if (
            res.data &&
            res.data.djsInfo &&
            res.data.djsInfo.djsServiceInfoList &&
            res.data.djsInfo.djsServiceInfoList.length
          ) {
            this.lineColumns = res.data.djsInfo.djsServiceInfoList;
            if (this.lineColumns.length == 1)
              this.toDjsDetail(this.lineColumns[0]);
            else this.lineonConfirm(this.lineColumns[0], 0);
          } else {
            this.$toast("没有点将类型！");
            setTimeout(() => {
              this.$router.push("/home");
            }, 2000);
          }
        });
    },
    toDjsDetail(item) {
      this.$router.push({
        path: "/pointGeneralGet/" + this.djsId + "/show",
        query: {
          BUSINESS_ONLINE_ID_: item.businessLineId,
          DJS_TYPE_: item.djType
        }
      });
    },
    starDj() {
      this.toDjsDetail(this.selectItem);
    },
    lineonConfirm(item, index) {
      this.selectIndex = index;
      this.selectItem = item;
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
  margin-bottom: 15px;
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
  max-height: calc(100% - 196px);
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
