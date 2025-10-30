<script setup>

import {computed, onMounted, reactive, ref, watch} from "vue";
import WdsUpload from "../../components/wds-upload/wds-upload.vue";
import {useWeiXinJs} from "../../stores/weixinjs";
import {__POST} from "../../service/request";
import dayjs from "dayjs";
import {dateFormatFull, fullOssUrl} from "../../utils/format";
import {useUserStore} from "../../stores/user";
import {useScanQRCode} from "../../hooks/useScanQRCode";
import {uniNavigateTo} from "../../utils/uni";
import RegionPicker from "../../components/RegionPicker.vue";

const form = reactive({
  productName: "",
  productModel: "",
  snCode: "",
  scCode: "",
  serialNumber: "",
  buyDt: new Date(),
  buyNum: 1,
  produceDt: "",
  warrantyPeriod: "五年",
  warrantyDeadline: "",
  customerId: "",
  customerName: "",
  customerMobile: "",
  customerStandbyMobile: "",
  customerRegion: "",
  customerRegionText: "",
  customerAddress: "",
  orgId: "",
  orgName: "",
  attachmentsList: [],
  belongMarketClassify: "",
  belongMarketClassifyName: ""
})

const user = useUserStore()

onMounted(() => {
  form.customerMobile = user.userInfo.phone
  form.customerName = user.userInfo.name
  form.customerId = user.userInfo.customerId
})
const { scanCode } =  useScanQRCode()
async function onScan() {
  const supplierProductInfo = await scanCode()
  if(supplierProductInfo) {
    form.scCode = supplierProductInfo.supplierCode;
    form.snCode = supplierProductInfo.productServiceNo;
    form.productModel = supplierProductInfo.productModel;
    form.productName = supplierProductInfo.productName;
    form.produceDt = dateFormatFull(supplierProductInfo.productionDt);
    form.serialNumber = supplierProductInfo.serialNumber;
    form.warrantyDeadline = plusYear(supplierProductInfo.productionDt);
  }
}

function plusYear(date) {
  if (!date) {
    return "";
  }
  let selectedDate = dayjs(date);
  let newDate = selectedDate.add(5, "year");
  return newDate.format("YYYY-MM-DD HH:mm:ss");
}

const $weixinjs = useWeiXinJs()
const wxInstance = computed(() => {
  if(!$weixinjs.instance) {
    return $weixinjs.init()
  }
  return $weixinjs.instance
})
async function getPartDataByScan() {
  return new Promise((resolve, reject) => {
    wxInstance.value.scanQRCode({
      needResult: 1, // 默认为0，扫描结果由微信处理，1则直接返回扫描结果，
      scanType: ["qrCode","barCode"], // 可以指定扫二维码还是一维码，默认二者都有
      success: (res) => resolve(res.resultStr),
      fail: (e) => reject(e)
    })
  })
}

async function onSubmit() {
  const option = JSON.parse(JSON.stringify(form));

  if(!form.productModel) {
    return uni.showToast({ icon: "none", title: "产品型号不能为空!"})
  }
  if(!form.buyNum || form.buyNum <= 0) {
    return uni.showToast({ icon: "none", title: "请正确填写购买数量"})
  }
  if(!form.customerName) {
    return uni.showToast({ icon: "none", title: "姓名不能为空"})
  }
  if(!form.customerMobile) {
    return uni.showToast({ icon: "none", title: "联系电话不能为空"})
  }
  if(!form.customerRegion) {
    return uni.showToast({ icon: "none", title: "所属区域不能为空"})
  }
  if(!form.customerAddress) {
    return uni.showToast({ icon: "none", title: "请填写地址！"})
  }
  if(!form.attachmentsList.length) {
    return uni.showToast({ icon: "none", title: "至少上传一张照片！"})
  }
  option.buyDt && (option.buyDt = dayjs(option.buyDt).valueOf());
  option.produceDt && (option.produceDt = dayjs(option.produceDt).valueOf());
  option.warrantyDeadline && (option.warrantyDeadline = dayjs(option.warrantyDeadline).valueOf());
  option.attachmentsList = option.attachmentsList.map(item => {
    return {
      attachmentType: "IMAGE",
      businessType: "WARRANTY_CARD",
      prefixUrl: fullOssUrl('') || `${import.meta.env.VITE_OSS_URL}`,
      ossKey: item.ossKey,
      attachmentName: item.name,
      attachmentFormat: item.attachmentFormat
    };
  });
  const { status, message } = await warrantyCard(option);
  if (!status) {
    return uni.showToast({ title: message || "激活失败，请稍候再试试！", icon: "none" });
  }
  uni.showToast({ title: "激活成功！", icon: "none"});
  uniNavigateTo({ url: "/pages/myInterest/myWarrantyCardList"})
}

function warrantyCard(data) {
  return __POST(`/consumerservice/warrantyCard/createAndActive`,
    data
  )
}

function dateFormat(e) {
  console.log(e)
}
</script>

<template>
  <view class="form-page">
    <view class="warning">目前仅支持智能马桶产品，其他产品敬请期待~</view>
    <wd-message-box />
    <wd-toast />
    <form>
      <wd-cell-group custom-class="group" title="保修产品信息" border>
        <view class="barcode" @click="onScan">
          <view>扫产品喷码获取产品信息</view>
          <wd-icon name="scan1" size="60px" color="#666666"></wd-icon>
        </view>
        <wd-cell title="产品名称" :value="form.productName" />
        <wd-cell required title="产品型号" :value="form.productModel" />
        <wd-input
          label="条形码"
          label-width="100px"
          clearable
          v-model="form.serialNumber"
          placeholder="请输入条形码"
        />
        <wd-cell class="attachmentsList" required>
          <template #title>
            <view style="color: #333333;font-size: 14px">拍照上传</view>
            <view style="color: #666666;font-size: 12px">拍产品喷码或文字区<br/>限5张<br/>每张50M以内</view>
          </template>
          <view style="display: flex;justify-content: flex-end;">
            <wds-upload v-model="form.attachmentsList" :limit="5" />
          </view>
        </wd-cell>
        <wd-calendar v-model="form.buyDt" required label="购买日期" label-width="100px" name="datetime"  />
        <wd-input
          label="购买数量"
          label-width="100px"
          name="buyNum"
          type="number"
          required
          clearable
          v-model="form.buyNum"
          placeholder="请输入购买数量"
        />
        <wd-cell title="生产日期" :value="dateFormatFull(form.produceDt)" />
        <wd-cell title="保修期限" :value="form.warrantyPeriod" />
        <wd-cell title="保修期止" :value="dateFormatFull(form.warrantyDeadline)"/>
      </wd-cell-group>
      <wd-cell-group title="消费者信息">
        <wd-input
          label="姓名"
          label-width="100px"
          name="customerName"
          required
          clearable
          v-model="form.customerName"
          placeholder="请输入姓名"
        />
        <wd-cell required title="联系电话" :value="form.customerMobile" />
        <wd-input
          label="其他联系电话"
          label-width="100px"
          name="customerStandbyMobile"
          clearable
          v-model="form.customerStandbyMobile"
          placeholder="请输入其他联系电话"
        />
        <region-picker v-model="form.customerRegion"
                     v-model:regionText="form.customerRegionText"
                     title="省市区街道"
                     placeholder="请选择省市区街道" required/>
        <wd-input
          label="详细地址"
          label-width="100px"
          name="customerAddress"
          required
          clearable
          v-model="form.customerAddress"
          placeholder="请输入详细地址"
        />
      </wd-cell-group>
    </form>

    <view style="width: 100%;padding: 15px;box-sizing: border-box;">
      <wd-button type="primary" @click="onSubmit" block>提交</wd-button>
    </view>

  </view>
</template>

<style lang="scss">
page {
  background-color: #f5f5f5;
}
</style>
<style scoped lang="scss">
.form-page {
  //padding: 10px 15px;
}
.warning{
  color: #999999;
  font-size: 12px;
  height: 28px;
  line-height: 28px;
  margin: 15px 10px;
}
.barcode {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  color: #333333;
  font-size: 14px;
  border: solid 1px #ededed;
  padding: 10px 0;
}

:deep(.wd-cell-group__left span:before) {
  content: "";
  height: 17px;
  width: 3px;
  display: inline-block;
  background-color: var(--primary-color);
  position: absolute;
  left: 8px;
  top: 16px;
  border-radius: 45px;
}
:deep(.attachmentsList .wd-cell__left) {
  flex: 0.5;
}
</style>
