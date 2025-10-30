<template>
  <div class="filterPopup">
    <van-popup
      v-model="showStatus"
      position="bottom"
      :closeable="true"
      round
      :style="{ height: '80%' }"
    >
      <h3>{{ configData.title }}</h3>
      <div v-if="isSelectDate">
        <div class="name">空档老师日期选择</div>
        <TimePicker
          ref="timeRange"
          v-model="timeRange"
          :disabled="timePickerDisabled"
        />
      </div>
      <template v-for="(item, index) in configData.dataList">
        <div
          :key="index"
          v-if="Array.isArray(item.list) && item.list.length > 0"
        >
          <div class="name">{{ item.label }}</div>
          <van-row type="flex" class="content">
            <van-col
              span="11"
              v-for="(it, idx) in item.list"
              :key="idx"
              :offset="idx % 2 === 0 ? 0 : 1"
            >
              <div
                :class="[
                  'default',
                  'ellipsis',
                  { 'is-select': it.selected },
                  { is_disabled: it.disabled }
                ]"
                @click="handlerSelect(item.list, idx, item)"
              >
                {{ it.name }}
              </div>
            </van-col>
          </van-row>
        </div>
      </template>
      <div class="bottom"></div>
      <div class="submit">
        <el-button type="default" @click="cancele()">重置</el-button>
        <el-button type="primary" @click="submit()">确定</el-button>
      </div>
    </van-popup>
  </div>
</template>

<script>
import Vue from "vue";
import { mapState } from "vuex";
import { Popup, Toast } from "vant";
import TimePicker from "@/components/selector/TimePicker.vue";
// Vue.use(Popup);

export default {
  name: "filterPopup",
  components: {
    [Popup.name]: Popup,
    TimePicker
  },
  props: {
    filerConfig: {
      type: Object,
      default: () => {
        return { title: "", dataList: [] };
      }
    },
    isSelectDate: {
      type: Boolean,
      default: false
    },
    selectDate: {
      type: Array,
      default: () => {
        return [null, null];
      }
    }
  },
  watch: {
    filerConfig: {
      handler(val) {
        this.configData = JSON.parse(JSON.stringify(val));
      },
      deep: true,
      immediate: true
    },
    configData: {
      handler(val) {
        let djType = this.getDjType();
        this.timePickerDisabled = this.neutralDjType.includes(djType)
          ? true
          : false;
      },
      deep: true
    },
    timeRange: {
      handler(val) {
        if (val && val[0]) {
          if (
            this.configData &&
            this.configData.dataList &&
            this.configData.dataList.length
          ) {
            this.configData.dataList.find(item => {
              if (item.key == "DJ_TYPE_") {
                if (item.list && item.list.length) {
                  item.list.forEach(subItem => {
                    subItem.disabled = this.neutralDjType.includes(
                      subItem.value
                    )
                      ? true
                      : false;
                  });
                }
                return true;
              }
              return false;
            });
          }
        }
      },
      deep: true
    }
  },
  computed: {
    ...mapState({
      brandCategorys: state => {
        return state.ucenterDic.brandCategorys;
      }
    })
  },
  data() {
    return {
      configData: {},
      showStatus: false,
      timePickerDisabled: false,
      neutralDjType: ["ZSSJDJ", "PMSJDJ"],
      timeRange: [null, null]
    };
  },
  methods: {
    async getFlowObj(djType) {
      return new Promise((resolve, reject) => {
        const classify = this.$route.query.classify;
        this.$loading({ fullscreen: true });
        this.$http
          .post("${portal}/assp/flowSelect/v1/getList", {
            businessOnlineId: classify,
            djType: djType
          })
          .then(res => {
            this.$loading().close();
            if (
              res.data.status &&
              res.data.data &&
              res.data.data[0] &&
              res.data.data[0].flowDefId
            ) {
              resolve(true);
            } else {
              Toast("您当前商场所属品牌品类无法发起该点将,请联系商场管理员!");
              reject(false);
            }
          });
      });
    },
    async handlerSelect(list, idx, item) {
      if (list[idx].disabled) return;
      // if (
      //   item.key === "DJ_TYPE_" &&
      //   list[idx].value &&
      //   !list[idx].value.includes(",")
      // ) {
      //   await this.getFlowObj(list[idx].value);
      // }
      list.forEach((item, index) => {
        if (idx === index) {
          item.selected = true;
        } else {
          item.selected = false;
        }
      });
    },
    openPage() {
      if (this.isSelectDate || this.hasConfigData()) this.showStatus = true;
      else Toast("无筛选项");
    },
    hasConfigData() {
      return this.configData &&
        this.configData.dataList &&
        this.configData.dataList.length
        ? true
        : false;
    },
    cancele() {
      // 重置
      if (this.hasConfigData()) {
        this.configData.dataList.forEach(item => {
          if (item.list && item.list.length) {
            item.list.forEach((subItem, index) => {
              subItem.selected = index == 0 ? true : false;
              subItem.disabled = false;
            });
          }
        });
      }
      if (this.isSelectDate) this.$refs.timeRange.setVal([null, null]);
      this.submit();
    },
    getDjType() {
      if (this.hasConfigData()) {
        let choObj = this.configData.dataList.find(item => {
          return item.key == "DJ_TYPE_";
        });
        if (choObj && choObj.list && choObj.list.length) {
          let choDjType = choObj.list.find(item => {
            return item.selected;
          });
          if (choDjType) return choDjType.value;
        }
      }
      return "";
    },
    submit() {
      if (this.isSelectDate) {
        let djType = this.getDjType();
        if (
          this.timeRange[0] &&
          djType &&
          this.neutralDjType.includes(djType)
        ) {
          Toast("展示设计点将和平面设计点将没有空挡老师，不能选择空档老师日期");
          return;
        }
        this.$emit("update:selectDate", this.timeRange);
      }
      this.$emit("update:filerConfig", this.configData);
      this.$emit("handleSelect", true);
      this.showStatus = false;
    }
  }
};
</script>

<style scoped>
.filterPopup {
  font-size: 13px;
  text-align: left;
  line-height: 1.2;
}
h3 {
  text-align: center;
}

.content {
  padding-left: 20px;
}
.name {
  font-size: 14px;
  color: rgba(0, 0, 0, 1);
  font-weight: bold;
  padding: 10px 16px;
}
.default {
  color: #323233;
  background-color: #fff;
  border: 1px solid #ebedf0;
  width: 100%;
  margin-bottom: 15px;
  text-align: center;
  padding: 5px 10px;
  border-radius: 50px;
  box-sizing: border-box;
}
.is-select {
  color: #fff;
  background-color: rgba(245, 154, 35, 1);
  border: 1px solid rgba(245, 154, 35, 1);
}
.is_disabled {
  background: #ebedf0 !important;
  border-color: #ebedf0 !important;
}
.bottom {
  margin-bottom: 60px;
}
.submit {
  position: fixed;
  padding: 15px 0;
  display: flex;
  justify-content: center;
  align-content: center;
  bottom: 0;
  width: 100%;
  background-color: white;
}
.submit >>> .el-button {
  width: 30%;
  font-size: 15px;
}
.ellipsis {
  display: inline-block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  width: 100%;
}
.el-input__inner {
  border-color: #ebedf0 !important;
}
</style>
