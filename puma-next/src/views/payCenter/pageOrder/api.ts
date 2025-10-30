import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

export interface PayOrderCO {
  /** 主键ID */
  id: string
  /** 支付中心订单编码 */
  orderNo: string
  /** 订单来源服务名称 */
  serviceName: string
  /** 应用编码：交易发起应用应用编码 */
  appCode: string
  /** 子应用编码：交易发起子应用应用编码 */
  subAppCode: string
  /** 经销商ID */
  orgId: string
  /** 业务订单号 */
  businessOrderNo: string
  /** 三位货币代码, 默认为人民币:CNY

      @mock CNY
     /
    private String currency = "CNY";
    /
      客户端 IP

      @mock 102.100.12.10 */
  clientIp: string
  /** 设备标识：如web/pos/app

      @mock web */
  device: string
  /** 订单描述信息 */
  orderDesc: string
  /** 订单总金额 */
  amount: number
  /** 分账详情，最大支持20个子商户
      备注：分账详情中总金额若不等于订单总金额，则划分至平台商户账户
     /
    private List<SubOrderCO> subOrders;
    /
      订单备注信息 */
  remark: string
  /** 是否需要限制信用卡支付 */
  limitCreditCard: boolean
  /** 标识是否是担保交易，默认为false
      <pre>
      若为true，则交易的金额将会被暂缓结算。
      调用担保完成接口后，完成部分金额会在t+1日结算给商户，剩余部分金额退还用户。
      调用担保撤销接口，则全部资金退还给用户。
      30天后没有主动调用担保完成且没有主动调用担保撤销的交易
      将会自动按撤销处理。
      </pre> */
  secureTransaction: boolean
  /** 分期标识
      <pre>
      仅支持云闪付支付 false：不强制分期true：强制分期 默认false
      </pre> */
  installmentFlag: boolean
  /** 交易方式（线上/线下POS机） */
  payWay: string
  /** 支付时间（时间戳-精确到毫秒） */
  payTime: number
  /** 银联流水号 */
  unionPaySerialNumber: string
  /** 交易渠道流水号 */
  payChannelSerialNumber: string
  /** 交易渠道 */
  payChannel: string
  /** 订单状态 */
  status: string
  /** 支付银行卡号 */
  payBankCardNo: string
  /** 下单用户名称 */
  userName: string
  /** 下单用户联系方式 */
  userContact: string
  /** 数据包 */
  attachedData: string
  /** 数据包类型 */
  attachedDataType: string
  /** 结算银行卡号 */
  settleBankCardNo: string
  /** 创建时间 */
  createDt: number
  /** 交易渠道名称 */
  payChannelName: string
  /** 订单状态名称 */
  statusName: string
  /** 数据包类型名称 */
  attachedDataTypeName: string
}

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）

export async function fetchPayCenterUnionPayOrderRecords(params: any) {
  return await request<ListData<PayOrderCO>>(ajax().post('payment/smartQuery').format('json'), {
    executor: 'upPayOrderPageFindByCriteria',
    displays: [
      'orderNo',
      'serviceName',
      'appCode',
      'subAppCode',
      'orgId',
      'businessOrderNo',
      'orderDesc',
      'amount',
      'remark',
      'payWay',
      'payChannel',
      'status',
      'payTime',
      'unionPaySerialNumber',
      'payChannelSerialNumber',
      'payBankCardNo',
      'userName',
      'userContact',
      'settleBankCardNo',
      'createDt',
    ],
    ...params,
  })
}
