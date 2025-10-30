<template>
  <view class="state-subsidy-index safe-padding-bottom" :style="activityBgRgba">
    <view>
      <view class="op-flex-1">
        <guideline-button :manual-catalog-id="activityInfo.manualCatalogId" />
        <ZhengfubutieBgBox :activityImage="activityInfo.activityImage">
          <view class="state-subsidy-description op-flex-xy-center" @click="descVisible2 = true" v-if="descContent2">
            <sl-icon class="op-m-r-10" name="xuqiuxinxi" color="#F26868" size="32rpx"></sl-icon>
            活动细则
            <sl-icon class="op-m-l-10" name="xiangyoujiantou1" color="#F26868" size="24rpx"></sl-icon>
          </view>
          <view class="cell-group op-p-lg">
            <view class="title-line op-flex op-flex-items-end op-flex-between">
              <view class="op-flex-xy-center">
                <view class="icon op-m-r-10">
                  <sl-icon name="kehuxinxi" :color="activityColor" size="36rpx"></sl-icon>
                </view>
                <view class="title">
                  <view class="bg" :style="customerNameBg"></view>
                  <view class="op-relative">客户信息</view>
                </view>
              </view>
              <view class="more" @click="handleToList">
                <text class="more-text" :style="{ color: activityColor }">查看记录</text>
                <view class="op-m-l-sm">
                  <u-icon name="arrow-right" :color="activityColor" size="24rpx"></u-icon>
                </view>
              </view>
            </view>
            <view class="customer-box op-flex-y-center op-flex-between" :style="customerSelectBg">
              <view class="info op-nowrap">{{ customerInfo.customerName || '请选择客户' }} {{ customerInfo.customerTel || '' }}</view>
              <view class="op-color-main" :style="{ color: activityColor }" @click="chooseCustomer()" v-if="actionType !== 'EDIT'">
                选择客户
              </view>
            </view>
            <view class="cell-group op-flex op-p-lg op-m-t-lg" v-if="activityId === '113'">
              <view class="cell-group__sub-title op-required op-m-r-sm" style="width: 280rpx">客户身份证</view>
              <view class="op-flex-xy-center op-flex-between op-width-100">
                <input
                  v-model="customerIdCard"
                  style="width: 100%; color: #333333; border-bottom: solid 1px #999999; font-size: 30rpx"
                  type="text"
                  maxlength="18"
                />
              </view>
            </view>
            <!-- 添加客户地址校验，企业补贴不参与 -->
            <view v-if="!verifyCustomerAddress && activityType !== 'activity_enterprise'">
              <view class="op-m-t-lg op-p-lg" style="border-radius: 12rpx; font-size: 24rpx; color: #f43b3b" :style="customerSelectBg">
                请编辑服务号填写产品安装详细地址，格式为：XXX省XXX市XXX区/县XXX街道/乡镇
                XXX（地址：需具体到门牌号/楼栋号/单元及楼层），请务必规范填写，否则影响补贴。示例：广东省广州市白云区白云路x号xx花园x栋x号
              </view>
              <view :style="customerSelectBg" style="border-radius: 12rpx" class="op-m-t-lg">
                <sl-collapse :hiddenHead="true" iconColor="transparent" showLine :showRight="false" :customStyle="{}">
                  <template #content>
                    <sl-cell
                      title="所在地区"
                      titleSize="30rpx"
                      titleWidth="140rpx"
                      padding="24rpx 36rpx"
                      borderIndent="0 24rpx 0 36rpx"
                      arrowRight
                      @onClick="toSelectCity()"
                      @contentClick="toSelectCity()"
                    >
                      <view class="op-flex-y-center op-flex-end">
                        <sl-select-city
                          ref="opSelectCity"
                          :isShowClose="true"
                          :initRegionId="initRegionId"
                          @confirmCityData="confirmCityData"
                        ></sl-select-city>
                      </view>
                    </sl-cell>
                    <sl-cell
                      title="详细地址"
                      titleSize="30rpx"
                      contentSize="30rpx"
                      titleWidth="140rpx"
                      padding="24rpx 36rpx"
                      borderIndent="0 24rpx 0 36rpx"
                      :border="true"
                    >
                      <view class="op-flex-y-center op-flex-end">
                        <view class="op-flex-1">
                          <FormInput v-model="customerParams.address" place="address" />
                        </view>
                        <view style="height: 30rpx">
                          <u-line direction="col" margin="0 16rpx 0 11rpx"></u-line>
                        </view>
                        <view @click="selectAddress"><sl-icon color="#333" name="dingwei" size="20"></sl-icon></view>
                      </view>
                    </sl-cell>
                  </template>
                </sl-collapse>
              </view>
            </view>
            <view class="package-list" style="margin-top: 20rpx" v-if="activityId === '303'">
              <view>套餐类型</view>
              <u-radio-group v-model="packageDiscountCode">
                <view style="display: flex; align-items: center; flex-wrap: wrap">
                  <view v-for="(item, index) in packageDiscountList" :key="index" style="margin: 20rpx 30rpx 0 0">
                    <u-radio :name="item.packageCode" :label="item.packageName"></u-radio>
                  </view>
                </view>
              </u-radio-group>
            </view>
            <!--
              100：广州国补活动
              101：武汉国补活动
              102：无锡国补活动
              105：2025湖北家电国补活动
              106：2025湖北家装国补活动
              107：2025广州国补活动
              108：第3轮国补家装焕新专享活动
              109：2025年第5轮家装国补活动
              111：第二轮家电国补：即广东电器国补
            -->
            <!-- 家装 -->
            <view v-if="activityCategoryType === 'jiazhuang'">
              <!-- 需要带上规格尺寸的国补活动 -->
              <!-- '101', '106', '107', '108', '109' -->
              <view class="state-subsidy-form-2" v-if="activitySpecFormat">
                <view v-for="(item, formIndex) in formList" :key="item.id">
                  <view class="form-2__category-name op-p-y-20">{{ item.category }}</view>
                  <view class="op-flex-xy-center op-flex-between op-m-t-10">
                    <view class="op-flex-xy-center" @click="handleTips">
                      规格尺寸
                      <sl-icon class="op-m-l-10" name="yiwen" :color="activityColor" size="28rpx"></sl-icon>
                    </view>
                    <view class="op-flex-xy-center">
                      <view v-for="(specItem, specIndex) in item.specFormatList" :key="specIndex">
                        <view class="op-flex-xy-center op-flex-between">
                          <view class="m-r-8 m-l-16">{{ specItem.name }}</view>
                          <input
                            style="width: 84rpx"
                            class="form-2__input-class"
                            placeholder-class="form-2__placeholder"
                            type="digit"
                            v-model.number="item[specItem.key]"
                            placeholder="请输入"
                            maxlength="5"
                            @input="handleInputInteger($event, formIndex, specItem.key, 'formList')"
                          />
                        </view>
                      </view>
                      <view class="m-l-8">{{ item.specUnit }}</view>
                    </view>
                  </view>
                  <view class="op-flex-xy-center op-flex-between op-m-t-10">
                    <view class="op-flex-1">
                      数量
                      <span
                        class="form-2__input-tips op-m-l-10"
                        :class="{ error: item.singleMaxNum > 0 && item.num > item.singleMaxNum }"
                        v-if="item.singleMaxNum > 0"
                      >
                        限制最大输入{{ item.singleMaxNum }}
                      </span>
                    </view>
                    <view class="op-flex-xy-center op-flex-between">
                      <input
                        style="width: 140rpx"
                        class="form-2__input-class"
                        placeholder-class="form-2__placeholder"
                        type="number"
                        v-model.number="item.num"
                        placeholder="请输入数量"
                        maxlength="3"
                        @input="handleInputInteger($event, formIndex, 'num', 'formList')"
                      />
                      <view class="m-l-8">{{ item.unit }}</view>
                    </view>
                  </view>
                  <view class="op-flex-xy-center op-flex-between op-m-t-10">
                    <view>合同金额(单价)</view>
                    <view class="op-flex-xy-center op-flex-between">
                      <view class="m-r-8">￥</view>
                      <input
                        style="width: 196rpx"
                        class="form-2__input-class"
                        placeholder-class="form-2__placeholder"
                        type="digit"
                        v-model.number="item.price"
                        placeholder="请输入合同金额"
                        maxlength="6"
                        @input="handleInput($event, formIndex)"
                      />
                    </view>
                  </view>
                  <view class="form-2__line"></view>
                </view>
              </view>
              <!-- 其他不需要规则的国补活动 -->
              <view class="state-subsidy-form" v-else>
                <view class="th op-flex-y-center">
                  <view class="category-name">类目</view>
                  <view class="buy-number">数量</view>
                  <view class="unit"></view>
                  <view class="amount-unit"></view>
                  <view class="price">合同金额(单价)</view>
                </view>
                <view class="tbody">
                  <view class="tr op-flex-y-center" v-for="(item, formIndex) in formList" :key="item.id">
                    <view class="category-name">
                      {{ item.category }}
                      <view
                        class="input-tips"
                        :class="{ error: item.singleMaxNum > 0 && item.num > item.singleMaxNum }"
                        v-if="item.singleMaxNum > 0"
                      >
                        限制最大输入{{ item.singleMaxNum }}
                      </view>
                    </view>
                    <view class="buy-number">
                      <input
                        class="input-class"
                        placeholder-class="placeholder-input"
                        :class="{ error: !item.num && item.price }"
                        type="number"
                        v-model.number="item.num"
                        placeholder="请输入"
                        maxlength="3"
                        @input="handleInputInteger($event, formIndex, 'num', 'formList')"
                      />
                    </view>
                    <view class="unit">{{ item.unit }}</view>
                    <view class="amount-unit">￥</view>
                    <view class="price">
                      <input
                        class="input-class"
                        placeholder-class="placeholder-input"
                        :class="{ error: !item.price && item.num }"
                        type="digit"
                        v-model.number="item.price"
                        placeholder="请输入"
                        maxlength="6"
                        @input="handleInput($event, formIndex)"
                      />
                    </view>
                  </view>
                </view>
              </view>
              <view class="op-m-t-lg op-flex op-flex-between" v-if="!['302'].includes(activityId)">
                <view class="more" @click="categoryVisible = true">
                  <u-icon name="plus-circle" :color="activityColor" size="28rpx"></u-icon>
                  <text class="more-text op-m-l-sm" :style="{ color: activityColor }">添加其他类目</text>
                </view>
                <view class="more" @click="showDesc(false)">
                  <u-icon name="file-text" :color="activityColor" size="32rpx"></u-icon>
                  <text class="more-text desc op-m-l-sm" :style="{ color: activityColor }">补贴规则说明</text>
                </view>
              </view>
            </view>
            <!-- 家电 -->
            <view v-else class="jiadian-form">
              <!-- <view
                class="op-m-t-lg jiadian-btn op-flex op-flex-center"
                @click="jumpToAddJiadian"
                :style="{ backgroundColor: activityColor }"
              >
                <sl-icon
                  name="taocan-gouwuche"
                  color="#fff"
                  size="24rpx"
                  label="点击添加商品"
                  labelSize="24rpx"
                  labelColor="#fff"
                ></sl-icon>
              </view> -->

              <view class="category-list op-flex op-flex-xy-center op-flex-start op-flex-wrap">
                <view
                  v-for="(item, index) in tabsCategoryList"
                  :class="['item', item.category === activeJiandianTab.category ? 'active' : '']"
                  :key="index"
                  :style="item.category === activeJiandianTab.category ? tabBg : ''"
                  @click="tabChange(item)"
                >
                  {{ item.category }}
                </view>
              </view>

              <view v-if="selectJiadianList.length">
                <view class="case-item op-m-t-lg" v-for="(item, jiadianIndex) in selectJiadianList" :key="item.id">
                  <view class="op-flex op-flex-between op-m-b-10">
                    <view class="case-title">商品名称：{{ item.productName || '' }}</view>
                    <view class="case-text">{{ item.energyEfficiencyLevel || '' }}</view>
                  </view>
                  <view class="case-text op-m-b-10">规格型号：{{ item.productModel || '' }}</view>

                  <view class="case-text op-m-b-10">上限价：￥{{ item.productMaxPrice || '' }}</view>
                  <view class="op-m-y-lg"><u-line color="#eeeeee"></u-line></view>
                  <view class="op-flex op-flex-between op-flex-y-center case-input">
                    <view class="op-flex op-flex-y-center">
                      <view class="op-m-r-20">单价</view>
                      <view class="op-flex op-flex-y-center">
                        <view class="op-m-r-10" style="color: #333333">￥</view>
                        <input
                          style="width: 140rpx; color: #ff853f"
                          class="input-class--jiadian"
                          type="digit"
                          v-model.number="item.price"
                          maxlength="6"
                          @input="handleInput($event, jiadianIndex, 'selectJiadianList')"
                        />
                      </view>
                    </view>

                    <view class="op-flex op-flex-y-center">
                      <view class="op-m-r-20">数量</view>
                      <view class="op-flex op-flex-y-center">
                        <view class="op-m-r-10 num-btn" @click="subtractNum(item)" v-if="item.productMaxNum !== 1">-</view>
                        <input
                          style="width: 74rpx"
                          :disabled="item.productMaxNum === 1"
                          class="input-class--jiadian"
                          :class="{ 'num-btn--disabled': item.productMaxNum === 1 }"
                          type="number"
                          v-model="item.num"
                          maxlength="3"
                          @input="handleInputInteger($event, jiadianIndex, 'num', 'selectJiadianList')"
                        />
                        <view class="op-m-l-10 num-btn" @click="addNum(item)" v-if="item.productMaxNum !== 1">+</view>
                      </view>
                    </view>
                  </view>
                  <view class="op-m-y-lg" style="width: calc(100vw - 48rpx); margin-left: -24px"><u-line color="#eeeeee"></u-line></view>
                  <view class="case-delete" @click="jiadianDelete(jiadianIndex)">
                    <u-icon name="trash" color="#999" size="24"></u-icon>
                  </view>
                </view>
              </view>
              <view v-else style="padding: 96rpx 0">
                <sl-image-custom :src="handlePath(noDataUrl, 400)" height="200rpx" mode="heightFix" bgColor="transparent"></sl-image-custom>
              </view>
            </view>
          </view>
          <!-- 企业补贴需要补充附件-->
          <!-- <view class="cell-group op-p-lg op-m-t-lg" v-if="activityId === '302'">
            <view>
              <view class="cell-group__sub-title op-required">企业补贴资料上传</view>
              <view class="cell-group__tips op-p-t-base">温馨提示：可上传工作证/社保证明/公积金证明，佐证为企事业单位人员</view>
              <view class="op-flex-xy-center op-flex-between op-m-t-lg">
                <view class="op-flex-1">
                  <sl-upload v-model="subsidyProofAttachmentList" :maxCount="2"></sl-upload>
                </view>
              </view>
            </view>
          </view> -->
          <!-- 无锡补贴需要补充附件 家装-->
          <view class="cell-group op-p-lg op-m-t-lg" v-if="activityId === '102' && activityCategoryType === 'jiazhuang'">
            <view class="cell-group__title op-m-b-lg">上传资料</view>
            <view>
              <view class="cell-group__sub-title op-required">房产信息</view>
              <view class="cell-group__tips op-p-t-base">
                温馨提示：房产证或购房合同照片，若自建房/宅基地等没有房产证和购房合同的，可提供居委会盖章证明照片（房产证和购房合同照片中，只要有住房信息那一页即可
              </view>
              <view class="op-flex-xy-center op-flex-between op-m-t-lg">
                <view class="op-flex-1">
                  <sl-upload v-model="houseAttachmentList" :maxCount="2"></sl-upload>
                </view>
              </view>
            </view>
            <view class="op-p-t-base op-p-b-lg">
              <view class="cell-group__line"></view>
            </view>
            <view>
              <view class="cell-group__sub-title op-required">付款人身份证正面</view>
              <view class="op-flex-xy-center op-flex-between op-m-t-lg">
                <view class="op-flex-1">
                  <sl-upload v-model="idCardFrontImage" :maxCount="1"></sl-upload>
                </view>
              </view>
            </view>
            <view class="op-p-t-base op-p-b-lg">
              <view class="cell-group__line"></view>
            </view>
            <view>
              <view class="cell-group__sub-title op-required">付款人身份证反面</view>
              <view class="op-flex-xy-center op-flex-between op-m-t-lg">
                <view class="op-flex-1">
                  <sl-upload v-model="idCardBackImage" :maxCount="1"></sl-upload>
                </view>
              </view>
            </view>
          </view>
        </ZhengfubutieBgBox>
      </view>

      <!-- 底部操作区占位 -->
      <view class="safe-padding-bottom" style="width: 100%; height: 136rpx"></view>

      <!-- 底部操作区 -->
      <view class="state-subsidy-footer safe-padding-bottom op-bg-fff">
        <view
          v-if="actionType && actionType === 'EDIT'"
          style="color: red; font-size: 24rpx; padding: 12rpx 24rpx 0; box-sizing: border-box"
        >
          当前合计需要等于原合同金额。
        </view>
        <view class="op-flex-y-center op-flex-between" :class="[actionType && actionType === 'EDIT' ? 'op-edit-p' : 'op-p-lg']">
          <view class="op-flex-column" v-if="actionType && actionType === 'EDIT'">
            <view class="money-box">
              <text class="desc op-font-base op-color-333">当前合计</text>
              <text class="unit op-font-sm red">￥</text>
              <text class="num red">{{ getAmountThousands(total) }}</text>
            </view>
            <view class="money-box">
              <text class="desc op-font-base op-color-333">原合同金额</text>
              <text class="unit op-font-sm red">￥</text>
              <text class="num red op-font-base">{{ getAmountThousands(subsidyOrderInfo && subsidyOrderInfo.totalAmount) }}</text>
            </view>
          </view>
          <view class="money-box" v-else>
            <text class="desc op-font-base op-color-333">合计</text>
            <text class="unit op-font-sm red">￥</text>
            <text class="num red">{{ getAmountThousands(total) }}</text>
          </view>
          <view class="submit-btn" :style="{ backgroundColor: activityColor }" @click="onEdit" v-if="actionType && actionType === 'EDIT'">
            确认修改
          </view>
          <view class="submit-btn" :style="{ backgroundColor: activityColor }" @click="showDesc(true)" v-else>确认提交</view>
        </view>
      </view>
    </view>

    <!-- 选择其他类目popup -->
    <u-popup :show="categoryVisible" mode="bottom" :round="10" @close="categoryVisible = false" :closeOnClickOverlay="false">
      <view class="category-popup op-flex-xy-center op-flex-between">
        <view class="op-flex-1"><sl-search bgColor="#f5f5f5" v-model="searchKeyword" :showAction="false"></sl-search></view>
        <text class="category-popup__close" @click="categoryVisible = false">确认</text>
      </view>
      <scroll-view scroll-y class="category-box op-p-lg">
        <view class="category-box__list">
          <view class="category-box__item op-flex-y-center" v-for="item in showCategoryList" :key="item.id" @click="categoryChange(item)">
            <view class="checked-icon op-flex-xy-center op-m-r-sm" :class="[item.checked ? 'checked' : '']">
              <u-icon v-if="item.checked" name="checkmark-circle-fill" color="#4378ff" size="36rpx"></u-icon>
            </view>
            <text class="category-box__item-name op-nowrap">{{ item.category }}</text>
          </view>
        </view>
      </scroll-view>
    </u-popup>

    <!-- 活动规范通知弹窗 -->
    <u-popup :show="descVisible" mode="center" bgColor="transparent" @close="closeDesc">
      <view class="desc-bg">
        <view class="desc-box" :style="descBoxBg">
          <view class="title">{{ descTitle }}</view>
          <scroll-view class="desc-content" scroll-y @scrolltolower="isReachBottom = true">
            <!--eslint-disable vue/no-v-text-v-html-on-component-->
            <view class="content" v-html="descContent"></view>
          </scroll-view>
          <template v-if="isSubmit">
            <view class="finish-read op-flex-xy-center" @click="isFinishRead = !isFinishRead">
              <view class="checked-icon op-flex-xy-center op-m-r-sm" :class="[isFinishRead ? 'checked' : '']">
                <u-icon v-if="isFinishRead" name="checkmark-circle-fill" :color="activityColor" size="36rpx"></u-icon>
              </view>
              <text class="op-color-main" :style="{ color: activityColor }">我已阅读该活动规范通知</text>
            </view>
            <view
              class="submit-btn"
              :style="{ backgroundColor: activityColor }"
              :class="{ disabled: descDisabled }"
              @click="handleSubmit()"
            >
              确认{{ readCd > 0 ? `(${readCd})` : '' }}
            </view>
          </template>
          <template v-else>
            <view class="submit-btn" :style="{ backgroundColor: activityColor }" @click="descVisible = false">确认</view>
          </template>
        </view>
      </view>
    </u-popup>

    <!-- 活动领券细则弹窗 -->
    <u-popup :show="descVisible2" mode="center" bgColor="transparent" @close="closeDesc2">
      <view class="desc-bg">
        <view class="desc-box" :style="descBoxBg">
          <view class="title">{{ descTitle2 }}</view>
          <scroll-view class="desc-content" scroll-y @scrolltolower="isReachBottom = true">
            <!--eslint-disable vue/no-v-text-v-html-on-component-->
            <view class="content" v-html="descContent2"></view>
          </scroll-view>
          <template>
            <view class="submit-btn" :style="{ backgroundColor: activityColor }" @click="descVisible2 = false">确认</view>
          </template>
        </view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import { chooseLocation, coordinateToAddress } from '@/utils/uniapi'
import { handlePath, getAmountThousands, objectToStyle } from '@/utils/tools'
import { hexToRgb } from '@/pages-business/static/stateSubsidy'
import isEqual from 'lodash/isEqual'

import { Alert } from '@/utils/dialog'
import Storage from '@/utils/storage.js'
import env from '@/utils/env'
import { Modal } from '@/utils/dialog'

import ZhengfubutieBgBox from './components/bg-box.vue'
import FormInput from './components/FormInput.vue'
import GuidelineButton from './components/guideline-button.vue'

export default {
  components: {
    ZhengfubutieBgBox,
    FormInput,
    GuidelineButton
  },
  data() {
    return {
      activityCategoryType: 'jiazhuang',
      // 选中家电产品
      selectJiadianList: [],
      // 套餐码
      packageDiscountCode: '',
      // 套餐列表
      packageDiscountList: [],
      imageList: [],
      customerInfo: {
        customerId: '',
        customerName: '',
        customerTel: ''
      },
      // 补贴类目列表
      categoryList: [],
      // 已选类目列表
      formList: [],
      // 身份证-正面
      idCardFrontImage: [],
      // 身份证-反面
      idCardBackImage: [],
      // 企业补贴附件
      subsidyProofAttachmentList: [],
      // 房产证或购房合同附件
      houseAttachmentList: [],
      // 选择其他类目弹窗控制
      categoryVisible: false,
      // 搜索类目关键字
      searchKeyword: '',
      // 活动规范通知弹窗控制
      descVisible: false,
      // 活动规范通知标题
      descTitle: '',
      // 活动规范通知内容
      descContent: '',
      // 活动领券细则弹窗控制
      descVisible2: false,
      // 活动领券细则标题
      descTitle2: '',
      // 活动领券细则内容
      descContent2: '',
      isSubmit: false,
      isFinishRead: false,
      readTimer: null,
      // 打开对话框5秒
      readCd: 5,
      // 且滑动到底部，才可以提交
      isReachBottom: false,
      // 活动ID
      activityId: '',
      // 补贴活动详情
      activityInfo: {},
      // 当前活动配置的规格，第一条存在则都存在
      activitySpecFormat: false,
      // 活动主题颜色
      activityColor: '#4378FF',
      tabsCategoryList: [],
      activeJiandianTab: {},
      noDataUrl: `${env.ossUrl}/MTDS/sale-tool-frontend/images/scenarioization/noProduct.png`,
      guidelineList: [],
      // 初始化区域ID
      initRegionId: '',
      // 客户地址
      customerParams: {
        customerId: '', // 客户ID
        region: '', // 行政区划
        address: '' // 详细地址
      },
      // 客户地址校验
      verifyCustomerAddress: true,
      subsidyOrderId: null, // 补贴订单id
      actionType: null, // 操作默认，默认null是新增，EDIT是编辑
      subsidyOrderInfo: null, // 补贴订单详情
      customerIdCard: null // 客户身份证信息 113 第六轮国补活动
    }
  },
  computed: {
    showCategoryList() {
      return !this.searchKeyword ? this.categoryList : this.categoryList.filter((x) => x.category.includes(this.searchKeyword))
    },
    total() {
      const list = this.activityCategoryType === 'jiazhuang' ? this.formList : this.selectJiadianList
      return list.reduce((prev, cur) => {
        if (cur.price && cur.num) {
          prev += +cur.price * cur.num
        }
        return +prev.toFixed(2)
      }, 0)
    },
    visible() {
      return this.categoryVisible || this.descVisible || this.descVisible2
    },
    descDisabled() {
      return this.readCd > 0 || !this.isReachBottom || !this.isFinishRead
    },
    // 活动背景颜色
    activityBgRgba() {
      const { r, g, b } = hexToRgb(this.activityColor)
      return objectToStyle({
        backgroundColor: `rgba(${r},${g},${b}, 0.1)`
      })
    },
    // 客户名称底色
    customerNameBg() {
      const { r, g, b } = hexToRgb(this.activityColor)
      return objectToStyle({
        backgroundImage: `linear-gradient(270deg, #ffffff 0%, rgba(${r},${g},${b}, 0.15) 100%)`
      })
    },
    // 客户名称底色
    customerSelectBg() {
      const { r, g, b } = hexToRgb(this.activityColor)
      return objectToStyle({
        background: `rgba(${r},${g},${b}, 0.1)`,
        border: `1rpx solid rgba(${r},${g},${b}, 0.3)`
      })
    },
    // tab底色
    tabBg() {
      const { r, g, b } = hexToRgb(this.activityColor)
      return objectToStyle({
        backgroundColor: ` rgba(${r},${g},${b}, 0.1)`,
        color: this.activityColor
      })
    },
    // 规范popup背景色
    descBoxBg() {
      const { r, g, b } = hexToRgb(this.activityColor)
      return objectToStyle({
        backgroundImage: `linear-gradient(180deg, rgba(${r},${g},${b}, 0.2) 0%, #ffffff 15%, #ffffff 100%);`
      })
    }
  },
  watch: {
    // 禁用页面滚动
    visible: {
      deep: true,
      handler(value) {
        wx.setPageStyle({
          style: {
            overflow: value ? 'hidden' : 'unset'
          }
        })
      }
    }
  },
  mounted() {
    // 监听选择客户
    uni.$on('choose-customer', async (rs) => {
      const customerInfo = rs?.selectDataList?.[0] || null
      if (customerInfo) {
        this.verifyCustomerAddress = true
        this.customerParams = {
          region: '',
          address: '',
          customerId: ''
        }
        const { customerId, customerName, customerTel, customerRegion, customerAddress } = customerInfo
        // 国补校验客户地址，企业补贴不参与
        if (this.activityType !== 'activity_enterprise') {
          this.customerParams = {
            region: customerRegion,
            address: customerAddress,
            customerId: customerId
          }
          // 详细地址的正则校验：各个地区的门牌号正则校验规则不一样，太广泛，这里只匹配数字+街道/镇/乡/村/组/园/路/街/巷/道/室/层/座/弄/栋/幢/单元/号
          if (customerRegion && customerAddress) {
            const reg = /\d+(?:街道|镇|乡|村|组|园|路|街|巷|道|室|层|座|弄|栋|幢|单元|号)/
            if (!reg.test(customerAddress)) {
              this.$Toast(
                '请编辑服务号填写产品安装详细地址，格式为：XXX省XXX市XXX区/县XXX街道/乡镇 XXX（地址：需具体到门牌号/楼栋号/单元及楼层），请务必规范填写，否则影响补贴。示例：广东省广州市白云区白云路x号xx花园x栋x号'
              )
              this.verifyCustomerAddress = false
              this.initRegionId = customerRegion
              this.$nextTick(() => {
                this.$refs.opSelectCity.toSelectCity(this.initRegionId)
              })
            }
          } else {
            this.verifyCustomerAddress = false
          }
        }
        // if (this.activityCategoryType === 'jiadian') {
        const { status, message } = await this.$http(
          'stateSubsidy/checkRelationCustomer',
          {
            customerId,
            activityId: this.activityId
          },
          { hasToast: false }
        )
        if (!status) {
          setTimeout(() => {
            Modal({
              title: '提示',
              content: message,
              showCancel: false
            })
          }, 1000)
          return
        }
        // }
        this.customerInfo = {
          customerId,
          customerName,
          customerTel
        }
      }
    })
  },
  beforeDestroy() {
    // 注销监听
    uni.$off('choose-customer')
  },
  methods: {
    handlePath,
    getAmountThousands,
    //身份证格式校验
    validatorIDCard(val) {
      return /^[0-9]{17}[0-9X]$/i.test(val)
    },
    // 查看登记记录
    handleToList() {
      this.$jumpTo({
        name: 'gb-list',
        params: { activityId: this.activityId, homeActivityType: this.activityType === 'activity_enterprise' ? 'qibu' : 'guobu' }
      })
    },
    handleInputInteger(e, index, keyName = 'num', objKeyName = 'formList') {
      const val = e?.detail?.value
      this.$nextTick(() => {
        const _val = Math.floor(val) || 0
        // 限制只能输入正整数
        this[objKeyName][index][keyName] = _val

        if (objKeyName === 'num') {
          // 类目、产品数量
          const _num = this[objKeyName][index]?.[keyName] || 0
          // 类目名称
          const _category = this[objKeyName][index]?.category || '该类目'
          // 家电类国补产品上限控制
          const _productMaxNum = this[objKeyName][index]?.productMaxNum || 0
          // 家装类国补数量上限控制
          const _singleMaxNum = this[objKeyName][index]?.singleMaxNum || 0

          // 家电数量不能超过数量上限
          if (this.activityCategoryType === 'jiadian' && _productMaxNum > 0 && _num > _productMaxNum) {
            this.$Toast(`该产品数量不可超过$${_productMaxNum}，请修改后再提交`)
          } else if (this.activityCategoryType === 'jiazhuang' && +_singleMaxNum > 0 && _num > _singleMaxNum) {
            // 家装类 formList.categoryList.singleMaxNum 字段判断, 大于0表示有限制
            this.$Toast(`${_category}数量限制最大输入${_singleMaxNum}，请修改后再提交`)
          }
        }
      })
    },
    handleInput(e, index, objKeyName = 'formList') {
      const val = e?.detail?.value
      this.$nextTick(() => {
        // 限制只能输入一个.和2位小数
        let text = val.match(/^[\d|0]*(\.?\d{0,2})/g)[0] || ''
        // 当只输入.的时候前面补0
        if (text === '.') {
          text = '0.'
        }
        // 不能是01，02等0开头的值
        if (text.length === 2 && text.indexOf('.') < 0 && text[0] === '0') {
          text = text[1]
        }
        // 价格不能低于0.1
        if (text.includes('0.0')) {
          text = '0.1'
        }
        // 家电不能超过价格上限
        if (this.activityCategoryType === 'jiadian' && +text > this[objKeyName][index].productMaxPrice) {
          this.$Toast(`该产品价格不可超过${this[objKeyName][index].productMaxPrice}元，请修改后再提交`)
        }
        this[objKeyName][index].price = +text
      })
    },
    // 获取国补活动详细信息
    async getSubsidyActivityInfo() {
      if (!this.activityId) {
        return
      }
      const { status, message, data } = await this.$http(
        'stateSubsidy/getSubsidyActivityInfo',
        { id: this.activityId },
        {
          loading: '正在加载活动详情',
          hasToast: false
        }
      )
      if (!status) {
        this.$Toast(message || '获取失败')
        return
      }
      this.activityInfo = data
      this.activityType = data?.activityType
      const categoryList = data?.categoryList || []
      this.activitySpecFormat = !!categoryList[0]?.specFormat
      // 主题颜色
      this.activityColor = data?.activityColor || '#4378FF'
      // 活动规范通知
      this.getDescContent(data?.specificationArticleId)
      // 活动领券细则
      this.actionType !== 'EDIT' && this.getDescContent2(data?.descriptionArticleId)

      // 家电类型
      this.tabsCategoryList = data?.categoryList || []
    },
    // 获取国补活动详细信息
    async getSubsidyActivityPackageDiscountList() {
      if (!this.activityId) {
        return
      }
      const { status, message, data } = await this.$http(
        'stateSubsidy/getSubsidyActivityPackageDiscountList',
        { activityId: this.activityId },
        {
          loading: '正在加载套餐详情',
          hasToast: false
        }
      )
      if (!status) {
        this.$Toast(message || '获取失败')
        return
      }
      this.packageDiscountList = data
      if (data.length) {
        this.packageDiscountCode = data[0].packageCode
      }
    },
    // 获取类目字典
    async getSubsidyCategoryList() {
      if (!this.activityId) {
        return
      }
      const { status, message, data } = await this.$http(
        'stateSubsidy/getSubsidyCategoryList',
        { activityId: this.activityId },
        {
          loading: '正在加载补贴类目',
          hasToast: false
        }
      )
      if (!status) {
        this.$Toast(message || '类目字典获取失败')
        return
      }

      const { formList, categoryList } = data.reduce(
        (prev, next) => {
          const specFormatList = this.getSpecFormat(next.specFormat, 'list')
          const specFormatKeys = this.getSpecFormat(next.specFormat, 'keys')
          const _next = {
            ...next,
            checked: false,
            num: null,
            price: null,
            specFormatList,
            specFormatKeys,
            length: null,
            width: null,
            height: null
          }

          if (next.isView) {
            _next.checked = true
            prev.formList.push(_next)
          } else {
            prev.categoryList.push(_next)
          }
          return prev
        },
        {
          formList: [],
          categoryList: []
        }
      )
      this.categoryList = categoryList
      this.formList = formList
    },
    // 针对规格展示的处理
    // format: 长*宽*高
    getSpecFormat(format, type = 'list') {
      if (!format) {
        return []
      }
      const formats = format.split('*')
      const getKey = (key) => {
        let keyName = ''
        switch (key) {
          case '长':
            keyName = 'length'
            break
          case '宽':
            keyName = 'width'
            break
          case '高':
            keyName = 'height'
            break
          default:
            ''
        }
        return keyName
      }
      return formats.reduce((prev, cur) => {
        if (getKey(cur)) {
          if (type === 'list') {
            prev.push({
              name: cur,
              key: getKey(cur)
            })
          } else if (type === 'keys') {
            prev.push(getKey(cur))
          }
        }
        return prev
      }, [])
    },
    handleTips() {
      Alert('定制大类尺寸不确定时就填写跟客户约定的大概尺寸，跟客户讲清楚产品实际交付尺寸以实际下单为准')
    },
    // 活动规范通知
    async getDescContent(id) {
      if (!id) {
        this.readCd = 0
        this.isReachBottom = true
        this.isFinishRead = true
        return
      }
      const { status, data, message } = await this.$http('business/selectArticleInfo', { id }, { hasToast: false })
      if (!status) {
        this.$Toast(message || '活动规范通知获取失败，请稍候重试')
        return
      }
      const detailContent = JSON.parse(data?.content || '{}')
      this.descTitle = data?.title || '活动规范通知'
      this.descContent = detailContent?.richtextContent || ''
    },
    // 活动领券细则
    async getDescContent2(id) {
      if (!id) {
        return
      }
      const { status, data, message } = await this.$http('business/selectArticleInfo', { id }, { hasToast: false })
      if (!status) {
        this.$Toast(message || '活动领券细则获取失败，请稍候重试')
        return
      }
      const detailContent = JSON.parse(data?.content || '{}')
      this.descTitle2 = data?.title || '活动领券细则'
      this.descContent2 = detailContent?.richtextContent || ''
      this.descContent2 && (this.descVisible2 = true)
    },
    categoryChange(item) {
      item.checked = !item.checked
      if (item.checked) {
        this.formList.push({
          ...item,
          num: null,
          price: null
        })
      } else {
        const findIndex = this.formList.findIndex((x) => x.categoryCode === item.categoryCode)
        if (findIndex > -1) {
          this.formList.splice(findIndex, 1)
        }
      }
    },
    // 选择客户
    chooseCustomer(callback = 'choose-customer') {
      this.$jumpTo({
        name: 'choose-customer',
        params: {
          showTab: '',
          hideTabs: 'potential',
          autoBack: 'yes',
          callback
        }
      })
    },
    // 保存补贴记录
    async handleSubmit() {
      if (this.descDisabled) {
        return
      }
      let _itemList = []
      // 家装
      if (this.activityCategoryType === 'jiazhuang') {
        const { valid, itemList } = this.checkFormList()
        _itemList = itemList
        if (!valid) {
          return
        }

        // 无锡活动判断附件必填
        if (this.activityId === '102') {
          const { valid: valid102 } = this.checkParams102()
          if (!valid102) {
            return
          }
        }
        // 企业补贴判断附件必填
        // if (this.activityId === '302') {
        //   const { valid: valid300 } = this.checkParams300()
        //   if (!valid300) {
        //     return
        //   }
        // }
      } else {
        // 家电
        const { valid, itemList } = this.checkJiadianForm()
        _itemList = itemList
        if (!valid) {
          return
        }
      }

      if (!this.customerInfo?.customerId) {
        this.$Toast('请选择客户')
        return
      }
      let api = 'stateSubsidy/subsidyOrderSave'
      const params = {
        customerId: this.customerInfo.customerId,
        itemList: _itemList,
        activityId: this.activityId,
        idCardFrontImage: this.idCardFrontImage,
        idCardBackImage: this.idCardBackImage,
        houseAttachmentList: this.houseAttachmentList
      }

      // 113 第6轮国补活动
      if (this.customerIdCard) {
        params.customerIdCard = this.customerIdCard
      }
      console.log('企业贴补用另外的接口', this.activityType)
      // 企业贴补用另外的接口
      if (this.activityType === 'activity_enterprise') {
        api = 'stateSubsidy/subsidyOrderEnterpriseSave'
        this.activityId === '302' && (params.subsidyProofAttachmentList = this.subsidyProofAttachmentList)
        this.activityId === '303' && (params.packageDiscountCode = this.packageDiscountCode)
      }
      const { status, data, message } = await this.$http(api, params, { loading: '正在保存数据', hasToast: false })
      if (!status) {
        this.$Toast(message || '补贴协议获取失败，请稍候重试')
        return
      }
      this.descVisible = false
      this.$jumpTo({ name: 'gb-share', params: { subsidyOrderId: data, activityId: this.activityId } })
    },
    // #region 弹窗阅读规则
    async showDesc(isSubmit = false) {
      if (isSubmit) {
        // 家装
        if (this.activityCategoryType === 'jiazhuang') {
          const { valid } = this.checkFormList()
          if (!valid) {
            return
          }

          // 无锡活动判断附件必填
          if (this.activityId === '102') {
            const { valid: valid102 } = this.checkParams102()
            if (!valid102) {
              return
            }
          }
          // 企业补贴判断附件必填
          // if (this.activityId === '302') {
          //   const { valid: valid300 } = this.checkParams300()
          //   if (!valid300) {
          //     return
          //   }
          // }

          // 国补更新客户地址，企业补贴不参与
          if (!this.verifyCustomerAddress && this.activityType !== 'activity_enterprise') {
            const reg = /\d+(?:街道|镇|乡|村|组|园|路|街|巷|道|室|层|座|弄|栋|幢|单元|号)/
            if (!reg.test(this.customerParams.address)) {
              this.$Toast(
                '请编辑服务号填写产品安装详细地址，格式为：XXX省XXX市XXX区/县XXX街道/乡镇 XXX（地址：需具体到门牌号/楼栋号/单元及楼层），请务必规范填写，否则影响补贴。示例：广东省广州市白云区白云路x号xx花园x栋x号'
              )
              this.verifyCustomerAddress = false
              return
            }
            const { status, message } = await this.$http(
              'customer/updateCustomerAddress',
              {
                customerId: this.customerParams.customerId,
                region: this.customerParams.region,
                address: this.customerParams.address
              },
              { hasToast: false }
            )
            if (!status) {
              this.$Toast(message || '更新客户地址失败，请稍候重试')
              return
            }
            this.verifyCustomerAddress = true
          }
        } else {
          // 家电
          const { valid } = this.checkJiadianForm()
          if (!valid) {
            return
          }
        }

        if (!this.customerInfo?.customerId) {
          this.$Toast('请选择客户')
          return
        }

        // 113 第6轮家装国补活动，校验身份证
        if (!this.customerIdCard) {
          return this.$Toast('请上输入客户身份证号')
        }
        if (!this.validatorIDCard(this.customerIdCard)) {
          return this.$Toast('请上输入正确的身份证号')
        }
      }
      this.isSubmit = isSubmit
      this.descVisible = true
      this.readTimer = setInterval(() => {
        if (this.readCd > 0) {
          this.readCd--
        } else {
          this.clearTimer()
        }
      }, 1000)
    },
    // 属性全都为空，表示为true；如果属性全都有值，也表示为true；否则为false
    checkObjectAttrs(obj, properties = []) {
      // 检查是否所有属性都为空
      const allEmpty = properties.every((prop) => !obj[prop])
      // 检查是否所有属性都有值
      const allFilled = properties.every((prop) => !!obj[prop])
      // 如果所有属性都为空或所有属性都有值，则返回 true
      if (allEmpty || allFilled) {
        return true
      }
      // 否则，返回 false
      return false
    },
    // 校验类目填写
    checkFormList() {
      // 数据为空提示
      const { itemList, valid, message } = this.formList.reduce(
        (prev, next) => {
          // 有规格的活动校验
          if (this.activitySpecFormat) {
            const _specFormatKeys = next?.specFormatKeys || []
            if (!this.checkObjectAttrs(next, [..._specFormatKeys, 'num', 'price'])) {
              prev.valid = false
              prev.message = '规格尺寸、数量、合同金额必须同时输入'
            }
          } else {
            // 无规格的活动校验
            if (!this.checkObjectAttrs(next, ['num', 'price'])) {
              prev.valid = false
              prev.message = '数量、合同金额必须同时输入'
            }
            // 企业补贴只有一个类目，必须填写
            if (this.activityId === '302' && (!next.num || !next.price) && this.formList.length === 1) {
              prev.valid = false
              prev.message = '数量、合同金额必须同时输入'
            }
          }

          // 家装类数量限制（存在表示有上限）：formList.categoryList.singleMaxNum
          const _singleMaxNum = next?.singleMaxNum || 0
          if (_singleMaxNum > 0 && next.num > _singleMaxNum) {
            prev.valid = false
            prev.message = `${next.category}数量限制最大输入${_singleMaxNum}，请修改后再提交`
          }
          if (next.num && next.price) {
            const _item = {
              category: next.category,
              num: next.num,
              price: next.price,
              length: next.length,
              width: next.width,
              height: next.height
            }
            if (next.id && this.subsidyOrderInfo?.itemList.find((x) => x.id === next.id)) {
              _item.id = next.id
            }
            prev.itemList.push(_item)
            prev.totalAmount += next.price
          }
          return prev
        },
        {
          itemList: [],
          valid: true,
          message: '',
          totalAmount: 0
        }
      )
      if (!valid && message) {
        this.$Toast(message)
        return { valid: false }
      }
      if (!itemList.length) {
        this.$Toast('请最少选择一个类目进行填报')
        return { valid: false }
      }

      return { valid: true, itemList }
    },
    // 无锡活动参数检测
    checkParams102() {
      if (!this.houseAttachmentList.length) {
        this.$Toast('请上传房产信息图片再提交')
        return { valid: false }
      }
      if (!this.idCardFrontImage.length) {
        this.$Toast('请上传身份证正面图片再提交')
        return { valid: false }
      }
      if (!this.idCardBackImage.length) {
        this.$Toast('请上传身份证反面图片再提交')
        return { valid: false }
      }
      return { valid: true }
    },
    // 企业补贴参数检测
    // checkParams300() {
    //   if (!this.subsidyProofAttachmentList.length) {
    //     this.$Toast('请上传企业补贴资料再提交')
    //     return { valid: false }
    //   }
    //   return { valid: true }
    // },
    // 家电提交校验
    checkJiadianForm() {
      const itemList = []
      let valid = false
      // isCategoryDiscountCode 为false代表可以品类可多选 不限制N类合并支付
      // N类多选 一级不能跟其他混
      if (this.activityInfo?.isCategoryDiscountCode) {
        if (this.activeJiandianTab.isMultipleSelection) {
          const firstLevelList = this.selectJiadianList.filter((item) => {
            return item.energyEfficiencyLevel === '一级'
          })
          if (firstLevelList.length && this.selectJiadianList.length > firstLevelList.length) {
            this.$Toast('一级能效不可与二级或无能效合并支付，但二级能效可以和无能效的合并支付')
            valid = false
            return { valid, itemList }
          }
        }
      }
      for (let i = 0; i < this.selectJiadianList.length; i++) {
        const item = this.selectJiadianList[i]
        if (!item.num) {
          this.$Toast('请填写产品数量再提交')
          valid = false
          break
        } else if (item.num > item.productMaxNum) {
          this.$Toast('产品数量超过了上限，请修改再提交！')
          valid = false
          break
        } else if (!item.price) {
          this.$Toast('请填写产品价格再提交')
          valid = false
          break
        } else if (item.price > item.productMaxPrice) {
          this.$Toast('产品价格超过了上限，请修改再提交！')
          valid = false
          break
        } else {
          itemList.push({
            activityProductId: item.id,
            num: item.num,
            price: item.price
          })
          valid = true
        }
      }
      return { valid, itemList }
    },
    clearTimer() {
      if (this.readTimer) {
        clearInterval(this.readTimer)
        this.readTimer = null
      }
    },
    closeDesc() {
      this.clearTimer()
      this.descVisible = false
    },
    closeDesc2() {
      this.descVisible2 = false
    },
    tabChange(item) {
      // isCategoryDiscountCode 为false代表可以品类可多选 true代表只能提交一种品类
      if (this.activityInfo?.isCategoryDiscountCode) {
        if (
          this.activeJiandianTab?.category === item.category &&
          !this.activeJiandianTab.isMultipleSelection &&
          this.selectJiadianList.length
        ) {
          return this.$Toast(
            `${this.activeJiandianTab?.category}产品仅可补贴${this.activeJiandianTab?.signupMaxNum}次（每次1件，如需变更产品，请删除后再点击添加`
          )
        }
        if (this.activeJiandianTab?.category !== item.category && this.selectJiadianList.length) {
          return this.$Toast(
            `${this.activeJiandianTab?.category}产品仅可补贴${this.activeJiandianTab?.signupMaxNum}次（每次1件，如需变更产品，请删除后再点击添加`
          )
        }
      }
      this.activeJiandianTab = item
      Storage.setItem('jiadianSubCategoryList', item?.subCategory)
      uni.$off('on-selector-jiadian')
      uni.$once('on-selector-jiadian', (rs) => {
        if (rs.selectList) {
          // 收集依赖吧
          const list = rs.selectList.map((item) => {
            return {
              ...item,
              num: this.activeJiandianTab.productMaxNum === 1 ? 1 : 0,
              price: 0,
              productMaxNum: this.activeJiandianTab.productMaxNum
            }
          })
          this.selectJiadianList = list.concat(this.selectJiadianList)
        }
      })
      this.$jumpTo({
        name: 'gb-jiadian-list',
        params: {
          activityId: this.activityId,
          activityColor: this.activityColor,
          category: item.category,
          isMultipleSelection: item.isMultipleSelection ? '1' : '0',
          isCategoryDiscountCode: this.activityInfo?.isCategoryDiscountCode ? '1' : '0'
        }
      })
    },
    addNum(item) {
      if (item.num >= item.productMaxNum) {
        return this.$Toast(`已达到数量上限${item.productMaxNum}件`)
      }
      item.num = item.num + 1
    },
    subtractNum(item) {
      if (item.num > 0) {
        item.num = item.num - 1
      }
    },
    jiadianDelete(index) {
      this.selectJiadianList.splice(index, 1)
    },
    jumpToAddJiadian() {
      uni.$off('on-selector-jiadian')
      uni.$once('on-selector-jiadian', (rs) => {
        if (rs.selectList) {
          // 收集依赖吧
          this.selectJiadianList = rs.selectList.map((item) => {
            return {
              ...item
            }
          })
        }
      })
      this.$jumpTo({
        name: 'gb-jiadian-list',
        params: {
          activityId: this.activityId,
          activityColor: this.activityColor
        }
      })
    },
    // #endregion
    // 选择省市区
    toSelectCity() {
      const $vue = this
      $vue.$refs.opSelectCity.show()
      setTimeout(() => {
        $vue.$refs.opSelectCity.toSelectCity(this.customerParams.region)
      }, 88)
    },
    // 选择省市区回调
    confirmCityData(data) {
      this.customerParams.region = (data && data.id) || ''
      this.selectedCity = data
    },
    // 选择地址
    async selectAddress() {
      // 选择地图地址 获取地址信息
      const location = await chooseLocation()
      const { address, name, latitude, longitude } = location
      // 根据坐标获取更准确的地址信息
      const locationData = await coordinateToAddress({ latitude, longitude })
      const cityCode = locationData?.regeocode?.addressComponent?.adcode
      if (!cityCode || !address || !name) {
        this.$Toast('位置信息获取异常')
        return
      }
      this.initRegionId = `${cityCode}000000`
      this.customerParams.region = this.initRegionId
      this.$nextTick(() => {
        this.$refs.opSelectCity.setRegionId()
        this.$refs.opSelectCity.toSelectCity(this.initRegionId)
        const Alladdress = address.replace(/.+?(省|市|自治区|自治州|县|区)/g, '') + name
        const addressReg = /[^a-z0-9()_\-\u4e00-\u9fa5]+/gi
        const newAddress = Alladdress.replaceAll(addressReg, '')
        this.$set(this.customerParams, 'address', newAddress)
      })
    },
    // 获取补贴单详情
    async getSubsidyOrderInfo() {
      if (!this.subsidyOrderId) {
        this.$Toast('补贴单ID异常')
        this.$back()
        return
      }
      const { status, data, message } = await this.$http(
        'stateSubsidy/getSubsidyOrderInfo',
        {
          id: this.subsidyOrderId
        },
        { loading: true }
      )

      if (!status) {
        this.$Toast(message || '补贴单详情获取失败，请稍候重试')
        return
      }
      // 回填客户信息
      this.customerInfo.customerName = data.customerName
      this.customerInfo.customerId = data.customerId
      this.customerInfo.customerTel = data.customerTel
      this.subsidyOrderInfo = JSON.parse(JSON.stringify(data))
      // 设置规格 itemList
      const otherItemList = []
      data.itemList.filter((item) => {
        const _temp = this.categoryList.find((x) => x.categoryCode === item.categoryCode)
        if (_temp) {
          item.specFormat = _temp.specFormat
          item.specFormatKeys = _temp.specFormatKeys
          item.specFormatList = _temp.specFormatList
          otherItemList.push(item)
        }
      })
      this.formList.forEach((item) => {
        const _dataItem = data.itemList.find((x) => x.categoryCode === item.categoryCode)
        if (_dataItem && item) {
          item.category = _dataItem.category || ''
          item.num = _dataItem.num || ''
          item.price = _dataItem.price || ''
          item.length = _dataItem.length || ''
          item.width = _dataItem.width || ''
          item.height = _dataItem.height || ''
          item.id = _dataItem.id || ''
        }
      })
      this.formList = this.formList.concat(otherItemList)
    },
    // 提交修改
    async onEdit() {
      // 检验证表单数据
      const { valid, itemList } = this.checkFormList()
      if (!valid) {
        return
      }

      const _originalItemList = this.subsidyOrderInfo.itemList.map((item) => {
        return {
          category: item.category,
          num: item.num,
          price: item.price,
          length: item.length,
          width: item.width,
          height: item.height,
          id: item.id
        }
      })

      // 检查是存在修改
      if (isEqual(_originalItemList, itemList)) {
        return this.$Toast('未做任何修改，无法提交。')
      }
      // 校验必填
      if (this.subsidyOrderInfo.totalAmount !== this.total) {
        return uni.showModal({
          title: '温馨提示',
          content: '修改后各品类加起来的合同金额需等于该国补单的合同金额合计，请重新修改再提交。',
          showCancel: false
        })
      }
      // 开始修改订单
      uni.showLoading()
      const { status, message } = await this.$http('stateSubsidy/subsidyOrderUpdateItemList', {
        itemList,
        subsidyOrderId: this.subsidyOrderId
      }).finally(() => uni.hideLoading())
      if (!status) {
        return this.$Toast(message || '修改失败，请稍候重试')
      }
      return uni.showModal({
        title: '温馨提示',
        content: '修改成功',
        showCancel: false,
        success: () => {
          this.$jumpTo({
            name: 'gb-detail',
            params: { subsidyOrderId: this.subsidyOrderInfo.id, activityId: this.subsidyOrderInfo.activityId },
            type: 'redirectTo'
          })
        }
      })
    }
  },
  async onLoad(query) {
    this.activityId = query?.activityId
    this.subsidyOrderId = query?.subsidyOrderId
    this.actionType = query?.actionType
    this.activityCategoryType = query?.activityCategoryType || 'jiazhuang'
    this.getSubsidyCategoryList()
    await this.getSubsidyActivityInfo()
    if (this.activityId === '303') {
      await this.getSubsidyActivityPackageDiscountList()
    }
    if (this.subsidyOrderId && this.actionType && this.actionType === 'EDIT') {
      this.getSubsidyOrderInfo()
    }
  }
}
</script>
<style lang="scss" scoped>
.state-subsidy-index {
  .cell-group {
    background-color: #fff;
    border-radius: 16rpx;
    .cell-group__title {
      line-height: 45rpx;
      font-weight: 600;
      font-size: 32rpx;
      color: #333333;
    }
    .cell-group__sub-title {
      line-height: 40rpx;
      font-weight: 600;
      font-size: 28rpx;
      color: #333333;
    }
    .cell-group__tips {
      font-weight: 400;
      font-size: 24rpx;
      color: #333333;
    }
    .cell-group__line {
      height: 1rpx;
      background: #ececec;
    }
  }
  .state-subsidy-description {
    height: 70rpx;
    background: #fff3f3;
    box-shadow: 0 -6rpx 6rpx 0 #d6d6d680;
    font-weight: 400;
    font-size: 28rpx;
    color: #f26868;
    text-align: right;
  }
  .title-line {
    .icon {
      width: 36rpx;
      height: 36rpx;
      overflow: hidden;
    }
    .title {
      line-height: 50rpx;
      font-family: PingFangSC-SNaNpxibold;
      font-weight: 600;
      font-size: 36rpx;
      color: #333333;
      position: relative;
      .bg {
        content: '';
        display: block;
        width: 161rpx;
        height: 12rpx;
        background-image: linear-gradient(270deg, #ffffff 0%, #426bd6 100%);
        position: absolute;
        bottom: 0;
        left: 0;
      }
    }
  }
  .more {
    display: flex;
    align-items: center;
    .more-text {
      line-height: 40rpx;
      font-size: 28rpx;
      color: #4378ff;
      &.desc {
        color: #d1ab64;
      }
    }
  }
  .customer-box {
    margin-top: 24rpx;
    padding: 0 24rpx;
    line-height: 98rpx;
    background: #eff3ff;
    border: 1rpx solid #c9d8ff;
    border-radius: 12rpx;
    font-size: 32rpx;
    .info {
      color: #333333;
      max-width: 450rpx;
    }
  }
  .customer-tabs {
    border-bottom: 1px solid #f0f0f0;
  }
  .state-subsidy-form {
    margin-top: 36rpx;
    .th {
      margin: 0 -24rpx;
      padding: 0 24rpx;
      background-color: #f9f9f9;
      color: #666;
      font-size: 28rpx;
      line-height: 72rpx;
      text-align: center;
      border-bottom: 1rpx solid #ececec;
    }
    .category-name {
      flex: 1;
      text-align: left;
      font-weight: 600;
      font-size: 28rpx;
      color: #333333;
    }
    .buy-number {
      width: 100rpx;
    }
    .unit,
    .amount-unit {
      width: 28rpx;
      text-align: right;
      color: #666;
      font-size: 28rpx;
    }
    .unit {
      text-align: left;
      margin-right: 47rpx;
    }
    .price {
      width: 190rpx;
    }
    .tr {
      height: 110rpx;
      border-bottom: 1rpx solid #eeeeee;
    }
    .input-tips {
      width: 100%;
      color: #999;
      font-size: 20rpx;
      color: $u-type-info;
      font-weight: 400;
      &.error {
        color: $u-type-error;
      }
    }
    .input-class {
      width: 100%;
      text-align: center;
      height: 74rpx;
      line-height: 74rpx;
      color: #333;
      font-size: 28rpx;
      border-bottom: 1rpx solid #d2d2d2;
      &.error {
        border-color: $u-type-error;
      }
    }
    /deep/ .placeholder-input {
      color: #999;
      font-size: 28rpx;
      font-weight: 400;
    }
  }
  .state-subsidy-form-2 {
    margin-top: 44rpx;
    font-size: 28rpx;
    color: #666;
    font-weight: 400;
    .m-l-8 {
      margin-left: 8rpx;
    }
    .m-l-16 {
      margin-left: 16rpx;
    }
    .m-r-8 {
      margin-right: 8rpx;
    }
    .form-2__category-name {
      font-weight: 600;
      font-size: 28rpx;
      color: #333333;
    }
    .form-2__input-tips {
      width: 100%;
      color: #999;
      font-size: 20rpx;
      color: $u-type-info;
      font-weight: 400;
      &.error {
        color: $u-type-error;
      }
    }
    .form-2__input-class {
      width: 100%;
      text-align: center;
      height: 40rpx;
      line-height: 40rpx;
      color: #333;
      font-size: 28rpx;
      &.error {
        border-color: $u-type-error;
      }
    }
    /deep/ .form-2__placeholder {
      font-weight: 400;
      font-size: 28rpx;
      color: #b7b7b7;
      text-align: right;
    }
    .form-2__line {
      width: 100%;
      height: 1rpx;
      background: #ececec;
      margin-top: 25rpx;
      margin-bottom: 16rpx;
    }
  }
  .state-subsidy-footer {
    position: fixed;
    width: 100%;
    bottom: 0;
    box-shadow: 0px 2px 4px 0px #333;
    z-index: 9;
    .red {
      color: #ff630a;
    }
    .num {
      font-size: 42rpx;
    }
    .submit-btn {
      width: 276rpx;
      line-height: 88rpx;
      color: #fff;
      background: #4378ff;
      border-radius: 44rpx;

      font-size: 32rpx;
      text-align: center;
    }
  }
  .category-popup {
    .category-popup__close {
      font-weight: 400;
      font-size: 28rpx;
      color: #333333;
      padding-right: 24rpx;
    }
  }
  .checked-icon {
    width: 28rpx;
    height: 28rpx;
    border: 1rpx solid #ddd;
    border-radius: 14rpx;
    &.checked {
      border-color: transparent;
    }
  }
  .category-box {
    height: 40vh;
    .category-box__list {
      display: flex;
      flex-flow: row;
      flex-wrap: wrap;
      align-content: flex-start;
    }
    .category-box__item {
      width: 33%;
      height: 72rpx;
      line-height: 72rpx;
      .category-box__item-name {
        font-size: 28rpx;
        color: #333;
      }
    }
  }
  .desc-bg {
    background-color: #fff;
    width: calc(100vw - 150rpx);
    border-radius: 16rpx;
    overflow: hidden;
  }
  .desc-box {
    padding: 40rpx 44rpx 34rpx;
    display: flex;
    flex-flow: column;
    // background-image: linear-gradient(180deg, #d7e2ff 0%, #ffffff 15%, #ffffff 100%);
    box-sizing: border-box;
    .title {
      line-height: 50rpx;
      font-weight: 500;
      font-size: 36rpx;
      color: #333333;
      text-align: center;
      margin-bottom: 24rpx;
    }
    .desc-content {
      height: 600rpx;
      padding-bottom: 24rpx;
    }
    .finish-read {
      margin: 0 -44rpx;
      padding: 0 44rpx;
      line-height: 90rpx;
      font-size: 24rpx;
      border-top: 1rpx solid #e9e9e9;
    }
    .submit-btn {
      line-height: 90rpx;
      color: #fff;
      background: #4378ff;
      border-radius: 45rpx;
      font-size: 32rpx;
      text-align: center;
      &.disabled {
        opacity: 0.5;
      }
    }
  }
  .jiadian-form {
    .jiadian-btn {
      background: #4378ff;
      border-radius: 8rpx;
      width: 212rpx;
      padding: 18rpx 0;
    }
    .case-item {
      margin-bottom: 24rpx;
      position: relative;
      .case-delete {
        position: absolute;
        top: 80rpx;
        right: 0rpx;
      }
    }
    .case-title {
      font-weight: 600;
      font-size: 28rpx;
      color: #333333;
      line-height: 42rpx;
    }
    .case-text {
      font-weight: 400;
      font-size: 24rpx;
      color: #666666;
      white-space: nowrap;
    }
    .case-input {
      font-weight: 400;
      font-size: 28rpx;
      color: #666666;
    }
    .input-class--jiadian {
      border: 2rpx solid #c0c0c0;
      border-radius: 8rpx;
      font-weight: 600;
      font-size: 28rpx;

      padding: 12rpx 18rpx;
      text-align: center;
      &.num-btn--disabled {
        background-color: #eee;
      }
    }
    .num-btn {
      width: 40rpx;
      height: 40rpx;
      background: #f5f5f5;
      border-radius: 8rpx;
      text-align: center;
      line-height: 40rpx;
    }
  }
}
.category-list {
  margin-top: 26rpx;
  .item {
    box-sizing: border-box;
    padding: 16rpx 10rpx;
    width: 18%;
    margin: 0 1% 16rpx 1%;
    // line-height: 60rpx;
    text-align: center;
    font-size: 24rpx;
    font-weight: 400;
    color: #333333;
    background: #ebedf1;
    border-radius: 8rpx;
    &.active {
      background: #e9f1fc;
      color: #4378ff;
    }
  }
}
.op-edit-p {
  padding: 0 24rpx 12rpx;
}
</style>
