<script>
import {
  Cell,
  Collapse,
  CollapseItem,
  Sticky,
  Image as VanImage,
  Button,
  Icon,
  Toast,
  Loading,
  Dialog
} from "vant";
import req from "@/request.js";
import { mapState } from "vuex";
import QrCodePopup from "../components/QrCodePopup.vue";
import routeName from "../../../routers/constructionPunch/routeName";
import OpOptionGroup from "@/views/constructionPunch/myPunch/OpOptionGroup.vue";
import filters from "@/views/constructionPunch/filters";
import fastClickAttach, { destroyFastClick } from "@/helper/fastClickAttach";
import InstallationDetailCell from "@/views/constructionPunch/components/InstallationDetailCell.vue";

const CDBH = "CDBH";
const ZNMT = "ZNMT";
export default {
  name: "updatePunchDetail",
  components: {
    InstallationDetailCell,
    OpOptionGroup,
    // eslint-disable-next-line vue/no-unused-components
    [Sticky.name]: Sticky,
    // eslint-disable-next-line vue/no-unused-components
    [Collapse.name]: Collapse,
    // eslint-disable-next-line vue/no-unused-components
    [CollapseItem.name]: CollapseItem,
    // eslint-disable-next-line vue/no-unused-components
    [Cell.name]: Cell,
    // eslint-disable-next-line vue/no-unused-components
    [VanImage.name]: VanImage,
    // eslint-disable-next-line vue/no-unused-components
    [Button.name]: Button,
    // eslint-disable-next-line vue/no-unused-components
    [Icon.name]: Icon,
    // eslint-disable-next-line vue/no-unused-components
    [Loading.name]: Loading,
    QrCodePopup
  },
  data() {
    return {
      CDBH,
      ZNMT,
      fastClicks: [],
      fastClick: null,
      fastClick2: null,
      routeName,
      active: ["1", "2", "3"],
      showQrCode: false,
      showTempSave: false,
      saveMessage: "",
      isLoading: false,
      brandCategories: [
        {
          label: "以下是180天内客户购买的品类",
          options: []
        },
        {
          label: "超180天客户购买的其他品类",
          options: []
        }
      ],
      serviceOrderList: [],
      installers: [],
      otherCategories: [
        {
          label: "智能马桶",
          value: "ZNMT",
          disabled: true
        },
        {
          label: "厨电百货",
          value: "CDBH",
          disabled: true
        }
      ],
      detail: null,
      tempDetail: null,
      draftDetail: null,
      form: {
        productionOrderContractNo: null,
        leaveOrder: null,
        customerId: null,
        customerName: null,
        customerMobile: null,
        customerAddress: null,
        saleId: null,
        saleName: null,
        installer: null,
        installerId: null,
        otherInstallers: null,
        otherInstallerIds: null,
        categorys: [],
        categoryNames: null,
        orgId: null,
        orgName: null,
        orgNo: null,
        shopId: null,
        shopNo: null,
        shopName: null,
        serviceNo: null,
        serviceId: null,
        installPictures: [],
        checkTables: [],
        otherCategorys: [],
        otherCategoryNames: [],
        standardDetails: [],
        remark: ""
      },
      reasonText: [
        "柜体较多，需要好几天完成",
        "少发/漏发板件/零件，需补货",
        "安装过程损坏板件/零件，需改补"
      ]
    };
  },
  filters: {
    ...filters
  },
  destroyed() {
    destroyFastClick(this.fastClicks);
  },
  mounted() {
    this.form.leaveOrder = this.$route.query.old == "1"; // 是否遗留单
    this.form.productionOrderContractNo = this.$route.query.productionOrderContractNo; // 合同编号
    if (this.form.leaveOrder) {
      const { category, categoryName } = this.$route.query;
      this.form.categorys = [category];
      this.brandCategories[0].options = [
        {
          categoryName,
          category,
          label: categoryName,
          value: category
        }
      ];
    } else {
      this.getServiceOrderByServiceId();
    }
    this.selectAccountListByIdList();
    (async () => {
      this.isLoading = true;
      if (this.$route.query.id) {
        await this.getInstallOrderDetail();
      } else {
        await this.getDetail();
      }
      if (this.$route.query.id) {
        await this.fetchDetail(this.$route.query.id);
      }
      this.isLoading = false;
    })();
    // this.activeWarranty();
  },
  computed: mapState({
    currentUser: state => {
      return state.login.currentUser ? state.login.currentUser : {};
    }
  }),
  watch: {
    "form.standardDetails": {
      immediate: true,
      deep: true,
      handler: function(val) {
        if (val) {
          // console.log("form.standardDetails", JSON.stringify(val));
        }
      }
    }
  },
  methods: {
    activeWarranty() {
      Dialog.confirm({
        title: "温馨提示",
        message: "智能马桶产品已经完成安装，是否代客户激活保修卡？",
        cancelButtonText: "不了，谢谢",
        confirmButtonText: "去激活"
      })
        .then(_ => {
          console.log(_);
          this.$router.push({
            name: routeName.MY_WARRANTY_CARD,
            query: {
              serviceId: this.$route.query.serviceId,
              active: 0
            }
          });
        })
        .catch(e => {
          this.$router.replace({ name: routeName.MY_PUNCH_LIST });
        });
    },
    visibleChange(value) {
      const els = document.getElementsByClassName("el-select-dropdown");
      this.fastClicks.push(...fastClickAttach(els));
    },
    async getDetail() {
      this.detail = await req
        .get(
          window.context.ConsumerService +
            `/serviceNo/${this.$route.query.serviceId}`
        )
        .then(res => res.data.data)
        .catch(_ => _);
      if (this.detail) {
        this.form.customerId = this.detail.customerId;
        this.form.customerName = this.detail.customerName;
        this.form.customerMobile = this.detail.customerMobile;
        this.form.customerAddress = this.detail.customerAddress;
        this.form.saleId = this.detail.saleId;
        this.form.saleName = this.detail.saleName;
        this.form.shopId = this.detail.shopId;
        this.form.shopNo = this.detail.shopNo;
        this.form.shopName = this.detail.shopName;
        this.form.serviceNo = this.detail.serviceNo;
        this.form.serviceId = this.detail.serviceId;
        this.form.orgId = this.detail.orgId;
        this.form.orgName = this.detail.orgName;
        this.form.orgNo = this.detail.orgNo;
      }
    },
    async getInstallOrderDetail() {
      this.detail = await req
        .get(
          window.context.ConsumerService +
            `/installOrder/detail/${this.$route.query.id}`
        )
        .then(res => res.data.data)
        .catch(_ => _);
      if (this.detail) {
        if (this.detail.categorys) {
          this.detail.categorys = this.detail.categorys.split(",");
        }
        this.detail.otherInstallerIds = this.detail.otherInstallerIds
          ? this.detail.otherInstallerIds.split(",")
          : [];
        this.detail.otherInstallers = this.detail.otherInstallers
          ? this.detail.otherInstallers.split(",")
          : [];
        this.detail.otherCategorys = this.detail.otherCategorys
          ? this.detail.otherCategorys.split(",")
          : [];
        this.detail.installPictures = this.detail.installPictures.map(_ => {
          _.path = _.ossKey;
          _.url = _.ossKey;
          return _;
        });
        this.form = Object.assign(this.form, this.detail);
        this.form.installPictures = this.detail.installPictures;
        this.$refs.opFileUpload &&
          this.$refs.opFileUpload.update &&
          this.$refs.opFileUpload.update(this.detail.installPictures);
        this.$forceUpdate();
      }
    },

    async save(option) {
      const _loading = Toast.loading();
      const { status, message, data } = await req
        .post(
          window.context.ConsumerService + "/installOrder/saveOrUpdate",
          option
        )
        .then(res => res.data)
        .finally(() => _loading.clear());
      if (!status) {
        return Toast.fail(message || "提交失败，请稍后再试试！");
      }

      if (data.status === "BE_EVALUATED") {
        // 橱、衣、木、卫品类分类展示二维码
        const _option = Object.assign(option, data);
        let evaluateCategorys = [];
        this.brandCategories.forEach(item => {
          item.options.forEach(option => {
            if (data.evaluateCategorys.includes(option.value)) {
              evaluateCategorys.push(option.label);
            }
          });
        });
        _option.evaluateCategorys = evaluateCategorys.join();
        _option.customerMobile = (_option.customerMobile + "")
          .split("")
          .map((number, index) => {
            if (index >= 3 && index <= 6) {
              return "*";
            }
            return number;
          })
          .join("");
        await this.$refs.qrCodePopup.show(_option);
      } else {
        Dialog.alert({
          confirmButtonText: "我知道了",
          confirmButtonColor: "var(--primary-color)",
          allowHtml: true,
          message: `<div><i class='van-icon van-icon-passed van-toast__icon' style="color:#67C23A;font-size:60px"></i></div>\n单据完结\n此单为：1.遗留单安装;\n2.客户订单安装非橱、衣、木、卫品类;\n3.该品类客户已评价满足以上其一，客户无需评价~~`
        })
          .then(() => {
            // 需求描述：点击“提交”，走后续安装单逻辑当其他品类存在“智能马桶”，弹窗询问是否要去激活保修卡，见右 https://codesign.qq.com/s/KnYqZLmwQajPGem
            if (this.form.categorys.includes(ZNMT)) {
              this.activeWarranty();
            } else {
              this.$router.replace({ name: routeName.MY_PUNCH_LIST });
            }
          })
          .catch(() => {
            // on cancel
          });
      }
    },
    async tempSave(option) {
      const _loading = Toast.loading();
      if (option.standardDetails && Array.isArray(option.standardDetails)) {
        option.standardDetails = option.standardDetails.map(item => {
          return {
            otherCategory: item.otherCategory,
            productModel: item.productModel,
            productName: item.productName,
            scCode: item.scCode,
            snCode: item.snCode,
            serialNumber: item.serialNumber
          };
        });
      }
      const { status, message, data } = await req
        .post(window.context.ConsumerService + "/installOrder/tempSave", option)
        .then(res => res.data)
        .finally(() => _loading.clear());
      if (!status) {
        return Toast.fail(message || "提交失败，请稍后再试试！");
      }
      this.tempDetail = data;
      Toast.success("暂存成功！");
      this.$router.push({ query: { ...this.$route.query, id: data.id } }); // 不跳转给 URL 添加 query 参数
      await this.fetchDetail(this.tempDetail.id);
    },
    setOption() {
      // 安装人员必填
      this.form.installer =
        this.currentUser.fullname ||
        this.currentUser.username ||
        this.currentUser.name;
      this.form.installerId = this.currentUser.id;
      const form = JSON.parse(JSON.stringify(this.form || {}));
      // 随从人员，非必填
      if (this.form.otherInstallerIds && this.form.otherInstallerIds.length) {
        form.otherInstallers = this.installers
          .filter(_ => this.form.otherInstallerIds.includes(_.id))
          .map(_ => _.name)
          .join(",");
        form.otherInstallerIds = this.form.otherInstallerIds.join(",");
      } else {
        form.otherInstallers = "";
        form.otherInstallerIds = "";
      }
      // 品类
      if (this.form.categorys && this.form.categorys.length) {
        let categoryNames = [];
        this.brandCategories.forEach(item => {
          item.options.forEach(option => {
            if (this.form.categorys.includes(option.value)) {
              categoryNames.push(option.label);
            }
          });
        });
        form.categoryNames = categoryNames.join(",");
        form.categorys = this.form.categorys.join(",");
      } else {
        form.categorys = "";
      }
      // 安装图片
      if (this.form.installPictures.length) {
        form.installPictures = this.form.installPictures.map(_ => {
          return {
            ossKey: _.ossKey,
            attachmentName: _.name || _.attachmentName,
            attachmentFormat: _.suffix || _.attachmentFormat,
            attachmentType:
              _.file && _.file.file.type.indexOf("image") > -1
                ? "IMAGE"
                : "VIDEO",
            businessType: "INSTALL_PICTURE" || _.attachmentFormat
          };
        });
      }
      // 签收图片
      if (this.form.checkTables.length) {
        form.checkTables = this.form.checkTables.map(_ => {
          return {
            ossKey: _.ossKey,
            attachmentName: _.name || _.attachmentName,
            attachmentFormat: _.suffix || _.attachmentFormat,
            attachmentType: "IMAGE",
            businessType: "CHECK_TABLE"
          };
        });
      }
      // 其他品类、其他品类名称根据标准品是否包含(standardDetails)，分别推入智能马桶；厨电百货
      const otherCategories = {
        [ZNMT]: "智能马桶",
        [CDBH]: "厨电百货"
      };
      form.otherCategorys = this.form.otherCategorys.join(",");
      form.otherCategoryNames = this.form.otherCategorys
        .map(category => otherCategories[category])
        .join(",");
      form.standardDetails = this.form.standardDetails;
      return form;
    },
    ondraft() {
      const form = this.setOption();
      if (!this.saveMessage) {
        return Toast.fail("原因不能为空！");
      }
      form.reason = this.saveMessage;
      this.tempSave(form);
    },
    onsubmit() {
      if (!this.form.customerId) {
        return Toast.fail("客户信息异常，请联系管理员！");
      }
      let form = this.setOption();
      if (!this.form.categorys || !this.form.categorys.length) {
        return Toast.fail("请选择品类！");
      }
      // 安装图片
      if (!this.form.installPictures || !this.form.installPictures.length) {
        return Toast.fail("请上传安装后照片！");
      }
      // 其他品类
      if (
        this.form.otherCategorys.includes(ZNMT) &&
        this.form.standardDetails.findIndex(
          item => item.otherCategory === ZNMT
        ) === -1
      ) {
        return Toast.fail("智能马桶须添加安装产品！！");
      }
      if (
        this.form.otherCategorys.includes(CDBH) &&
        this.form.standardDetails.findIndex(
          item => item.otherCategory === CDBH
        ) === -1
      ) {
        return Toast.fail("厨电百货须添加安装产品！！");
      }
      // 判断遗留单是否超过180天
      if (this.checkDateDifference()) {
        return false;
      }
      if (this.$route.query.old == "1") {
        this.save(form);
      } else {
        this.isDeleteCategory(form);
      }
    },
    async getServiceOrderByServiceId() {
      const resp = await req
        .get(
          window.context.ConsumerService +
            "/serviceOrder/getServiceOrderInfoByServiceId",
          {
            serviceId: this.$route.query.serviceId
          }
        )
        .then(res => res.data);
      const { data, status } = resp;
      this.serviceOrderList = data;
      const _brandCategories = status
        ? data.withinList.map(item => {
            item.value = item.category;
            item.label = item.categoryName;
            return item;
          })
        : [];
      this.brandCategories[0].options = _brandCategories.filter(
        (item, index, arr) =>
          arr.findIndex(
            t => t.value === item.value && t.label === item.label
          ) === index
      );
      if (!this.brandCategories[0].options.length) {
        this.onloadMore();
      }
      // 默认填充分类
      // this.form.categorys = this.brandCategories.map(_ => _.value);
      return resp;
    },
    async selectAccountListByIdList() {
      if (!this.currentUser.attributes || !this.currentUser.attributes.orgId) {
        return;
      }
      const resp = await req
        .post(
          window.context.ucenterapi +
            "/internal/account/selectAccountListByIdList",
          {
            orgId: this.currentUser.attributes.orgId,
            positionType: "AnZhuangShi"
          }
        )
        .then(res => res.data);
      const { data, status } = resp;
      this.installers = status
        ? data.map(_ => {
            _.value = _.id;
            _.label = _.name;
            return _;
          })
        : [];
      return resp;
    },
    async fetchDetail(id) {
      const resp = await req
        .get(window.context.ConsumerService + `/installOrder/detail/${id}`)
        .then(res => res.data);
      const { data, status } = resp;
      if (status) {
        this.draftDetail = data;
        if (this.draftDetail) {
          this.form = Object.assign(this.form, this.draftDetail);
          this.form.otherCategorys =
            typeof this.form.otherCategorys === "string"
              ? this.form.otherCategorys.split(",")
              : [];
          if (this.form.otherInstallerIds) {
            this.form.otherInstallerIds = this.form.otherInstallerIds.split(
              ","
            );
          }
          if (this.form.categorys) {
            this.form.categorys = this.form.categorys.split(",");
          }
        }
        console.log(JSON.stringify(this.form, null, 8));
      }
    },
    addMessage(text) {
      this.saveMessage += text + ";";
      setTimeout(() => this.$refs.saveMessage.focus(), 200);
    },
    onloadMore() {
      const _loading = Toast.loading({
        position: "top",
        text: "加载中..."
      });
      try {
        this.brandCategories[1].options = this.serviceOrderList.overList
          .map(_ => {
            _.value = _.category;
            _.label = _.categoryName;
            return _;
          })
          .filter(
            (item, index, arr) =>
              arr.findIndex(
                t => t.value === item.value && t.label === item.label
              ) === index
          )
          .filter(
            _ =>
              !this.brandCategories[0].options.find(bc => bc.value === _.value)
          );
        setTimeout(() => {
          _loading.clear();
          if (!this.brandCategories[1].options.length) {
            this.$toast({ message: "没有更多数据", position: "top" });
          }
        }, 800);
        // this.brandCategories[1].options = this.brandCategories[0].options; TODO for test
        // eslint-disable-next-line no-empty
      } catch (_) {
        _loading.clear();
      }
    },
    openShowTempSave() {
      this.showTempSave = true;
      this.saveMessage = "";
    },
    setDisabledByCategory(categories) {
      this.otherCategories = this.otherCategories.map(item => {
        if (item.value === ZNMT && categories.includes("category_weiyu")) {
          item.disabled = false;
        }
        if (item.value === CDBH && categories.includes("category_chugui")) {
          item.disabled = false;
        }
        return item;
      });
    },
    isShowOtherCategory() {
      if (this.$route.query.old == "1") {
        return false;
      }
      return !!["category_weiyu", "category_chugui"].filter(_ =>
        this.form.categorys.includes(_)
      ).length;
    },
    // 判断遗留单是否超过180天
    checkDateDifference() {
      let isOvertime = false;
      const givenDateStr = this.$route.query.createDt;
      const givenDate = new Date(givenDateStr);
      const currentDate = new Date();
      const timeDiff = currentDate.getTime() - givenDate.getTime();
      const daysDiff = timeDiff / (1000 * 60 * 60 * 24);
      if (daysDiff > 180) {
        isOvertime = true;
        Dialog.alert({
          message: `<div><i class='van-icon van-icon-warning-o van-toast__icon' style="color:red;font-size:60px"></i></div>\n操作失败\n遗留单离当前时间已经超过180天，不能打卡`,
          confirmButtonText: "我知道了",
          allowHtml: true,
          confirmButtonColor: "#fd8a2c"
        }).catch(() => {
          // on cancel
        });
      }
      return isOvertime;
    },
    async isDeleteCategory(form) {
      const { status, message, data } = await req
        .get(
          window.context.ConsumerService +
            "/installOrder/get180InstalledCategory/" +
            this.$route.query.serviceId
        )
        .then(res => res.data)
        .finally();
      let categoryArray1 = data.split(",");
      let categoryArray2 = form.categorys.split(",");
      let hasSameCategory = false;
      categoryArray1.forEach(category1 => {
        categoryArray2.forEach(category2 => {
          if (category1 === category2) {
            hasSameCategory = true;
          }
        });
      });
      if (hasSameCategory) {
        let categorys = [];
        if (typeof data === "string") {
          categorys = data.split(",");
        }
        const list = this.form.categorys.filter(_ => !categorys.includes(_));
        const showText = this.brandCategories.flatMap(category =>
          category.options
            .filter(bc => categorys.includes(bc.category))
            .map(_ => _.categoryName)
        );
        const confirm = await Dialog({
          title: "系统提示",
          message: `品类:<strong>${showText}</strong> 近180天已经创建过安装单。若继续提交，客户需再次对以上品类评价，是否确认提交安装单？`,
          showCancelButton: true,
          allowHtml: true,
          confirmButtonText: "帮我剔除，提交",
          cancelButtonText: "继续提交"
        }).catch(() => {});
        if (confirm === "confirm") {
          this.form.categorys = list;
          // 剔除后，智能马桶、厨电百货联动剔除
          this.setDisabledByCategory(list);
          form.filterEvaluatedCategory = true;
          this.save(form);
        } else {
          form.filterEvaluatedCategory = false;
          this.save(form);
        }
      } else {
        this.save(form);
      }
    }
  }
};
</script>

<template>
  <div class="page updatePunchDetail">
    <van-sticky>
      <HeaderBar>
        <span slot="title">安装打卡</span>
      </HeaderBar>
    </van-sticky>
    <template v-show="!isLoading">
      <div class="content">
        <van-collapse v-model="active">
          <van-collapse-item title="安装信息" name="1">
            <van-cell
              required
              title="安装人员"
              :value="
                currentUser &&
                  (currentUser.fullname ||
                    currentUser.username ||
                    currentUser.name)
              "
            />
            <van-cell title="随从服务人员" class="staff-cell" ref="select1">
              <el-select
                v-model="form.otherInstallerIds"
                multiple
                @visible-change="visibleChange"
                :multiple-limit="20"
                placeholder="请选择随从服务人员"
                ref="select11"
                @blur="() => $refs.select11.blur()"
              >
                <el-option
                  v-for="item in installers"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </van-cell>
            <van-cell title="品类" class="category-cell" ref="select2" required>
              <el-select
                v-model="form.categorys"
                @visible-change="visibleChange"
                @change="setDisabledByCategory"
                multiple
                placeholder="请选择品类"
                :disabled="$route.query.old == '1'"
                ref="select22"
              >
                <op-option-group
                  v-for="(group, index) in brandCategories"
                  :key="group.label"
                  :label="group.label"
                >
                  <template #button>
                    <el-button
                      type="text"
                      v-if="index === 1"
                      @click.stop="onloadMore"
                      style="margin-right: 10px"
                      >加载更多</el-button
                    >
                  </template>
                  <el-option
                    v-for="item in group.options"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </op-option-group>
              </el-select>
            </van-cell>
            <van-cell
              title="其他品类"
              class="staff-cell"
              ref="select1"
              v-show="isShowOtherCategory()"
            >
              <el-select
                v-model="form.otherCategorys"
                multiple
                @visible-change="visibleChange"
                :multiple-limit="20"
                placeholder="请选择其他品类"
              >
                <el-option
                  v-for="item in otherCategories"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                  :disabled="item.disabled"
                >
                </el-option>
              </el-select>
            </van-cell>
            <van-cell
              v-if="$route.query.productionOrderContractNo"
              title="扫码/手选工厂合同自编号"
              :value="$route.query.productionOrderContractNo"
            ></van-cell>
            <van-cell
              v-if="$route.query.hasOwnProperty('old')"
              title="是否遗留单"
              :value="$route.query.old == '1' ? '是' : '否'"
            ></van-cell>
            <van-cell title="是否遗留单" v-else>
              <template #extra>
                <el-select
                  placeholder="请选择"
                  :disabled="true"
                  v-model="form.leaveOrder"
                >
                  <el-option :value="true" label="是" />
                  <el-option :value="false" label="否" />
                </el-select>
              </template>
            </van-cell>
          </van-collapse-item>
          <van-collapse-item
            title="安装产品明细"
            name="3"
            v-if="form.otherCategorys && form.otherCategorys.length"
          >
            <installation-detail-cell
              v-model="form.standardDetails"
              :otherCategorys="form.otherCategorys"
            />
          </van-collapse-item>
          <van-collapse-item title="安装佐证资料" name="4">
            <van-cell class="album-cell" required>
              <template #title>
                <span>安装后照片/视频</span>
                <span>限30个每个100M以内</span>
              </template>
              <op-file-upload
                ref="opFileUpload"
                v-model="form.installPictures"
                :isDelete="true"
                :isUpload="true"
                :props="{
                  name: 'name',
                  src: 'url'
                }"
                :actionsType="['camera', 'pickImg', 'video', 'pickVideo']"
                business-type="constructionPunch"
                :max-length="30"
                :max-Size="100"
              ></op-file-upload>
            </van-cell>
            <van-cell class="album-cell">
              <template #title>
                <span>客户签字验收表</span>
                <span>最多上传10张</span>
              </template>
              <op-file-upload
                v-model="form.checkTables"
                :props="{
                  name: 'name',
                  src: 'ossKey'
                }"
                :isDelete="false"
                :actionsType="['camera', 'pickImg']"
                :isUpload="true"
                :max-length="10"
                business-type="constructionPunch"
              ></op-file-upload>
            </van-cell>
            <van-cell title="补充备注" class="remark-cell">
              <el-input
                v-model="form.remark"
                type="textarea"
                maxlength="500"
                show-word-limit
              ></el-input>
            </van-cell>
          </van-collapse-item>
          <van-collapse-item title="暂存记录" name="2">
            <template
              v-if="draftDetail && draftDetail.installOrderTempSaveRecordList"
            >
              <van-cell
                v-for="(item,
                index) in draftDetail.installOrderTempSaveRecordList"
                :key="index"
                :title="item.reason"
              >
                <template #label>
                  <div style="text-align: right;">
                    {{ item.createDt | dateformat }}
                  </div>
                </template>
              </van-cell>
            </template>
          </van-collapse-item>
        </van-collapse>
      </div>
      <div class="action-group">
        <van-button
          color="var(--primary-color)"
          @click="openShowTempSave"
          round
          block
          plain
          >暂存</van-button
        >
        <van-button color="var(--primary-color)" @click="onsubmit" round block
          >提交</van-button
        >
      </div>
    </template>
    <div class="loading" v-show="isLoading">
      <van-loading>加载中...</van-loading>
    </div>
    <qr-code-popup
      ref="qrCodePopup"
      v-model="showQrCode"
      @close="$router.replace({ name: routeName.MY_PUNCH_LIST })"
    />
    <van-dialog
      v-model="showTempSave"
      title="暂存原因"
      confirm-button-color="var(--primary-color)"
      show-cancel-button
      @confirm="ondraft"
    >
      <div style="padding: 10px;background-color: #fff;">
        <ul class="reason">
          <el-tag
            v-for="(text, i) in reasonText"
            :key="i"
            style="color: var(--primary-color);margin-bottom: 10px;"
            @click="addMessage(text)"
          >
            {{ text }}
          </el-tag>
        </ul>
        <van-field
          ref="saveMessage"
          clearable
          style="padding: 4px;border: solid 1px #ededed;border-radius: 6px;"
          border
          v-model="saveMessage"
          rows="3"
          autosize
          autofocus
          label=""
          type="textarea"
          maxlength="160"
          placeholder="请输入其他暂存原因..."
          show-word-limit
        />
      </div>
    </van-dialog>
  </div>
</template>

<style lang="scss">
.updatePunchDetail-loading {
  color: var(--primary-color) !important;
}
</style>
<style lang="scss" scoped>
::v-deep .el-scrollbar .el-scrollbar__bar {
  opacity: 1 !important;
}
::v-deep .van-dialog {
  position: absolute;
}
.page {
  background-color: #f3f3f3;
  height: 100vh;
  position: relative;
  overflow: auto;
  .content {
    height: calc(100vh - 74px);
    overflow: auto;
    //padding-bottom: 74px;
  }

  .van-cell {
    padding: 10px 0;
  }
  .van-cell--required:before {
    left: -10px;
  }
  ::v-deep .van-collapse-item__title {
    background-color: rgba(253, 138, 44, 0.05);
    .van-cell__title:before {
      content: " ";
      height: 15px;
      width: 3px;
      background-color: #fd8a2c;
      display: block;
      position: absolute;
      left: 10px;
      top: 14px;
    }
  }
  .staff-cell {
    .van-cell__title {
      flex: 0.35;
    }
    .van-cell__value {
      .el-select {
        width: 100%;
        padding-left: 15px;
        box-sizing: border-box;
      }
    }
  }
  .category-cell {
    .van-cell__title {
      width: 20%;
      flex: 0.2;
    }
    .van-cell__value {
      .el-select {
        width: 100%;
        padding-left: 15px;
        box-sizing: border-box;
      }
    }
  }
  .album-cell {
    display: flex;
    flex-direction: column;
    .van-cell__title {
      margin-bottom: 10px;
      display: flex;
      width: 100%;
      align-items: center;
      justify-content: flex-start;
      span:first-child {
        color: #333333;
        font-size: 14px;
      }
      span:last-child {
        color: #666666;
        font-size: 12px;
        padding-left: 10px;
      }
    }
    .van-cell__value {
      span {
        text-align: left;
        display: block;
        font-size: 12px;
      }
    }
  }
  .remark-cell {
    display: flex;
    flex-direction: column;
    .van-cell__title {
      margin-bottom: 10px;
    }
  }
  .op-mobile-upload {
    text-align: left;
  }
  .action-group {
    position: sticky;
    width: 100%;
    background-color: #ffffff;
    box-sizing: border-box;
    left: 0;
    bottom: 0;
    display: flex;
    justify-content: space-between;
    padding: 15px 15px;
    border-top: solid 1px #ededed;
    @supports (padding-bottom: env(safe-area-inset-bottom)) {
      padding-bottom: calc(env(safe-area-inset-bottom) + 15px);
    }
    @supports not (padding-bottom: env(safe-area-inset-bottom)) {
      padding-bottom: 15px;
    }
    .van-button:first-child {
      margin-right: 15px;
    }
  }
  .loading {
    display: flex;
    height: 100vh;
    width: 100%;
    align-content: center;
    justify-content: center;
    align-items: center;
  }
  ::v-deep {
    .van-collapse,
    .van-collapse-item,
    .van-collapse-item__wrapper,
    .van-collapse-item__content {
      //height: 100%;
      overflow: auto;
    }
    .el-input__suffix .el-input__suffix-inner .i,
    .el-select .el-input .el-select__caret {
      font-size: 14px;
    }
    .is-reverse {
      color: #ff771c;
      font-weight: 600;
      font-size: 14px;
    }
  }
  .reason {
    li {
      line-height: 24px;
      background-color: #ededed;
      padding: 4px;
      margin-bottom: 10px;
      border-radius: 3px;
      font-size: 14px;
    }
  }
}
</style>
