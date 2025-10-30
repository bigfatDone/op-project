<template>
  <van-popup
    v-model="show"
    round
    position="right"
    :style="{ height: '100%' }"
    @close="onclose"
  >
    <div style="background-color: white;width: 65vw;padding: 15px;">
      <van-collapse v-model="activeNames">
        <van-collapse-item title="所属事业部" name="1">
          <template #title>
            <div>
              <van-icon name="apps-o" style="padding-right: 5px" />所属事业部
            </div>
          </template>
          <van-radio-group
            v-model="belongMarketClassify"
            checked-color="#ff771c"
          >
            <van-cell-group>
              <van-cell
                :title="_b.belongMarketClassifyName"
                clickable
                @click="belongMarketClassify = _b.belongMarketClassify"
                v-for="(_b, _i) in belongMarketClassifies"
                :key="_i"
              >
                <template #right-icon>
                  <van-radio :name="_b.belongMarketClassify" />
                </template>
              </van-cell>
            </van-cell-group>
          </van-radio-group>
        </van-collapse-item>
        <van-collapse-item title="活动类型" name="2">
          <template #title>
            <div>
              <van-icon name="apps-o" style="padding-right: 5px" />活动类型
            </div>
          </template>
          <van-radio-group v-model="activityType" checked-color="#ff771c">
            <van-cell-group>
              <van-cell title="征订" clickable @click="activityType = '1'">
                <template #right-icon>
                  <van-radio name="1" />
                </template>
              </van-cell>
            </van-cell-group>
          </van-radio-group>
        </van-collapse-item>
      </van-collapse>
      <van-goods-action>
        <van-goods-action-button type="text" text="重置" @click="reset" />
        <van-goods-action-button
          type="primary"
          text="确认"
          @click="onConfirm"
          color="#ff771c"
        />
      </van-goods-action>
    </div>
  </van-popup>
</template>

<script>
import Vue from "vue";
import {
  Search,
  Icon,
  Sticky,
  Popup,
  PullRefresh,
  List,
  Divider,
  Collapse,
  CollapseItem,
  RadioGroup,
  Radio,
  CellGroup,
  Cell,
  GoodsAction,
  GoodsActionButton
} from "vant";
import req from "@/request";

Vue.use(Radio);
Vue.use(RadioGroup);
Vue.use(Search);
Vue.use(Icon);
Vue.use(Sticky);
Vue.use(Popup);
Vue.use(PullRefresh);
Vue.use(Divider);
Vue.use(List);
Vue.use(Collapse);
Vue.use(CollapseItem);
Vue.use(Cell);
Vue.use(CellGroup);
Vue.use(GoodsAction);
Vue.use(GoodsActionButton);
export default {
  name: "BelongMarketClassifyPopup",
  model: {
    name: "value",
    event: "input"
  },
  props: {
    value: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      activeNames: ["1", "2"],
      belongMarketClassifies: [],
      belongMarketClassify: "",
      activityType: ""
    };
  },
  computed: {
    show: {
      get: function() {
        return this.value;
      },
      set: function(val) {
        this.$emit("input", val);
      }
    }
  },
  mounted() {
    this.activityInstanceWorkflowRela();
  },
  methods: {
    async activityInstanceWorkflowRela() {
      const { status, data } = await req
        .post(
          `${window.apiageway}/comprehensive/activityInstanceWorkflowRela/page`,
          {
            pageNo: 1,
            pageSize: 100
          }
        )
        .then(res => res.data);
      if (status) {
        this.belongMarketClassifies = data.records;
        console.log(data);
      }
    },
    onclose() {
      this.$emit("input", false);
      this.$emit("close", false);
    },
    onConfirm() {
      this.$emit("on-confirm", {
        belongMarketClassify: this.belongMarketClassify,
        activityType: this.activityType
      });
      this.$emit("input", false);
    },
    reset() {
      this.belongMarketClassify = "";
      this.activityType = "";
    }
  }
};
</script>

<style scoped>
::v-deep .van-goods-action .van-button {
  border-radius: 0 !important;
  margin: 0;
}
::v-deep .van-goods-action {
  height: 40px;
}
</style>
