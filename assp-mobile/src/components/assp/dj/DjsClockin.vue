<template>
  <div>
    <HeaderBar> <span slot="title">点将师现场打卡</span> </HeaderBar>
    <el-scrollbar :style="'height:' + formContentHeight + 'px;'">
      <van-cell>
        <el-container>
          <el-main>
            <el-container>
              <el-main>
                <van-row type="flex">
                  <h3>{{ clockinData.procInst.subject }}</h3>
                  <br />
                </van-row>
                <van-row type="flex">
                  <span class="span"
                    >编号:<span class="spanP">{{
                      clockinData.procInst.id
                    }}</span></span
                  >
                </van-row>
                <van-row type="flex">
                  <van-col span="24"
                    ><span class="span"
                      >申请时间:<span class="spanP"
                        >{{ clockinData.procInst.createTime }}
                      </span></span
                    ></van-col
                  >
                </van-row>
                <van-row type="flex">
                  <van-col span="24"
                    ><span class="span"
                      >预计点将开始时间:<span class="spanP">{{
                        clockinData.formData.djsqjb.PREDICT_START_TIME_
                      }}</span></span
                    ></van-col
                  >
                </van-row>
                <van-row type="flex">
                  <van-col span="24"
                    ><span class="span"
                      >预计点将开始时间:<span class="spanP">{{
                        clockinData.formData.djsqjb.PREDICT_END_TIIME_
                      }}</span></span
                    ></van-col
                  >
                </van-row>
                <br />
                <van-row type="flex">
                  <span class="remark"
                    >点将师需在点将服务期间到商场现场打卡，需开通手机系统的定位服务</span
                  >
                </van-row>
                <br />
                <van-row type="flex">
                  <van-col span="24">
                    <span class="span"
                      >当前定位:<br />
                      <span v-if="address" class="spanP">{{ address }}</span>
                      <span
                        v-else
                        style="color:red;"
                        @click="getCurrentPosition()"
                        >获取地理位置失败点击重新获取</span
                      >
                    </span>
                  </van-col>
                </van-row>
              </el-main>
            </el-container>
          </el-main>
        </el-container>
      </van-cell>
    </el-scrollbar>
    <el-button class="footer" @click="saveData" size="small">打卡</el-button>
  </div>
</template>

<script>
import req from "@/request.js";
import {
  Search,
  PullRefresh,
  List,
  Row,
  Col,
  Image,
  CellGroup,
  Cell,
  Field,
  Toast,
  Popup,
  Picker
} from "vant";
import { mapState, mapActions } from "vuex";
import deepmerge from "deepmerge";
import amapApi from "@/helper/amapApinew.js";

export default {
  name: "selectDjList",
  components: {
    [Search.name]: Search,
    [PullRefresh.name]: PullRefresh,
    [List.name]: List,
    [Row.name]: Row,
    [Cell.name]: Cell,
    [Col.name]: Col,
    [Field.name]: Field,
    [Image.name]: Image,
    [CellGroup.name]: CellGroup,
    [Toast.name]: Toast,
    [Popup.name]: Popup,
    [Picker.name]: Picker
  },
  computed: mapState({
    currentUser: state => {
      return state.login.currentUser ? state.login.currentUser : {};
    }
  }),
  data() {
    return {
      bpmRunTime: req.getContext().bpmRunTime,
      clockinData: { formData: { djsqjb: {} }, procInst: {} },
      address: null
    };
  },
  async created() {
    await amapApi.initMap();
    this.loadData();
    this.initHeight();
  },
  methods: {
    async getCurrentPosition() {
      let res = null;
      try {
        res = await amapApi.geoLocation();
        this.address = res.formattedAddress;
      } catch (error) {
        this.$message('无法获取您的位置信息,请到手机系统设置中打开定位服务才能填报，并允许"我的欧派"使用定位服务');
      }
    },
    initHeight() {
      if (window.innerHeight) {
        this.formContentHeight = window.innerHeight;
      } else if (document.body && document.body.clientHeight) {
        this.formContentHeight = document.body.clientHeight;
      }
      this.formContentHeight = this.formContentHeight - 100;
    },
    loadData() {
      req
        .get(
          this.bpmRunTime +
            "/runtime/instance/v1/getBoDataByInstId?instId=" +
            this.$route.params.instId
        )
        .then(res => {
          this.clockinData = res.data.value;
          this.getCurrentPosition();
        });
    },
    saveData() {
      if (!this.address) {
        Toast(
          '无法获取您的位置信息,请到手机系统设置中打开定位服务才能填报，并允许"我的欧派"使用定位服务'
        );
        return;
      }
      this.postData();
    },
    postData() {
      let params = {
        taskId: this.$route.params.taskId,
        address: this.address,
        businessId: ""
      };
      this.$loading();
      req
        .post(this.bpmRunTime + "/runtime/task/v1/djsClockin", params)
        .then(res => {
          if (res.data.state) {
            Toast("打卡成功");
            this.$router.back(-1);
          } else {
            Toast("打卡失败");
          }
        })
        .finally(() => {
          this.$loading().close();
        });
    }
  }
};
</script>
<style scoped>
.img {
  border-width: 0px;
  position: absolute;
  left: 0px;
  top: 0px;
  width: 80px;
  height: 96px;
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

.span {
  line-height: 25px;
  font-family: "PingFang-SC-Regular", "PingFang SC";
  text-decoration: none;
  color: #aaaaaa;
  text-align: left;
}

.radioButton {
  padding: 0px 3px;
}

.spanP {
  padding: 0px 0px 0px 10px;
  color: #333;
}
.van-cell__title {
  color: #7f7f7f;
}
.footer {
  text-align: center;
  height: 50px;
  position: fixed;
  bottom: 0;
  width: 100%;
  background: #fd8a2c;
  color: #fff;
  font-size: 14px;
}

.remark {
  color: #fd8a2c;
}
</style>
