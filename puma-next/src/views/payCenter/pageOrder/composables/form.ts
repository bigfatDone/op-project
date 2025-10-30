import type { FormConfig } from '@oppein/vue-component-plus'
import { computed } from 'vue'

export function usePayCenterUnionPayOrderForm() {
  /** **** 表单options */

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '订单编码',
      property: 'orderNo',
      type: 'input',
    },
    {
      label: '订单来源服务名称',
      property: 'serviceName',
      type: 'input',
    },
    {
      label: '应用编码',
      property: 'appCode',
      type: 'input',
    },
    {
      label: '子应用编码',
      property: 'subAppCode',
      type: 'input',
    },
    {
      label: '经销商ID',
      property: 'orgId',
      type: 'input',
    },
    {
      label: '业务订单号',
      property: 'businessOrderNo',
      type: 'input',
    },
    {
      label: '订单描述信息',
      property: 'orderDesc',
      type: 'input',
    },
    {
      label: '订单总金额',
      property: 'amount',
      type: 'input',
    },
    {
      label: '交易方式',
      property: 'payWay',
      type: 'input',
    },
    {
      label: '支付时间',
      property: 'payTime',
      type: 'date',
    },
    {
      label: '银联流水号',
      property: 'unionPaySerialNumber',
      type: 'input',
    },
    {
      label: '交易渠道流水号',
      property: 'payChannelSerialNumber',
      type: 'input',
    },
    {
      label: '交易渠道',
      property: 'payChannel',
      type: 'input',
    },
    {
      label: '订单状态',
      property: 'status',
      type: 'input',
    },
    {
      label: '支付银行卡号',
      property: 'payBankCardNo',
      type: 'input',
    },
    {
      label: '下单用户名称',
      property: 'userName',
      type: 'input',
    },
    {
      label: '下单用户联系方式',
      property: 'userContact',
      type: 'input',
    },
    {
      label: '结算银行卡号',
      property: 'settleBankCardNo',
      type: 'input',
    },
    {
      label: '创建时间',
      property: 'createDt',
      type: 'date',
    },
  ])

  return {
    searchConfig,
  }
}
