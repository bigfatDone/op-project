<template>
  <div>
    <sl-scroll-page :loading="loading" :list="dataList" :total="total" @reachBottom="reachBottom">
      <template slot="head">
        <view
          class="subsidy-activity-select op-flex-xy-center"
          @click="subsidyActivitySheet = true"
          v-if="subsidyActivityList && subsidyActivityList.length"
        >
          {{ subsidyActivityName || '请选择补贴活动' }}
          <view class="right-icon"><sl-icon name="bofang1" color="#fff" size="14rpx"></sl-icon></view>
        </view>
        <sl-search v-model="searchKeyword" clearabled placeholder="客户手机号码/客户姓名" @onSearch="onSearch()" @onClear="onSearch()">
          <template #right>
            <view class="op-m-l-lg" @click="showPopup()">
              <sl-icon
                label="状态"
                labelPos="right"
                labelSize="28rpx"
                labelColor="#fff"
                space="5"
                name="shaixuan"
                color="#fff"
                size="14"
              ></sl-icon>
            </view>
          </template>
        </sl-search>
        <view v-if="['106', '107', '108', '109'].includes(params.activityId)" class="tips-box">
          <view class="tips-toggle" @click="toggleTips">
            <text>{{ showTips ? '状态说明收起' : '状态说明展开' }}</text>
            <u-icon :name="showTips ? 'arrow-up' : 'arrow-down'" size="14" color="#4378ff"></u-icon>
          </view>
          <view class="tips-content" v-if="showTips">
            <sl-image-custom
              v-if="['107', '109'].includes(params.activityId)"
              width="100%"
              mode="widthFix"
              :src="statusExplainGuangzhou"
              bgColor="transparent"
              :isPreview="true"
            ></sl-image-custom>
            <sl-image-custom
              v-if="['106', '108'].includes(params.activityId)"
              width="100%"
              mode="widthFix"
              :src="statusExplainWuhan"
              bgColor="transparent"
              :isPreview="true"
            ></sl-image-custom>
          </view>
        </view>
      </template>
      <template slot="content" v-if="dataList.length">
        <div class="list safe-padding-bottom op-p-x-lg op-p-b-lg">
          <div class="list-item" v-for="item in dataList" :key="item.id">
            <div class="cell">
              <div class="label">客户：</div>
              <div class="value">{{ item.customerName }}</div>
            </div>
            <view class="cell-line"></view>
            <div class="cell">
              <div class="label">手机号：</div>
              <div class="value">{{ item.customerTel }}</div>
            </div>
            <view class="cell-line"></view>
            <div class="cell">
              <div class="label">金额合计为：</div>
              <div class="value total">￥{{ getAmountThousands(item.totalAmount) }}</div>
            </div>
            <view class="cell-line"></view>
            <div class="cell">
              <div class="label">登记状态：</div>
              <div class="value">{{ getDictNameByValue('ROOT_MTDS_subsidy_order_status', item.status) }}</div>
            </div>
            <view class="cell-line"></view>
            <template v-if="item.activityType !== 'activity_enterprise'">
              <div class="cell">
                <div class="label">合同状态：</div>
                <div class="value">{{ getDictNameByValue('ROOT_MTDS_econtract_sign_status', item.econtractSignStatus) }}</div>
              </div>
              <!-- 送装状态 -->
              <view>
                <view class="cell-line"></view>
                <div class="cell">
                  <div class="label">送装状态：</div>
                  <div class="value">
                    {{ getDeliveryStatus(item) }}
                  </div>
                  <view class="detail-btn2" v-if="item.subsidyCheckResult" @click="handleCause(item)">原因</view>
                </div>
              </view>
              <div class="cell">
                <div class="label">发票状态：</div>
                <div class="value">{{ item.invoiceStatusName }}</div>
              </div>
              <view class="cell-line"></view>
              <template v-if="['106', '108'].includes(item.activityId)">
                <div class="cell">
                  <div class="label">集团审核：</div>
                  <div class="value">
                    {{ (item && item.groupAuditStatusDesc) || '' }}
                    <span class="group-audit-fail" @click="onShowGroupAuditReasonModal(item)" v-if="item.groupAuditStatus === 'audit_fail'">
                      原因
                    </span>
                  </div>
                </div>
                <view class="cell-line"></view>
              </template>
            </template>
            <!-- 失效单只展示查看按钮 1：失效 0：有效 -->
            <view class="op-flex op-flex-end op-flex-wrap">
              <view
                v-if="item.status === 'pay_todo' && item.activityType === 'activity_pos' && item.isInvalid !== 1"
                class="detail-btn"
                @click="handlePosPay(item)"
              >
                去收款
              </view>
              <view v-if="deletePermission(item) && item.isInvalid !== 1" class="detail-btn danger" @click="handleDelete(item.id)">
                失效
              </view>
              <view v-if="resignPermission(item) && item.isInvalid !== 1" class="detail-btn" @click="handleShare(item, 'resign', true)">
                重签合同
              </view>
              <view
                v-if="cancellationPermission(item) && item.isInvalid !== 1"
                class="detail-btn danger"
                @click="handleShare(item, 'cancellation', true)"
              >
                作废合同
              </view>

              <!-- 线下已退款 -->
              <!-- <view v-if="refundPermission(item) && item.isInvalid !== 1" class="detail-btn" @click="handleOfflineRefund(item)">
                线下已退款
              </view> -->

              <!-- 退款 -->
              <view v-if="refundPermission(item) && item.isInvalid !== 1" class="detail-btn" @click="handleRefund(item)">
                {{ item.refundQrCodeEnable ? '生成退款码' : '退款' }}
              </view>

              <!-- 送货单 -->
              <view v-if="item.deliveryCo.deliveryOrderEnable && item.isInvalid !== 1" class="detail-btn" @click="handleDelivery(item)">
                填写送货单
              </view>
              <view
                v-else-if="
                  (item.deliveryCo.deliveryOrderCancelEnable || item.deliveryCo.deliveryOrderInvalidEnable) && item.isInvalid !== 1
                "
                class="detail-btn danger"
                @click="handleDeliveryOrder(item)"
              >
                作废送货单
              </view>
              <!-- 重签送货单 -->
              <view class="detail-btn" v-if="item.deliveryCo.deliveryOrderMultiEnable" @click="handleDelivery(item, '重签送货单')">
                重签送货单
              </view>
              <!-- 上传送货图 -->
              <view v-if="item.deliveryOrderPicEnable && item.isInvalid !== 1" class="detail-btn">
                <!-- 无锡国补 -->
                <view v-if="item.activityId === '102'" @click="handleDeliveryImage102(item)">上传送货图</view>
                <view v-else @click="handleDeliveryImage(item)">上传送货图</view>
              </view>

              <!-- 安装验收 -->
              <view v-if="item.receiveCo.receiveOrderEnable && item.isInvalid !== 1" class="detail-btn" @click="handleReceive(item)">
                安装验收
              </view>
              <!-- 重签安装单 -->
              <view class="detail-btn" v-if="item.receiveCo.receiveOrderMultiEnable" @click="handleReceive(item)">重签安装单</view>
              <view
                v-else-if="(item.receiveCo.receiveOrderCancelEnable || item.receiveCo.receiveOrderInvalidEnable) && item.isInvalid !== 1"
                class="detail-btn danger"
                @click="handleReceiveOrder(item)"
              >
                作废安装验收
              </view>

              <!-- 上传安装图 -->
              <view v-if="item.receiveInstallPicEnable && item.isInvalid !== 1" class="detail-btn" @click="handleInstall(item)">
                上传安装图
              </view>
              <!-- 上传外包装图 -->
              <view v-if="item.savePackagePictureEnable && item.isInvalid !== 1" class="detail-btn" @click="handleOuterPackage(item)">
                上传外包装图
              </view>

              <!-- 报价清单 -->
              <view v-if="item.contractInfoEnable && item.isInvalid !== 1" class="detail-btn" @click="handleContract(item)">报价清单</view>

              <view class="detail-btn" @click="handleShare(item)" v-if="item.isInvalid !== 1">转发</view>
              <view class="detail-btn" v-if="item.specBlank" @click="handleRejectionReason(item)">补填规格</view>
              <view class="detail-btn" @click="handleDetail(item)">查看</view>
              <view
                class="detail-btn"
                @click="onOrderEdit(item)"
                v-if="['106', '108'].includes(item.activityId) && item.subsidyOrderItemUpdateEnable"
              >
                订单修改
              </view>
              <view
                class="detail-btn"
                @click="onGroupAudit(item)"
                v-if="
                  ['106', '108'].includes(item.activityId) &&
                  (['wait', 'check_nopass'].includes(item.subsidyCheckStatus) || !item.subsidyCheckStatus) &&
                  ['waiting_submit', 'audit_fail'].includes(item.groupAuditStatus)
                "
              >
                提交核验资料
              </view>
            </view>

            <!-- 失效标志 -->
            <view v-if="item.isInvalid === 1" class="invalid-tag">
              <sl-image-custom width="120rpx" mode="widthFix" :src="invalidImg" bgColor="transparent"></sl-image-custom>
            </view>
          </div>
          <view v-if="!dataList.length" class="op-p-lg detail__tips">暂无数据</view>
        </div>
      </template>
    </sl-scroll-page>

    <!-- 筛选面板 -->
    <ListFilterPopup ref="ListFilterPopupRef" @confirm="screenConfirm"></ListFilterPopup>

    <u-popup
      :show="subsidyActivitySheet"
      :closeOnClickOverlay="true"
      :safeAreaInsetBottom="false"
      @close="subsidyActivitySheet = false"
      closeable
      mode="bottom"
      bgColor="transparent"
    >
      <view class="subsidy-activity-sheet">
        <view class="subsidy-activity-sheet-title">补贴活动</view>
        <scroll-view :scroll-y="true" style="width: 100%; height: calc(80vh - 88rpx)" class="bottom-btn-safe-padding-bottom">
          <view class="subsidy-activity-sheet-list">
            <view
              class="subsidy-activity-sheet-item"
              :class="{ active: item.id === params.activityId }"
              v-for="item in subsidyActivityList"
              :key="item.id"
              @click="handleSelectActivity(item)"
            >
              {{ item.activityName }}
            </view>
          </view>
        </scroll-view>
      </view>
    </u-popup>
    <!-- 筛选补贴单活动 -->
    <!-- <u-action-sheet
      :actions="subsidyActivityList"
      :show="subsidyActivitySheet"
      :closeOnClickOverlay="true"
      :safeAreaInsetBottom="true"
      :closeOnClickAction="true"
      round="16rpx"
      cancelText="取消"
      @select="handleSelectActivity"
      @close="subsidyActivitySheet = false"
    ></u-action-sheet> -->

    <!-- 发起验收弹窗 u-popup -->
    <u-popup
      :show="receivePopup"
      @close="receivePopupClose"
      :closeOnClickOverlay="false"
      :safeAreaInsetBottom="false"
      mode="center"
      bgColor="transparent"
    >
      <view class="receive-popup">
        <view class="receive-popup-title op-p-lg">
          {{
            currentSubsidyOrder && currentSubsidyOrder.deliveryCo && currentSubsidyOrder.deliveryCo.deliveryOrderMultiEnable
              ? '重签安装单'
              : '发起验收'
          }}
        </view>
        <view style="width: 600rpx" v-if="currentSubsidyOrder && ['108', '106'].includes(currentSubsidyOrder.activityId)">
          <VerifyUploadRequireTips />
        </view>
        <view class="receive-popup-info op-p-x-40 op-p-y-lg op-flex op-flex-between" @click="receiveInstallDatePicker = true">
          <view>安装日期</view>
          <view class="op-flex-xy-center">
            <view v-if="receiveInstallDate">{{ formatDate(receiveInstallDate, 'yyyy/MM/dd') || '' }}</view>
            <view v-else style="color: #909399">请选择日期</view>
            <view class="op-m-l-base">
              <sl-icon name="icon-xiangyoujiantou1" color="#666" size="22rpx"></sl-icon>
            </view>
          </view>
        </view>

        <view class="receive-handle">
          <view class="button reset-button" @click="receivePopupClose">取消</view>
          <view class="left-line"></view>
          <view class="button confirm-button" @click="receiveConfirm">转发客户验收</view>
        </view>
      </view>
    </u-popup>

    <!-- 线下已退款 u-popup -->
    <u-popup
      :show="offlineRefundPopup"
      @close="offlineRefundPopupClose"
      :closeOnClickOverlay="false"
      :safeAreaInsetBottom="false"
      mode="center"
      bgColor="transparent"
    >
      <view class="offline-refund-popup">
        <view class="offline-refund-popup-title op-p-lg">标记线下已退款</view>
        <view class="offline-refund-popup-tips">
          温馨提示：标记操作线下已退款后，登记状态自动变为退款成功，
          <view class="danger">无法撒回，请谨慎操作操作！</view>
        </view>
        <view class="offline-refund-popup-info op-p-x-40 op-p-y-lg op-flex op-flex-between" @click="offlineRefundDatePicker = true">
          <view>退款日期</view>
          <view class="op-flex-xy-center">
            <view v-if="offlineRefundDate">{{ formatDate(offlineRefundDate, 'yyyy/MM/dd') || '' }}</view>
            <view v-else style="color: #909399">请选择日期</view>
            <view class="op-m-l-base">
              <sl-icon name="icon-xiangyoujiantou1" color="#666" size="22rpx"></sl-icon>
            </view>
          </view>
        </view>

        <view class="offline-refund-handle">
          <view class="button reset-button" @click="offlineRefundPopupClose">取消</view>
          <view class="left-line"></view>
          <view class="button confirm-button" @click="offlineRefundConfirm">确认</view>
        </view>
      </view>
    </u-popup>

    <!-- 量尺日期 -->
    <u-datetime-picker
      v-if="receiveInstallDatePicker"
      :show="receiveInstallDatePicker"
      :value="receiveInstallDate"
      :closeOnClickOverlay="true"
      @close="receiveInstallDatePicker = false"
      @cancel="receiveInstallDatePicker = false"
      @confirm="receivInstallDateConfirm"
      mode="date"
    ></u-datetime-picker>

    <!-- 线下退款日期 -->
    <u-datetime-picker
      v-if="offlineRefundDatePicker"
      :show="offlineRefundDatePicker"
      :value="offlineRefundDate"
      :closeOnClickOverlay="false"
      @close="offlineRefundDatePicker = false"
      @cancel="offlineRefundDatePicker = false"
      @confirm="offlineRefundDateConfirm"
      mode="date"
    ></u-datetime-picker>
    <!--  确认手机号姓名实名弹窗、修改手机号弹窗  -->
    <ConfirmIdentityWithPhoneModel ref="confirmIdentityWithPhoneModelRef" />
    <ConfirmIdentityWithPhoneNameModel ref="confirmIdentityWithPhoneNameModelRef" />
    <OrderEditWarningModel ref="orderEditWarningModelRef" />
    <!--  确认提交集团审核 106 108   -->
    <u-modal title="集团初审不通过原因" :show="showGroupAuditReasonModal" @confirm="showGroupAuditReasonModal = false">
      <view style="display: flex; flex-direction: column">
        <view style="color: #333; font-size: 28rpx; margin-bottom: 24rpx">{{ currentOrder && currentOrder.groupAuditRemark }}</view>
        <view style="color: red; font-size: 28rpx">修改核验资料后，核查资料准确后提交资料审核</view>
      </view>
    </u-modal>
  </div>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { getAmountThousands, formatDate, isNumber } from '@/utils/tools'
import { stateSubsidyShare } from '@/pages-business/static/stateSubsidy'
import { Alert, Modal, Confirm } from '@/utils/dialog'

// 筛选面板
import ListFilterPopup from './components/list-filter-popup.vue'
import env from '@/utils/env'
import ConfirmIdentityWithPhoneModel from '@/pages-business/state-subsidy/components/confirm-identity-with-phone-model.vue'
import VerifyUploadRequireTips from '@/pages-business/state-subsidy/components/verify-upload-require-tips.vue'
import OrderEditWarningModel from '@/pages-business/state-subsidy/components/order-edit-warning-model.vue'
import ConfirmIdentityWithPhoneNameModel from '@/pages-business/state-subsidy/components/confirm-identity-with-phone-name-model.vue'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images`

export default {
  components: {
    ConfirmIdentityWithPhoneNameModel,
    OrderEditWarningModel,
    VerifyUploadRequireTips,
    ConfirmIdentityWithPhoneModel,
    ListFilterPopup
  },
  data() {
    return {
      loading: 'nomore',
      searchKeyword: '',
      total: 0,
      dataList: [],
      // 国补活动列表
      subsidyActivityList: [],
      // 控制国补活动选择
      subsidyActivitySheet: false,
      // 当前激活国补活动名称
      subsidyActivityName: '',
      params: {
        customerId: '',
        customerName: '',
        customerTel: '',
        orgId: '',
        payBeginTime: '',
        payEndTime: '',
        // 补贴单状态
        status: '',
        // 送装单状态
        deliveryOrderStatus: '',
        // 验收单状态
        receiveOrderStatus: '',
        // 是否核验资料齐全
        auditFileStatus: '',
        // 集团审核状态
        groupAuditStatus: '',
        // 有效状态 默认有效
        isInvalid: 0,
        // 活动id
        activityId: '',
        pageNo: 1,
        pageSize: 20
      },
      // 发起验收弹窗
      receivePopup: false,
      // 线下已退款弹窗
      offlineRefundPopup: false,
      // 当前选中补贴单
      currentSubsidyOrder: null,
      // 选择日期时间控制
      receiveInstallDatePicker: false,
      // 线下退款日期选择
      offlineRefundDatePicker: false,
      // 核验资料审核原因弹窗
      showGroupAuditReasonModal: false,
      currentOrder: null,
      // 安装日期
      receiveInstallDate: new Date().getTime(),
      // 线下退款日期
      offlineRefundDate: new Date().getTime(),
      // 失效图标
      invalidImg: `${imageOssPath}/pages-business/zhengfubutie/invalid.png`,
      // 广州活动状态说明
      statusExplainGuangzhou: `${imageOssPath}/pages-business/zhengfubutie/status-guangzhou.jpg`,
      // 武汉活动状态说明
      statusExplainWuhan: `${imageOssPath}/pages-business/zhengfubutie/status-wuhan.jpg`,
      showTips: false,
      homeActivityType: []
    }
  },
  computed: {
    ...mapGetters(['workPermissionsMapList', 'getDictNameByValue'])
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    getAmountThousands,
    // 权限校验
    checkPermission(p) {
      return !!this.workPermissionsMapList['sale-tool-frontend/subsidyActivities/' + p]
    },
    // 删除
    deletePermission(item) {
      return (
        this.checkPermission('removeRecord') &&
        item?.econtractSignStatus !== 'sign_success' &&
        !['pay_success', 'refund_todo', 'pay_todo'].includes(item.status)
      )
    },
    // 重签
    resignPermission(item) {
      return (
        this.checkPermission('remakeContract') &&
        (item.econtractSignStatus === 'sign_invalid' || item.econtractSignStatus === 'sign_todo') &&
        (item.status === 'pay_success' || item.status === 'pay_todo')
      )
    },
    // 作废
    cancellationPermission(item) {
      return this.checkPermission('invalidContract') && item?.econtractInvalidEnable
    },
    // 退款
    refundPermission(item) {
      return this.checkPermission('refundApply') && item?.refundApplyEnable
    },
    // 获取国补活动列表(用户可参与的活动)
    async getSubsidyActivityList(activityId) {
      this.loading = 'loading'
      const params = {}
      if (this.homeActivityType === 'qibu') {
        params.activityTypeList = 'activity_enterprise'
      } else {
        params.activityTypeList = 'activity_unionpay,activity_ecommerce,activity_pos'
      }
      const { status, data, message } = await this.$http('stateSubsidy/subsidyHistoryActivityList', params)
      this.loading = ''
      if (!status) {
        this.$Toast(message || '补贴活动获取失败，请稍候重试')
        return
      }
      let activeIndex = 0
      this.subsidyActivityList = (data || []).reduce((prev, cur, index) => {
        if (cur.id === activityId) {
          activeIndex = index
        }
        const color = activityId ? (activityId === cur.id ? '#4378ff' : '#333') : index === 0 ? '#4378ff' : '#333'
        prev.push({
          ...cur,
          name: cur.activityName,
          color: color
        })
        return prev
      }, [])
      this.params.activityId = this.subsidyActivityList[activeIndex]?.id
      this.subsidyActivityName = this.subsidyActivityList[activeIndex]?.activityName
    },
    // 获取补贴单列表
    async getSubsidyOrderList(pageNo = 1) {
      if (this.loading === 'loading') {
        return
      }
      this.params.customerTel = ''
      this.params.customerName = ''
      if (this.searchKeyword) {
        if (isNumber(+this.searchKeyword) && this.searchKeyword.length === 11) {
          this.params.customerTel = this.searchKeyword
        } else {
          this.params.customerName = this.searchKeyword
        }
      }
      pageNo === 1 && (this.dataList = [])
      this.params.pageNo = pageNo

      this.loading = 'loading'
      const { status, data, message } = await this.$http('stateSubsidy/selectSubsidyOrderMarketPage', this.params)

      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '补贴单列表获取失败，请稍候重试')
        return
      }

      this.total = data.total
      this.loading = 'success'
      const list = data?.records || []
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
    },
    // 选择补贴活动
    handleSelectActivity(item) {
      // 每次切换活动时，重置条件过滤状态
      this.clearConditionFilterHandler()
      this.params.activityId = item.id
      this.subsidyActivityName = item.activityName
      this.subsidyActivitySheet = false
      this.getSubsidyOrderList()
    },
    // 清空条件过滤面板
    clearConditionFilterHandler() {
      this.params.deliveryOrderStatus = ''
      this.params.receiveOrderStatus = ''
      this.params.subsidyCheckStatus = ''
    },
    // 显示筛选面板
    showPopup() {
      this.$refs.ListFilterPopupRef.show({
        activityId: this.params.activityId,
        subsidyOrderStatus: this.params.status,
        deliveryOrderStatus: this.params.deliveryOrderStatus,
        receiveOrderStatus: this.params.receiveOrderStatus,
        auditFileStatus: this.params.auditFileStatus,
        isInvalid: this.params.isInvalid,
        subsidyCheckStatus: this.params.subsidyCheckStatus || '',
        payBeginTime: this.params.payBeginTime,
        payEndTime: this.params.payEndTime
      })
    },
    // popup筛选确认
    async screenConfirm({
      subsidyOrderStatus,
      deliveryOrderStatus,
      receiveOrderStatus,
      auditFileStatus,
      isInvalid,
      payBeginTime,
      payEndTime,
      subsidyCheckStatus,
      groupAuditStatus
    }) {
      this.params.status = subsidyOrderStatus
      this.params.deliveryOrderStatus = deliveryOrderStatus
      this.params.receiveOrderStatus = receiveOrderStatus
      this.params.auditFileStatus = auditFileStatus
      this.params.isInvalid = isInvalid
      this.params.subsidyCheckStatus = subsidyCheckStatus
      this.params.payBeginTime = payBeginTime
      this.params.payEndTime = payEndTime
      this.params.groupAuditStatus = groupAuditStatus // TODO: 集团审核状态 字段待添加
      this.getSubsidyOrderList()
    },
    // 确认搜搜
    onSearch() {
      this.getSubsidyOrderList()
    },
    reachBottom() {
      if (this.total > this.dataList.length) {
        this.getSubsidyOrderList(this.params.pageNo + 1)
      }
    },
    // 补贴单详情
    handleDetail(item) {
      this.$jumpTo({ name: 'gb-detail', params: { subsidyOrderId: item.id, activityId: item.activityId } })
    },
    // 核验不通过原因
    handleRejectionReason(item) {
      this.$jumpTo({ name: 'gb-detail', params: { subsidyOrderId: item.id, activityId: item.activityId, isButton: true } })
      // if (item.specBlank) {
      //   Modal({
      //     title: '核验不通过原因',
      //     content: item.subsidyCheckResult,
      //     confirmText: '前往补填',
      //     confirm: () => {
      //       this.$jumpTo({ name: 'gb-detail', params: { subsidyOrderId: item.id, activityId: item.activityId, isButton: true } })
      //     },
      //     cancel: () => {}
      //   })
      // } else {
      //   uni.showModal({
      //     title: '核验不通过原因',
      //     content: item.subsidyCheckResult,
      //     showCancel: false
      //   })
      // }
    },
    handleCause(item) {
      uni.showModal({
        title: '核验不通过原因',
        content: item.subsidyCheckResult,
        showCancel: false
      })
    },
    // 报价清单
    handleContract(item) {
      this.$jumpTo({
        name: 'gb-quotation-list',
        params: { subsidyOrderId: item.id, activityId: item.activityId }
      })
    },
    /**
     * 处理分享事件
     * @param {Object} item - 被分享的项目，包含项目的信息
     * @param {string} type - 分享的类型，为空字符串时使用默认类型
     *  - type： resign 重新签订合同
     *  - type： cancellation 合同作废
     *  - type： cancelDeliveryOrder 送货单作废
     *  - type： receive 发起验收
     *  - type： invalidReceiveOrder 验收函作废
     *  - type： delivery 产品送货单确认
     * @param needConfirmCustomerTel 是否需要确认客户手机号
     */
    handleShare(item, type = '', needConfirmCustomerTel = false) {
      if (type !== 'cancellation' && item?.customerInvalidStatus === 0) {
        Alert('当前客户为失效客户，请联系导购重新建档，重新发起签约支付链接')
        return
      }
      const shareQuery = { subsidyOrderId: item.id, activityId: item.activityId, businessType: type, shareTitle: '' }

      // 送货单ID存在 && 送货单签约状态未待签约。则直接转发送货单签约分享
      if (!type && item?.deliveryCo?.deliveryOrderId && item?.deliveryCo?.deliveryOrderSignStatus === 'sign_todo') {
        shareQuery.businessType = 'delivery'
      }

      const shareTitleMap = {
        resign: '重新签订合同',
        cancellation: '合同作废确认',
        cancelDeliveryOrder: '送货单作废确认',
        receive: '发起验收',
        invalidReceiveOrder: '验收作废确认',
        delivery: '产品送货单确认'
      }

      if (shareTitleMap[type]) {
        shareQuery.shareTitle = shareTitleMap[type]
      }

      if (
        !needConfirmCustomerTel ||
        (type === 'cancelDeliveryOrder' &&
          (!item?.deliveryCo?.deliveryOrderSignStatus || item?.deliveryCo?.deliveryOrderSignStatus === 'sign_todo')) ||
        (type === 'receive' && (!item?.receiveCo?.receiveOrderSignStatus || item?.receiveCo?.receiveOrderSignStatus === 'sign_todo')) ||
        (['resign', 'cancellation'].includes(type) && (!item?.econtractSignStatus || item?.econtractSignStatus === 'sign_todo'))
      ) {
        stateSubsidyShare(shareQuery)
      } else {
        // 确认修改手机号弹窗
        this.$refs.confirmIdentityWithPhoneModelRef.showModal(item.id, [
          () => stateSubsidyShare(shareQuery),
          () => {
            console.log('call edit phone')
          }
        ])
      }
    },
    // 去收款
    handlePosPay(item) {
      this.$jumpTo({ name: 'gb-pos-pay', params: { subsidyOrderId: item.id, activityId: item.activityId } })
    },
    // 删除记录
    handleDelete(subsidyOrderId) {
      Modal({
        title: '温馨提示',
        content: '确认失效此条记录吗？',
        confirm: async () => {
          if (!subsidyOrderId) {
            this.$Toast('补贴单id异常')
            return
          }
          const { status } = await this.$http('stateSubsidy/subsidyOrderInvalid', {
            subsidyOrderId
          })
          if (!status) {
            return
          }
          this.$Toast('失效成功')
          this.getSubsidyOrderList()
        },
        cancel: () => {
          this.$Toast('操作已取消')
        }
      })
    },
    // 退款
    async handleRefund(item) {
      // 退款 Id
      const subsidyOrderId = (item && item.id) || null
      // 退款请求
      const refundRequest = (id) =>
        this.$http('stateSubsidy/subsidyOrderRefundStart', {
          id
        })
      // POS机活动退款，查看退款二维码
      if (item.activityType === 'activity_pos' && item.refundQrCodeEnable) {
        if (!subsidyOrderId) {
          this.$Toast('补贴单id异常')
          return
        }
        // 其他活动退款
        const { status, message, data: posPayUrl } = await refundRequest(subsidyOrderId)
        if (status && posPayUrl) {
          return this.$jumpTo({ name: 'gb-pos-refund', params: { subsidyOrderId, posPayUrl } })
        }
        return this.$Toast(message || '退款申请已提交，财务审核中。')
      } else {
        const tooltip =
          '请确认清楚客户是否已享受优惠折扣，若已享受则不建议退款，否则客户想要再购买就无法再享受优惠了！再次点确认，就提交成功。点取消就不发起退款'
        Modal({
          title: '温馨提示',
          content: tooltip,
          confirm: async () => {
            if (!subsidyOrderId) {
              this.$Toast('补贴单id异常')
              return
            }

            // 其他活动退款
            const { status, message } = await refundRequest(subsidyOrderId)
            if (!status) {
              this.$Toast(message || '退款失败，请稍候重试')
              return
            }
            this.$Toast('已发起退款申请！')
            this.getSubsidyOrderList()
          },
          cancel: () => {
            this.$Toast('退款操作已取消')
          }
        })
      }
    },
    // 线下已退款
    handleOfflineRefund(item) {
      this.offlineRefundPopup = true
    },
    // 填写送货单
    handleDelivery(item, title = '') {
      this.$jumpTo({ name: 'gb-delivery', params: { subsidyOrderId: item.id, activityId: item.activityId, title } })
    },
    // 发起验收
    handleReceive(item) {
      this.receivePopup = true
      this.receiveInstallDate = new Date().getTime()
      this.currentSubsidyOrder = item
    },
    // 发起验收关闭、取消
    receivePopupClose() {
      this.receivePopup = false
      this.receiveInstallDate = new Date().getTime()
      this.currentSubsidyOrder = null
    },
    // 线下已退款关闭、取消
    offlineRefundPopupClose() {
      this.offlineRefundPopup = false
    },
    // 线下已退款关闭、取消
    // 确认安装日期
    receivInstallDateConfirm({ value }) {
      this.receiveInstallDate = value
      this.receiveInstallDatePicker = false
    },
    // 线下退款日期确认
    offlineRefundDateConfirm({ value }) {
      this.offlineRefundDate = value
      this.offlineRefundDatePicker = false
    },
    // 发起验收确认
    receiveConfirm() {
      const _receiveConfirm = async () => {
        const { status } = await this.$http(
          'stateSubsidy/receiveOrderSave',
          {
            subsidyOrderId: this.currentSubsidyOrder.id,
            installDate: this.receiveInstallDate,
            redirectUrl: 'https://ai.oppein.com/terminal-web/#/pages/common/webview-back/index'
          },
          { loading: true }
        )
        if (!status) {
          return
        }
        this.$Toast('提交成功')
        await this.handleShare(this.currentSubsidyOrder, 'receive')
        this.getSubsidyOrderList()
        this.receivePopupClose()
      }
      // 确认修改手机号弹窗
      // 2025年湖北家装国补、第3轮专项补贴
      if (['106', '108'].includes(this.currentSubsidyOrder.activityId)) {
        // 修改名字、手机号
        this.$refs.confirmIdentityWithPhoneNameModelRef.showModal(this.currentSubsidyOrder, [_receiveConfirm, () => {}])
        this.receivePopup = false
      } else {
        // 其他活动
        // 仅仅修改手机号
        this.$refs.confirmIdentityWithPhoneModelRef.showModal(this.currentSubsidyOrder.id, [_receiveConfirm, () => {}])
      }
    },
    // 上传送货图-无锡
    handleDeliveryImage102(item) {
      this.$jumpTo({ name: 'gb-delivery-image-102', params: { subsidyOrderId: item.id, activityId: item.activityId } })
    },
    // 上传送货图
    handleDeliveryImage(item) {
      this.$jumpTo({ name: 'gb-delivery-image', params: { subsidyOrderId: item.id, activityId: item.activityId } })
    },
    // 上传安装图
    handleInstall(item) {
      if (item.receiveInstallPicType === 'jiazhuang') {
        // 挂类目
        this.$jumpTo({ name: 'gb-installation', params: { subsidyOrderId: item.id, activityId: item.activityId } })
      } else if (item.receiveInstallPicType === 'jiadian') {
        // 挂补贴单
        this.$jumpTo({ name: 'gb-installation-v2', params: { subsidyOrderId: item.id, activityId: item.activityId } })
      }
    },
    // 作废送货单
    handleDeliveryOrder(item) {
      // 作废
      const deliveryOrderInvalidEnable = !!item.deliveryCo?.deliveryOrderInvalidEnable
      // 取消
      const deliveryOrderCancelEnable = !!item.deliveryCo?.deliveryOrderCancelEnable
      if (!deliveryOrderInvalidEnable && !deliveryOrderCancelEnable) {
        this.$Toast('当前不可操作')
        return
      }
      const deliveryOrderId = item?.deliveryCo?.deliveryOrderId
      if (!deliveryOrderId) {
        this.$Toast('送货单id异常')
        return
      }
      Confirm({
        content: `确认是否作废该送货单，作废送货单需要重新填写送货单。`,
        confirm: async () => {
          const _subsidyCancelEContract = async () => {
            // 作废需要客户签作废合同
            if (deliveryOrderInvalidEnable) {
              this.handleShare(item, 'cancelDeliveryOrder')
              return
            }
            const { status, message } = await this.$http(
              'stateSubsidy/subsidyCancelEContract',
              {
                businessId: deliveryOrderId
              },
              {
                loading: '正在作废中...'
              }
            )
            if (!status) {
              this.$Toast(message)
              return
            }
            this.$Toast('送货单已作废')
            this.getSubsidyOrderList()
          }
          // 确认修改手机号弹窗 未签约之前直接作废
          if (!item?.deliveryCo?.deliveryOrderSignStatus || item?.deliveryCo?.deliveryOrderSignStatus === 'sign_todo') {
            _subsidyCancelEContract()
          } else {
            this.$refs.confirmIdentityWithPhoneModelRef.showModal(item.id, [_subsidyCancelEContract, () => {}])
          }
        }
      })
    },
    // 作废安装验收
    handleReceiveOrder(item) {
      // 作废
      const receiveOrderInvalidEnable = !!item.receiveCo?.receiveOrderInvalidEnable
      // 取消
      const receiveOrderCancelEnable = !!item.receiveCo?.receiveOrderCancelEnable
      if (!receiveOrderInvalidEnable && !receiveOrderCancelEnable) {
        this.$Toast('当前不可操作')
        return
      }
      const receiveOrderId = item?.receiveCo?.receiveOrderId
      if (!receiveOrderId) {
        this.$Toast('验收id异常')
        return
      }
      Confirm({
        content: `确认是否作废该验收函，作废验收函需要重新发起验收。`,
        confirm: async () => {
          const _subsidyCancelEContract = async () => {
            // 作废需要客户签作废合同
            if (receiveOrderInvalidEnable) {
              this.handleShare(item, 'invalidReceiveOrder')
              return
            }
            const { status, message } = await this.$http(
              'stateSubsidy/subsidyCancelEContract',
              {
                businessId: receiveOrderId
              },
              {
                loading: '正在作废中...'
              }
            )
            if (!status) {
              this.$Toast(message)
              return
            }
            this.$Toast('验收已作废')
            this.getSubsidyOrderList()
          }
          // 确认修改手机号弹窗 未签约之前直接作废
          if (!item?.receiveCo?.receiveOrderSignStatus || item?.receiveCo?.receiveOrderSignStatus === 'sign_todo') {
            _subsidyCancelEContract()
          } else {
            // 确认修改手机号弹窗
            this.$refs.confirmIdentityWithPhoneModelRef.showModal(item.id, [_subsidyCancelEContract, () => {}])
          }
        }
      })
    },
    // 上传外包装图
    handleOuterPackage(item) {
      this.$jumpTo({ name: 'gb-outer-package', params: { subsidyOrderId: item.id, activityId: item.activityId } })
    },
    getDeliveryStatus(item) {
      const { deliveryCo, receiveCo, subsidyCheckStatusName } = item
      const parts = []

      // 送货状态
      if (deliveryCo?.deliveryOrderStatusName) {
        parts.push(deliveryCo.deliveryOrderStatusName)
      }

      // 验收状态
      if (receiveCo?.receiveOrderStatusName) {
        parts.push(receiveCo.receiveOrderStatusName)
      }

      // 补贴审核状态
      if (subsidyCheckStatusName) {
        parts.push(subsidyCheckStatusName)
      }

      return parts.join(' - ')
    },
    toggleTips() {
      this.showTips = !this.showTips
    },
    // 编辑订单 活动：106 108
    onOrderEdit(item) {
      this.$refs.orderEditWarningModelRef.showModal(item)
    },
    // 跳转集团审核 活动：106 108
    onGroupAudit(item) {
      this.$jumpTo({ name: 'gb-detail', params: { subsidyOrderId: item.id, activityId: item.activityId, isGroupAudit: 1 } })
    },
    // 显示集团审核失败原因 活动：106 108
    onShowGroupAuditReasonModal(row) {
      this.showGroupAuditReasonModal = true
      this.currentOrder = row
    }
  },
  async onLoad(query) {
    // 批量获取字典
    await this.selectDictMapByCon({
      /**
       * ROOT_MTDS_subsidy_order_status: MTDS字典-国补-登记状态
       * ROOT_MTDS_econtract_sign_status: MTDS字典-电子合同-签约进度
       */
      dictTypeList: ['ROOT_MTDS_subsidy_order_status', 'ROOT_MTDS_econtract_sign_status']
    })
    const activityId = query?.activityId
    this.homeActivityType = query?.homeActivityType
    await this.getSubsidyActivityList(activityId)
    this.getSubsidyOrderList()
    uni.$on('refreshSubsidyOrderList', () => {
      this.getSubsidyOrderList()
    })
  },
  onUnload() {
    uni.$off('refreshSubsidyOrderList')
  }
}
</script>
<style>
page {
  background-color: #899ef6;
}
</style>
<style lang="scss" scoped>
.subsidy-activity-select {
  height: 100rpx;
  background: rgba($color: #ffffff, $alpha: 0.2);
  line-height: 1;
  font-weight: 600;
  font-size: 32rpx;
  color: #fff;
  text-align: center;
  .right-icon {
    margin-left: 16rpx;
    transform: rotate(90deg);
  }
}
.list {
  .detail__tips {
    padding: 100rpx 0;
    margin: 24rpx 24rpx 0;
    background: #ffffff;
    border-radius: 24rpx;
    font-size: 28rpx;
    color: #333;
    text-align: center;
  }
  .list-item {
    background: #fff;
    padding: 20rpx 24rpx;
    margin-bottom: 24rpx;
    border-radius: 16rpx;
    position: relative;
    .cell {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16rpx 0;
      .label,
      .value {
        color: #333;
        font-size: 28rpx;
        font-weight: 400;
        &.total {
          color: #ff630a;
          font-weight: 600;
        }
      }
    }
    .cell-line {
      height: 1rpx;
      background: #f1f3f5;
    }
    .detail-btn {
      padding: 12rpx 24rpx;
      background: #4378ff;
      border-radius: 33rpx;
      font-weight: 400;
      font-size: 26rpx;
      color: #ffffff;
      text-align: center;
      margin-top: 20rpx;
      & + .detail-btn {
        margin-left: 24rpx;
      }
      &.danger {
        background-color: #f53f3f !important;
      }
      &.cancel {
        background-color: #f29100 !important;
      }
    }
    .detail-btn2 {
      width: 80rpx;
      padding: 5rpx 5rpx;
      background: #f53f3f;
      border-radius: 33rpx;
      font-weight: 400;
      font-size: 26rpx;
      color: #ffffff;
      text-align: center;
      & + .detail-btn {
        margin-left: 24rpx;
      }
      &.danger {
        background-color: #f53f3f !important;
      }
      &.cancel {
        background-color: #f29100 !important;
      }
    }
    .invalid-tag {
      position: absolute;
      top: 0;
      right: 0;
    }
  }
}
.receive-popup {
  border-radius: 12rpx;
  background: #fff;
  .receive-popup-title {
    font-size: 30rpx;
    text-align: center;
    color: #303133;
  }
  .receive-popup-info {
    width: 600rpx;
    font-size: 28rpx;
    box-sizing: border-box;
  }
  .receive-handle {
    height: 120rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    .button {
      width: 40%;
      height: 60rpx;
      line-height: 60rpx;
      border-radius: 30rpx;
      text-align: center;
      font-size: 26rpx;
      font-weight: 400;
    }
    .confirm-button {
      background: #3278ff;
      color: #fff;
    }
    .reset-button {
      color: #3278ff;
      background: #d2deff;
      margin-right: 10rpx;
    }
  }
}
.offline-refund-popup {
  border-radius: 12rpx;
  background: #fff;
  .offline-refund-popup-title {
    font-size: 30rpx;
    text-align: center;
    color: #303133;
  }
  .offline-refund-popup-tips {
    display: flex;
    flex-direction: row;
    width: 600rpx;
    font-size: 24rpx;
    box-sizing: border-box;
    margin: 0 40rpx;
    .danger {
      display: contents;
      color: #f53f3f;
    }
  }
  .offline-refund-popup-info {
    width: 600rpx;
    font-size: 28rpx;
    box-sizing: border-box;
  }
  .offline-refund-handle {
    height: 120rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    .button {
      width: 40%;
      height: 60rpx;
      line-height: 60rpx;
      border-radius: 30rpx;
      text-align: center;
      font-size: 26rpx;
      font-weight: 400;
    }
    .confirm-button {
      background: #3278ff;
      color: #fff;
    }
    .reset-button {
      color: #3278ff;
      background: #d2deff;
      margin-right: 10rpx;
    }
  }
}

.tips-box {
  margin: 0 24rpx 20rpx;
  background: #fff;
  border-radius: 16rpx;
  .tips-content {
    padding: 0 24rpx 24rpx;
    font-size: 28rpx;
    color: #333;
    line-height: 1.6;
  }
  .tips-toggle {
    padding: 20rpx;
    text-align: center;
    color: #4378ff;
    font-size: 28rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
}
.subsidy-activity-sheet {
  background: #fff;
  border-radius: 32rpx 32rpx 0 0;
  .subsidy-activity-sheet-title {
    height: 88rpx;
    line-height: 88rpx;
    font-size: 30rpx;
    text-align: center;
    color: #333;
    font-weight: 500;
  }
  .subsidy-activity-sheet-list {
    padding: 24rpx 24rpx 0;
    .subsidy-activity-sheet-item {
      font-size: 28rpx;
      color: #333;
      padding: 24rpx;
      background: #f5f7fa;
      border-radius: 16rpx;
      &.active {
        background: #4378ff;
        color: #fff;
      }
    }
    .subsidy-activity-sheet-item + .subsidy-activity-sheet-item {
      margin-top: 24rpx;
    }
  }
}
.group-audit-fail {
  background-color: red;
  color: #fff;
  font-size: 22rpx;
  padding: 6rpx 12rpx;
  border-radius: 45rpx;
  margin-left: 12rpx;
}
</style>
