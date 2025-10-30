<template>
  <div class="page_warp">
    <van-tabs
      v-model="typeActive"
      color="#FF7F26"
      title-active-color="#FF7F26"
      line-width="50%"
      swipeable
      animated
      background="none"
    >
      <van-tab v-for="(obj, i) in titleList" :title="titleList[i]" :key="i">
        <div class="heroes_table_title">
          <div class="heroes_item_fir" @click="showTip">
            <el-tooltip
              :value="showTooltip"
              class="item"
              effect="dark"
              content="点将师同分的情况下，更新时间在后的排名在前！"
              placement="top-start"
            >
              <i class="el-icon-question"></i>
            </el-tooltip>
          </div>
          <div class="heroes_item_sec">点将师</div>
          <div class="heroes_item_thr">所属部门</div>
          <div class="heroes_item_four">{{ titleList[i] }}</div>
        </div>
        <div
          class="heroes_table_warp"
          v-loading="loading"
          :style="{ height: tabPageHeight, overflow: 'auto' }"
        >
          <div class="tab_page_warp">
            <div
              class="heroes_table_item"
              v-for="(item, index) in dataList[i]"
              :key="index"
            >
              <div
                v-if="index < 3"
                :class="'heroes_item_fir heroes_item_index' + index"
              />
              <div class="heroes_item_fir" v-else>
                {{ index | format }}
              </div>
              <div class="heroes_item_sec">{{ item.djsName }}</div>
              <div class="heroes_item_thr">
                {{ item.djsDeptName }}
              </div>
              <div class="heroes_item_four">{{ item[attrList[i]] }}</div>
            </div>
          </div>
        </div>
      </van-tab>
    </van-tabs>
    <div class="bottom_line"></div>
  </div>
</template>
<script>
import req from "@/request.js";
export default {
  components: {},
  data() {
    return {
      typeActive: 0,
      dataList: [[], []],
      titleList: ["满意度", "服务天数"],
      attrList: ["averageSatisfaction", "actualServiceDays"],
      showTooltip: false,
      loading: false
    };
  },
  props: {
    classify: String,
    djType: String,
    selectedTime: Array
  },
  filters: {
    format(val) {
      val++;
      return val > 9 ? val : "0" + val;
    }
  },
  watch: {
    typeActive() {
      this.getData();
    },
    djType() {
      this.getData();
    },
    selectedTime() {
      this.getData();
    }
  },
  computed: {
    tabPageHeight() {
      return document.documentElement.clientHeight - 245 + "px";
    }
  },
  created() {
    this.getData();
  },
  methods: {
    showTip() {
      if (!this.showTooltip) {
        this.showTooltip = true;
        setTimeout(() => {
          this.showTooltip = false;
        }, 2000);
      }
    },
    getData() {
      this.loading = true;
      let params = {
        pageBean: { pageSize: 20, pageNo: 1 },
        businessLineId: this.classify,
        djType: this.djType,
        startTime: this.selectedTime[0],
        endTime: this.selectedTime[1],
        sortField: this.typeActive ? "actualServiceDays" : "averageSatisfaction"
      };
      req
        .post("${portal}/assp/djApplyBase/v1/djHeroPanelList", params)
        .then(res => {
          if (res.data.success) {
            this.dataList[this.typeActive] = res.data.data.rows;
          } else {
            this.dataList[this.typeActive] = [];
          }
        })
        .finally(() => {
          this.loading = false;
        });
    }
  }
};
</script>
<style lang="scss" scoped>
.page_warp {
  position: relative;
}
.bottom_line {
  position: absolute;
  left: 0;
  top: 41px;
  width: 100%;
  height: 3px;
  background: #eee;
}
.heroes_table_warp {
  box-sizing: border-box;
  padding: 0 8px 0 15px;
}
.heroes_table_title {
  height: 40px;
  line-height: 40px;
  font-size: 14px;
  color: #aaa;
  padding: 0 8px 0 15px;
  div {
    box-sizing: border-box;
    display: inline-block;
  }
  .heroes_item_sec {
    padding-left: 5px;
  }
  .heroes_item_thr {
    padding-left: 10px;
  }
}
.tab_page_warp {
  display: table;
  width: 100%;
  .heroes_table_item {
    display: table-row;
    padding: 0 10px;
    font-size: 16px;
    div {
      display: table-cell;
      vertical-align: middle;
      height: 40px;
      line-height: 16px;
    }
    .heroes_item_sec {
      color: #333;
    }
    .heroes_item_thr {
      color: #7f7f7f;
      font-size: 14px;
    }
    .heroes_item_four {
      color: #ff7f26;
    }
  }
}
.heroes_item_fir {
  width: 14%;
  padding-left: 7px;
  color: #7f7f7f;
}
.heroes_item_sec {
  width: 24%;
}
.heroes_item_thr {
  width: 42%;
}
.heroes_item_four {
  width: 20%;
  text-align: center;
}
.heroes_item_index0 {
  background: url("../../../../assets/img/heroesList0.png") left center/30px
    26px no-repeat;
}
.heroes_item_index1 {
  background: url("../../../../assets/img/heroesList1.png") left center/30px
    26px no-repeat;
}
.heroes_item_index2 {
  background: url("../../../../assets/img/heroesList2.png") left center/30px
    26px no-repeat;
}
</style>
