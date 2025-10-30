<template>
  <div>
    <HeaderBar>
      <span slot="title">我的信息维护</span>
      <span slot="right">
        <div @click="see" style="color:#fff">详情</div>
      </span>
    </HeaderBar>
    <div class="xh_mb">
      <van-cell-group>
        <van-cell title="头像" center is-link @click="appUpload('UserPhoto')">
          <van-image width="100" height="100" :src="userPhoto" />
        </van-cell>
        <van-cell
          title="微信二维码"
          center
          is-link
          @click="appUpload('UserWechatQRCode')"
        >
          <van-image width="100" height="100" :src="wxQrCode" />
        </van-cell>
        <van-cell title="手机号" center is-link>
          <van-field
            v-model="djsAllInfo.djsInfo.mobile"
            placeholder="请输入用户名"
          />
        </van-cell>
      </van-cell-group>
      <van-cell title="个人简介" />
      <van-row style="padding: 0 10px">
        <p v-html="djsAllInfo.djsInfo.personalDesc" />
      </van-row>
      <van-cell>
        <template slot="title">
          <span style="color:#fd8a2c;margin-left:5px;font-size:14px;"
            >温磬提示:个人简介及案例展示请在PC端维护</span
          >
        </template>
      </van-cell>
    </div>
    <div class="footer">
      <el-button type="primary" size="small" @click="saveDjsInfo"
        >保存</el-button
      >
    </div>
    <van-popup v-model="showType" round position="bottom">
      <van-picker
        show-toolbar
        :columns="[
          { key: 'camera', value: '拍照' },
          { key: 'gallery', value: '相册' }
        ]"
        value-key="value"
        @cancel="showType = false"
        @confirm="onConfirm"
      />
    </van-popup>
  </div>
</template>

<script>
import req from "@/request.js";
import {
  // personalDesc: "<span>fhdsjhf</span>"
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
      portal: req.getContext().portal,
      djsAllInfo: { djsInfo: {} },
      goodServiceItems: [],
      showType: false,
      photoType: null,
      userPhoto: "/img/u833.png",
      wxQrCode: "/img/u836.png"
    };
  },
  created() {
    this.loadDjsInfo();
    this.initHeight();
    setTimeout(() => {
      window.addEventListener("resize", () => {
        window.scrollTo(0, 0);
        this.initHeight();
      });
      // 苹果
      window.addEventListener("focusout", () => {
        window.scrollTo(0, 0);
        this.initHeight();
      });
    }, 1000);
  },
  methods: {
    see() {
      // let routerObject=encodeURIComponent(Base64.encode(JSON.stringify(this.djsAllInfo)));
      // this.$router.push( '/djsInfoGet/'+routerObject)
      this.$router.push({
        path: "/pointGeneralGet/" + this.djsAllInfo.djsInfo.id + "/hide"
      });
    },
    appUpload(type) {
      this.showType = true;
      this.photoType = type;
    },
    onConfirm(val) {
      this.showType = false;
      let _this = this;
      if (val.key == "camera") {
        _this.$html5Plus.onPlusReady(() => {
          _this.$html5Plus.camera((status, res) => {
            if (status != 1) {
            } else {
              _this.$loading({ fullscreen: true });
              _this.$html5Plus.createUpload(
                res,
                true,
                _this.photoType,
                (status, data) => {
                  _this.onSuccess(status, data);
                }
              );
            }
          });
        });
      } else {
        _this.$html5Plus.onPlusReady(() => {
          _this.$html5Plus.pick((status, res) => {
            if (status != 1) {
            } else {
              _this.$loading();
              _this.$html5Plus.createUpload(
                res,
                true,
                _this.photoType,
                (status, data) => {
                  _this.onSuccess(status, data);
                }
              );
            }
          });
        });
      }
    },
    onSuccess(status, resText) {
      this.$loading().close();
      if (status) {
        let res = JSON.parse(resText);
        if (!res.state) {
          Toast("上传失败");
          return;
        }

        let fileData = JSON.parse(res.value);
        if (this.photoType == "UserPhoto") {
          this.djsAllInfo.djsInfo.photo = fileData.filePath;
          this.userPhoto = req.getContext().oss + fileData.filePath;
        } else {
          this.djsAllInfo.djsInfo.wechatQrCode = fileData.filePath;
          this.wxQrCode = req.getContext().oss + fileData.filePath;
        }
        Toast("上传成功");
      } else {
        Toast("上传失败");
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
    removeItem(item) {
      this.goodServiceItems.remove(item);
    },
    addItems() {
      this.goodServiceItems.push({ value: "" });
    },
    loadDjsInfo() {
      req
        .get(
          this.portal +
            "/assp/djsInfo/v1/getJson?id=" +
            this.currentUser.id +
            "&associated=false"
        )
        .then(res => {
          this.djsAllInfo = res.data;
          if (this.djsAllInfo.djsInfo.goodServiceItem) {
            this.djsAllInfo.djsInfo.goodServiceItem.split(",").forEach(item => {
              this.goodServiceItems.push({ value: item });
            });
          }
          this.userPhoto =
            this.djsAllInfo.djsInfo.photo == undefined ||
            this.djsAllInfo.djsInfo.photo == ""
              ? "/img/u833.png"
              : req.getContext().oss + this.djsAllInfo.djsInfo.photo;
          this.wxQrCode =
            this.djsAllInfo.djsInfo.wechatQrCode == undefined ||
            this.djsAllInfo.djsInfo.wechatQrCode == ""
              ? "/img/u836.png"
              : req.getContext().oss + this.djsAllInfo.djsInfo.wechatQrCode;
        });
    },
    saveDjsInfo() {
      let arrs = [];
      this.goodServiceItems.forEach(element => {
        if (element.value) {
          arrs.push(element.value);
        }
      });
      this.djsAllInfo.djsInfo.goodServiceItem = arrs.join(",");
      let djsInfo = this.djsAllInfo.djsInfo;
      req
        .post(this.portal + "/assp/djsInfo/v1/updateDjsVo", {
          id: djsInfo.id,
          mobile: djsInfo.mobile,
          goodServiceItem: djsInfo.goodServiceItem,
          personalDesc: djsInfo.personalDesc,
          photo: djsInfo.photo
        })
        .then(res => {
          if (res.data.state) {
            Toast(res.data.message);
          } else {
            Toast("保存失败");
          }
        });
    },
    weChatInputBug() {
      const ua = `${window.navigator.userAgent.toLowerCase()}`;
      const isIos = /\(i[^;]+;( U;)? CPU.+Mac OS X/i.test(ua);
      if (isIos) {
        document.body.addEventListener("focusout", () => {
          window.scrollTo(0, 0);
        });
      }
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
  bottom: 0;
  width: 100%;
  background-color: #f5f5f5;
}

.footer button {
  margin-top: 10px;
}
.xh_pop_box_01 {
  width: 100%;
  height: 100%;
  position: fixed;
  left: 0;
  top: 0;
  z-index: 1500;
  background: #fff;
}

.xh_mb {
  background-color: #fff;
  z-index: 2500;
}
</style>
