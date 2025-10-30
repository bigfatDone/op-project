<template>
  <div>
    <el-row :gutter="10">
      <el-form label-width="100px">
        <el-col :span="8">
          <el-form-item label="商户订单号">
            <el-input v-model="params.bussinessOrderNo" clearable></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="订单类型">
            <el-select v-model="orderType" class="w-full">
              <el-option v-for="item in orderTypeList" :key="item.value" :label="item.label" :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="2">
          <el-button plain type="primary" @click="search">搜索</el-button>
        </el-col>
      </el-form>
    </el-row>
    <el-divider></el-divider>
    <div class="pr-3">
      <SchemaForm
        v-model="wxworkHongBaoForm"
        :formConfig="formConfig"
        v-if="orderType === 'wxworkHongBao'"
      ></SchemaForm>
      <div v-else-if="orderType === 'refundOrder'">
        <SchemaForm
          v-for="(refund, index) of refundOrderForm"
          :key="refund.id"
          v-model="refundOrderForm[index]"
          :formConfig="formConfig"
        ></SchemaForm>
        <el-divider></el-divider>
      </div>
      <SchemaForm v-model="payOrderForm" :formConfig="formConfig" v-else-if="orderType === 'payOrder'"></SchemaForm>
    </div>
  </div>
</template>
<script>
import SchemaForm from '@/components/form/SchemaForm'
import { orderTypeList } from './components/config'
import payCneterApi from '@/api/payCneter'
import { reactive, ref, computed } from 'vue'
export default {
  components: {
    SchemaForm,
  },
  setup() {
    const params = reactive({
      bussinessOrderNo: '',
    })
    const search = async () => {
      if (orderType.value === 'payOrder') {
        payOrderForm.value = (await payCneterApi.getPayOrderInfo(params)) || {}
      } else if (orderType.value === 'refundOrder') {
        const res = await payCneterApi.getRefundOrderInfo(params)
        refundOrderForm.value = res.length > 0 ? res : [{}]
      } else if (orderType.value === 'wxworkHongBao') {
        wxworkHongBaoForm.value = (await payCneterApi.getEntPayInfo(params)) || {}
      }
    }

    const orderType = ref('wxworkHongBao')
    const wxworkHongBaoForm = ref({})
    const refundOrderForm = ref([{}])
    const payOrderForm = ref({})
    const formConfig = computed(() => {
      return {
        labelWidth: '150px',
        disabled: true,
        formItemList: formItemListMap[orderType.value],
      }
    })
    const formItemListMap = {
      wxworkHongBao: [
        [
          {
            type: 'input',
            label: '活动编号',
            key: 'activityNo',
            span: 12,
          },
          {
            type: 'input',
            label: '应用编码',
            key: 'appCode',
            span: 12,
          },
          {
            type: 'input',
            label: '子应用编码',
            key: 'subAppCode',
            span: 12,
          },
          {
            type: 'input',
            label: '付款金额（分）',
            key: 'amount',
            span: 12,
          },
          {
            type: 'input',
            label: '商户订单号',
            key: 'bussinessOrderNo',
            span: 12,
          },
          {
            type: 'input',
            label: '客户端IP',
            key: 'clientIp',
            span: 12,
          },
          {
            type: 'input',
            label: '企业付款备注',
            key: 'desc',
            span: 12,
          },
          {
            type: 'input',
            label: '终端设备号',
            key: 'device',
            span: 12,
          },
          {
            type: 'input',
            label: '最后更新时间',
            key: 'lastUpdateDt',
            span: 12,
          },
          {
            type: 'input',
            label: '交易商户号',
            key: 'merchantNo',
            span: 12,
          },
          {
            type: 'input',
            label: '用户的openid',
            key: 'openid',
            span: 12,
          },
          {
            type: 'input',
            label: '订单编号',
            key: 'orderNo',
            span: 12,
          },
          {
            type: 'input',
            label: '经销商ID',
            key: 'orgId',
            span: 12,
          },
          {
            type: 'input',
            label: '付款成功时间',
            key: 'paySuccessDt',
            span: 12,
          },
          {
            type: 'input',
            label: '渠道支付结果码',
            key: 'paymentNo',
            span: 12,
          },
          {
            type: 'input',
            label: '存放错误原因',
            key: 'remark',
            span: 12,
          },
          {
            type: 'input',
            label: '订单来源服务名称',
            key: 'serviceName',
            span: 12,
          },
          {
            type: 'input',
            label: '创建时间',
            key: 'createDt',
            span: 12,
          },
        ],
      ],
      payOrder: [
        [
          {
            type: 'input',
            label: '活动编号',
            key: 'activityNo',
            span: 12,
          },
          {
            type: 'input',
            label: '金额',
            key: 'amount',
            span: 12,
          },
          {
            type: 'input',
            label: '应用编码',
            key: 'appCode',
            span: 12,
          },
          {
            type: 'input',
            label: '商品描述信息',
            key: 'body',
            span: 12,
          },
          {
            type: 'input',
            label: '商户订单号',
            key: 'bussinessOrderNo',
            span: 12,
          },
          {
            type: 'input',
            label: '通知地址',
            key: 'callbackUrl',
            span: 12,
          },
          {
            type: 'input',
            label: '所选渠道ID',
            key: 'channelId',
            span: 12,
          },
          {
            type: 'input',
            label: '渠道类型',
            key: 'channelType',
            span: 12,
          },
          {
            type: 'input',
            label: '客户端IP',
            key: 'clientIp',
            span: 12,
          },
          {
            type: 'input',
            label: '三位货币代码',
            key: 'currency',
            span: 12,
          },
          {
            type: 'input',
            label: '设备',
            key: 'device',
            span: 12,
          },
          {
            type: 'input',
            label: '订单失效时间',
            key: 'expireDt',
            span: 12,
          },
          {
            type: 'input',
            label: '关联经销商ID',
            key: 'orgId',
            span: 12,
          },
          {
            type: 'input',
            label: '支付订单ID',
            key: 'payOrderId',
            span: 12,
          },
          {
            type: 'input',
            label: '订单支付成功时间',
            key: 'paySuccessDt',
            span: 12,
          },
          {
            type: 'input',
            label: '备注',
            key: 'remark',
            span: 12,
          },
          {
            type: 'input',
            label: '订单来源服务名称',
            key: 'serviceName',
            span: 12,
          },
          {
            type: 'input',
            label: '支付状态',
            key: 'status',
            span: 12,
          },
          {
            type: 'input',
            label: '子应用编码',
            key: 'subAppCode',
            span: 12,
          },
          {
            type: 'input',
            label: '商品标题',
            key: 'subject',
            span: 12,
          },
        ],
      ],
      refundOrder: [
        [
          {
            type: 'input',
            label: '活动编号',
            key: 'activityNo',
            span: 12,
          },
          {
            type: 'input',
            label: '应用编码',
            key: 'appCode',
            span: 12,
          },
          {
            type: 'input',
            label: '子应用编码',
            key: 'subAppCode',
            span: 12,
          },
          {
            type: 'input',
            label: '设备',
            key: 'device',
            span: 12,
          },
          {
            type: 'input',
            label: '订单来源服务名称',
            key: 'serviceName',
            span: 12,
          },
          {
            type: 'input',
            label: '接入系统ID',
            key: 'transactionId',
            span: 12,
          },
          {
            type: 'input',
            label: '商户订单号',
            key: 'bussinessOrderNo',
            span: 12,
          },
          {
            type: 'input',
            label: '回调地址',
            key: 'callbackUrl',
            span: 12,
          },
          {
            type: 'input',
            label: '客户端IP',
            key: 'clientIp',
            span: 12,
          },
          {
            type: 'input',
            label: '订单编号',
            key: 'orderNo',
            span: 12,
          },
          {
            type: 'input',
            label: '订单失效时间',
            key: 'expireDt',
            span: 12,
          },
          {
            type: 'input',
            label: '退款金额',
            key: 'amount',
            span: 12,
          },
          {
            type: 'input',
            label: '三位货币代码',
            key: 'currency',
            span: 12,
          },
          {
            type: 'input',
            label: '支付总金额',
            key: 'orderAmount',
            span: 12,
          },
          {
            type: 'input',
            label: '支付状态',
            key: 'status',
            span: 12,
          },
          {
            type: 'input',
            label: '交易渠道商户号',
            key: 'merchantNo',
            span: 12,
          },
          {
            type: 'input',
            label: '经销商ID',
            key: 'orgId',
            span: 12,
          },
          {
            type: 'input',
            label: '备注',
            key: 'remark',
            span: 12,
          },
          {
            type: 'input',
            label: '退款原因',
            key: 'refundDesc',
            span: 12,
          },
          {
            type: 'input',
            label: '退款订单ID',
            key: 'refundOrderId',
            span: 12,
          },
          {
            type: 'input',
            label: '退款成功时间',
            key: 'refundSuccessDt',
            span: 12,
          },
        ],
      ],
    }
    return {
      orderType,
      params,
      wxworkHongBaoForm,
      refundOrderForm,
      payOrderForm,
      formConfig,
      orderTypeList,

      search,
    }
  },
}
</script>
