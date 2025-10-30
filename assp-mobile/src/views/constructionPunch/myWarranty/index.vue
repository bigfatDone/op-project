<script>
import {
  Cell,
  CellGroup,
  Field,
  Form,
  Sticky,
  Tab,
  Tabs,
  Calendar,
  Toast
} from "vant";
import { onMounted, reactive, ref } from "@vue/composition-api";
import Vue from "vue";
import { OpRegionSelect } from "@oppein/oppein-component";
import MyWarrantyList from "@/views/constructionPunch/myWarranty/components/MyWarrantyList.vue";
import { useRoute, useStore } from "@/hooks/useVueApi";
import req from "@/request";
import dayjs from "dayjs";
import UserListFromServiceOrder from "@/views/constructionPunch/components/UserListFromServiceOrder.vue";
import { computed } from "vue-demi";
import useSupplierProductInfoByProductServiceNo from "@/views/constructionPunch/composables/useSupplierProductInfoByProductServiceNo";
Vue.use(OpRegionSelect, { mode: "mobile" });

export default {
  name: "myWarrantyIndex",
  components: {
    UserListFromServiceOrder,
    [Sticky.name]: Sticky,
    [Tab.name]: Tab,
    [Form.name]: Form,
    [Field.name]: Field,
    [Cell.name]: Cell,
    [CellGroup.name]: CellGroup,
    [Calendar.name]: Calendar,
    [Tabs.name]: Tabs,
    MyWarrantyList
  },
  setup(props, ctx) {
    const active = ref(0);
    const showCalendar = ref(false);
    const route = useRoute();
    const form = reactive({
      productName: null,
      productModel: null,
      snCode: null,
      scCode: null,
      serialNumber: null,
      buyDt: new Date(),
      buyNum: 1,
      produceDt: null,
      warrantyPeriod: "五年",
      warrantyDeadline: "",
      customerId: null,
      customerName: null,
      customerMobile: null,
      customerStandbyMobile: null,
      customerRegion: null,
      customerRegionText: null,
      customerAddress: null,
      orgId: null,
      orgName: null,
      attachmentsList: [],
      belongMarketClassify: null,
      belongMarketClassifyName: null
    });

    const query = route.query;
    if (query && query.hasOwnProperty("active")) {
      active.value = query.active;
    }

    const store = useStore();

    const currentUser = computed(() => {
      return store.state.login.currentUser ? store.state.login.currentUser : {};
    });
    const detail = ref(null);
    onMounted(async () => {
      if (query.serviceId) {
        detail.value = await getDetail(query.serviceId);
        form.customerId = detail.value.customerId;
        form.customerName = detail.value.customerName;
        form.customerMobile = detail.value.customerMobile;
        form.customerAddress = detail.value.customerAddress;
        form.orgId = detail.value.orgId;
        form.orgName = detail.value.orgName;
      }
    });

    const userInfo = computed(() => {
      let userInfo = {};
      if (sessionStorage.getItem("currentUser")) {
        userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      }
      return userInfo;
    });
    const orgQuery = {
      orgId: userInfo.value.attributes.orgId,
      status: "O_ACTIVED"
    };
    const myQuery = {
      creatorId: userInfo.value.userId
    };
    function getDetail() {
      return req
        .get(window.apiageway + `/consumerservice/serviceNo/${query.serviceId}`)
        .then(res => res.data.data);
    }
    function warrantyCard(data) {
      return req
        .post(
          window.apiageway + `/consumerservice/warrantyCard/createAndActive`,
          data
        )
        .then(res => res.data)
        .catch(e => {
          console.log(e);
        });
    }

    function plusYear(date) {
      if (!date) {
        return "";
      }
      let selectedDate = dayjs(date);
      let newDate = selectedDate.add(5, "year");
      return newDate.format("YYYY-MM-DD HH:mm:ss");
    }

    const { scanData } = useSupplierProductInfoByProductServiceNo();
    async function onScan() {
      const supplierProductInfo = await scanData();
      if (supplierProductInfo) {
        form.scCode = supplierProductInfo.sc;
        form.snCode = supplierProductInfo.sn;
        form.productModel = supplierProductInfo.productModel;
        form.productName = supplierProductInfo.productName;
        form.produceDt = supplierProductInfo.productionDt;
        form.serialNumber = supplierProductInfo.serialNumber;
        form.warrantyDeadline = plusYear(supplierProductInfo.productionDt);
      }
    }

    function onConfirmCalendar(date) {
      form.buyDt = dayjs(date).format("YYYY-MM-DD HH:mm:ss");
      showCalendar.value = false;
    }

    async function onSubmit() {
      const option = JSON.parse(JSON.stringify(form));
      option.buyDt = dayjs(option.buyDt).format("YYYY-MM-DD HH:mm:ss");
      option.attachmentsList = option.attachmentsList.map(item => {
        return {
          attachmentType: "IMAGE",
          businessType: "WARRANTY_CARD",
          prefixUrl: window.context.oss,
          ossKey: item.ossKey,
          attachmentName: item.name,
          attachmentFormat: item.suffix
        };
      });
      if (!option.customerRegion) {
        return Toast.fail("所属区域不能为空！");
      }
      if (!option.customerRegionText) {
        return Toast.fail("所属区域不能为空！");
      }
      if (!option.attachmentsList.length) {
        return Toast.fail("至少上传一张照片！");
      }
      const { status, message } = await warrantyCard(option);
      if (!status) {
        return Toast.fail(message || "激活失败，请稍候再试试！");
      }
      Toast.success("激活成功！");
      active.value = 1;
      ctx.refs.myWarrantyList1.fetchData();
    }
    function onfocusCustomerName() {
      ctx.refs.userListFromServiceOrder.showPopup();
    }

    function onSelectUser(detail) {
      form.customerId = detail.customerId;
      form.customerName = detail.customerName;
      form.customerMobile = detail.customerMobile;
      form.customerAddress = detail.customerAddress;
      form.customerRegion = detail.customerRegion;
      form.customerRegionText = detail.customerRegionText;
      form.orgId = detail.orgId;
      form.orgName = detail.orgName;
    }

    function onTab(tab) {
      if (tab === 1 && ctx.refs.myWarrantyList1) {
        ctx.refs.myWarrantyList1.fetchData();
      }
      if (tab === 2 && ctx.refs.myWarrantyList2) {
        ctx.refs.myWarrantyList2.fetchData(
          currentUser.value.attributes.shopId || ""
        );
      }
    }

    return {
      active,
      form,
      detail,
      showCalendar,
      orgQuery,
      myQuery,
      onSubmit,
      onScan,
      onConfirmCalendar,
      onfocusCustomerName,
      onSelectUser,
      onTab
    };
  }
};
</script>

<template>
  <div class="page">
    <van-sticky>
      <HeaderBar ref="headerBar">
        <span slot="title">激活报修卡</span>
      </HeaderBar>
    </van-sticky>
    <van-tabs v-model="active" color="var(--primary-color)" @click="onTab">
      <van-tab title="激活报修卡">
        <van-form @submit="onSubmit">
          <h3>保修产品信息</h3>
          <div
            @click="onScan"
            style="background-color: #FFF;padding: 15px;display: flex;justify-content: center;align-items: center;"
          >
            <span style="margin-right: 15px;font-size:12px;color: #666666;"
              >扫产品喷码获取产品信息</span
            >
            <van-icon name="scan" color="#666666" size="58px" />
          </div>
          <van-cell title="产品名称" :value="form.productName" />
          <van-cell required title="产品型号" :value="form.productModel" />
          <van-field
            v-model="form.serialNumber"
            name="条形码"
            label="条形码"
            placeholder="条形码"
          />
          <van-cell class="album-cell">
            <template #title>
              <span>拍照上传</span>
              <span style="color: #999999;font-size: 12px;"
                ><br />
                拍产品喷码或文字区<br />
                限5张<br />
                每张50M以内
              </span>
            </template>
            <op-file-upload
              required
              v-model="form.attachmentsList"
              :props="{
                name: 'name',
                src: 'ossKey'
              }"
              :isDelete="false"
              :actionsType="['camera', 'pickImg']"
              :isUpload="true"
              :max-length="5"
              business-type="constructionPunch"
            ></op-file-upload>
          </van-cell>
          <van-cell
            title="购买日期"
            :value="form.buyDt | dataFormat"
            @click="showCalendar = true"
            is-link
          />
          <van-field
            required
            v-model="form.buyNum"
            type="number"
            name="buyNum"
            label="购买数量"
            placeholder="请输入购买数量"
            :rules="[{ required: true, message: '请输入购买数量' }]"
          />
          <van-cell title="生产日期" :value="form.produceDt | dataFormat" />
          <van-cell title="保修期限" :value="form.warrantyPeriod" />
          <van-cell title="保修期止" :value="form.warrantyDeadline" />
          <h3>消费者信息</h3>
          <van-field
            required
            readonly
            v-model="form.customerName"
            type="text"
            name="customerName"
            label="姓名"
            @click="onfocusCustomerName"
            placeholder="姓名模糊查询或手机号精确查询"
            :rules="[{ required: true, message: '请填点击搜索选择用户' }]"
            border
          >
            <template #right-icon>
              <van-icon name="search" />
            </template>
          </van-field>
          <van-cell title="联系电话" :value="form.customerMobile" />
          <van-field
            v-model="form.customerStandbyMobile"
            name="customerStandbyMobile"
            label="其他联系电话"
            placeholder="其他联系电话"
          />
          <van-cell
            required
            title="所属区域"
            v-if="form.customerRegion"
            is-link
          >
            <template #default>
              <op-region-select v-model="form.customerRegion" clearable />
            </template>
          </van-cell>
          <van-field
            required
            label="详细地址"
            v-model="form.customerAddress"
            :rules="[{ required: true, message: '请输入详细地址！' }]"
          />
          <div style="margin: 16px;">
            <van-button
              round
              block
              type="info"
              native-type="submit"
              color="var(--primary-color)"
              >激活保修卡</van-button
            >
          </div>
        </van-form>
      </van-tab>
      <van-tab title="我激活的报修卡">
        <div style="padding: 15px; color: #888888;font-size: 12px;">
          目前仅支持智能马桶产品，其他产品敬请期待~
        </div>
        <MyWarrantyList ref="myWarrantyList1" :query="myQuery" />
      </van-tab>
      <van-tab title="商场激活记录">
        <div style="padding: 15px; color: #888888;font-size: 12px;">
          目前仅支持智能马桶产品，其他产品敬请期待~
        </div>
        <MyWarrantyList ref="myWarrantyList2" :query="orgQuery" />
      </van-tab>
    </van-tabs>
    <van-calendar v-model="showCalendar" @confirm="onConfirmCalendar" />
    <user-list-from-service-order
      ref="userListFromServiceOrder"
      @on-select="onSelectUser"
    />
  </div>
</template>

<style lang="scss" scoped>
.page {
  background-color: #f5f5f5;
  height: 100%;
  h3 {
    padding: 10px 12px;
    font-size: 14px;
    color: #333333;
    position: relative;
    background-color: #ffffff;
    font-weight: 500;
    margin-bottom: 0;
    border-bottom: solid 1px var(--tag-color);
    &:before {
      position: absolute;
      top: 12px;
      left: 6px;
      content: "";
      height: 15px;
      width: 2px;
      background-color: var(--primary-color);
      display: inline-block;
    }
  }
}
::v-deep {
  .van-tabs__content {
    .van-field__body {
      border: solid 1px #ededed;
      border-radius: 4px;
      padding: 2px 4px;
    }
    .van-field__control {
      text-align: right;
    }
  }
}
::v-deep .album-cell span {
  &:before {
    position: absolute;
    left: 8px;
    color: #ee0a24;
    font-size: 14px;
    content: "*";
  }
}
::v-deep .album-cell .van-cell__title {
  flex: 0.4;
}
::v-deep .album-cell .van-cell__value {
  text-align: left;
}
</style>
