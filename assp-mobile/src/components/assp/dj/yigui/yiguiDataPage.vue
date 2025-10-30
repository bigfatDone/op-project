<template>
  <div>
    <HeaderBar
      ><span slot="title">{{ title[activeIndex] }}</span>
    </HeaderBar>
    <div
      class="neck_warp"
      :style="activeIndex != 2 ? 'padding-right: 55px' : ''"
    >
      <div>
        <van-tabs
          v-model="djTypeActive"
          color="#FF7F26"
          title-active-color="#FF7F26"
          line-height="2px"
        >
          <van-tab
            v-for="(item, index) in djTypeList"
            :title="item.djTypeName"
            :key="index"
          >
          </van-tab>
        </van-tabs>
      </div>
      <div v-if="activeIndex != 2" class="filter" @click="showFilter">
        <van-icon name="filter-o" />筛选
      </div>
    </div>
    <div class="btn_warp">
      <div>
        <div
          @click="clickBtn(0)"
          :class="timeType == 0 ? 'btn_active' : 'btn_item'"
        >
          本月
        </div>
      </div>
      <div>
        <div
          @click="clickBtn(1)"
          :class="timeType == 1 ? 'btn_active' : 'btn_item'"
        >
          本年
        </div>
      </div>
    </div>
    <HeroesList
      v-if="activeIndex == 2"
      :classify="classify"
      :djType="djType"
      :selectedTime="selectedTime"
    ></HeroesList>
  </div>
</template>
<script>
import HeroesList from "./heroesList.vue";

export default {
  components: {
    HeroesList
  },
  data() {
    const params = this.$route.params || {};
    return {
      title: ["点将看板", "满意度看板", "英雄榜单"],
      activeIndex: 2,
      classify: params.classify || "OP-YG0",
      djTypeList: [], //this.formatDjType(params.djTypeList),
      djTypeActive: 0,
      timeType: 0,
      curTime: ""
    };
  },
  computed: {
    djType() {
      if (this.djTypeList && this.djTypeList[this.djTypeActive]) {
        return this.djTypeList[this.djTypeActive].djType;
      }
      return "";
    },
    selectedTime() {
      if (this.timeType == 0) {
        let date = new Date();
        return [
          date.format("yyyy-MM") + "-01 00:00:00",
          date.format("yyyy-MM-dd hh:mm:ss")
        ];
      } else if (this.timeType == 1) {
        let date = new Date();
        return [
          date.getFullYear() + "-01-01 00:00:00",
          date.format("yyyy-MM-dd hh:mm:ss")
        ];
      } else {
        return this.curTime;
      }
    }
  },
  watch: {
    djTypeActive(nval) {
      console.log(this.djTypeList[nval]);
    }
  },
  created() {
    if (this.djTypeList.length < 2) {
      this.$store.dispatch("ucenterDic/allClassifyAndDjType").then(res => {
        for (let i = 0; i < res.length; i++) {
          if (res[i].businessLineId == this.classify) {
            this.djTypeList = this.formatDjType(res[i].djTypeList);
            break;
          }
        }
      });
    }
  },
  methods: {
    formatDjType(oriDjTypeList) {
      var djTypeList = [{ djTypeName: "全部" }];
      if (oriDjTypeList && oriDjTypeList.length) {
        oriDjTypeList.forEach(item => {
          if (item.djType != "PMSJDJ" && item.djType != "ZSSJDJ") {
            djTypeList.push(item);
          }
        });
      }
      return djTypeList;
    },
    clickBtn(type) {
      if (type != this.timeType) {
        this.timeType = type;
      }
    },
    showFilter() {}
  }
};
</script>
<style lang="scss" scoped>
.neck_warp {
  box-sizing: border-box;
  position: relative;
  .filter {
    position: absolute;
    top: 2px;
    right: 5px;
    width: 50px;
    height: 40px;
    line-height: 40px;
    text-align: center;
    color: #444;
  }
  .filter:active {
    color: #ff7f26;
  }
}
.btn_warp {
  padding: 20px 10px 10px;
  box-sizing: border-box;
  div {
    box-sizing: border-box;
    display: inline-block;
    width: 50%;
    padding: 0 10px;
    div {
      box-sizing: border-box;
      width: 100%;
      height: 36px;
      line-height: 34px;
      text-align: center;
      border-radius: 17px;
    }
  }
}
.btn_item {
  border: 1px solid #bbb;
  color: #000;
}
.btn_item:active {
  opacity: 0.5;
}
.btn_item:active,
.btn_active {
  background-color: #ff7f26;
  border: 1px solid #ff7f26;
  color: #fff;
  font-weight: bold;
}
</style>
