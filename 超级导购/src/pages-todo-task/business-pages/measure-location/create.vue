<template>
  <view class="op-measure-location-content" :class="{ edit: type === 'create' || type === 'edit' }">
    <!-- 量尺签到 -->
    <view>
      <content-title
        required
        title="量尺签到"
        :right-text="type === 'create' ? '签到' : ''"
        label-width="200rpx"
        @on-click="signInLocation"
      ></content-title>

      <view class="op-bg-fff">
        <view class="op-flex op-p-20" v-if="params.measureSignAddress">
          <u-icon name="map-fill" :size="16"></u-icon>
          <view class="op-font-sm op-p-x-10 op-p-r-80">
            <view>{{ params.measureSignAddress }}</view>
            <view>{{ params.measureSignDt ? $u.timeFormat(params.measureSignDt, 'yyyy-mm-dd hh:MM:ss') : '' }}</view>
          </view>
          <view class="icon-right" v-if="type === 'create'">
            <u-icon name="close-circle" :size="16" @tap="delPosition"></u-icon>
          </view>
        </view>
        <view class="op-p-x-20 op-bg-fff op-m-y-20">
          <u-form :model="params" ref="remarkForm">
            <u-form-item
              label="备注"
              :labelStyle="{
                color: '#333',
                fontSize: '28rpx'
              }"
            >
              <u-input
                v-model="params.remark"
                inputAlign="right"
                clearable
                type="textarea"
                :disabled="type === 'detail'"
                style="overflow: hidden"
                trim
                :height="45"
                :placeholder="type === 'detail' ? '' : '输入量尺签到备注'"
                border="none"
                disabledColor="#fff"
              />
            </u-form-item>
          </u-form>
        </view>
      </view>
    </view>
    <!-- 已绑定服务单 -->
    <view>
      <u-form>
        <content-title title="已绑定服务单"></content-title>
        <view class="op-bg-fff op-p-x-20">
          <u-form-item v-for="(item, index) in params.relationOrderList" :key="index">
            <view class="op-color-main" @click="handleToServiceOrder(item, index)">
              <span>{{ item.serviceNo }}</span>
              <span>{{ `(${getDictName(item.brand, 'brand')}${getDictName(item.category, 'category')})` }}</span>
            </view>
          </u-form-item>
        </view>
      </u-form>
    </view>
    <!-- 量尺标准 -->
    <view class="op-bg-fff op-m-y-20">
      <u-form>
        <content-title title="量尺标准"></content-title>
        <view class="op-p-x-20">
          <u-form-item label="量尺前" label-width="150rpx">
            <view class="form-value">核对客户信息，准备量尺工具，邀约客户到场量尺</view>
          </u-form-item>
          <u-form-item label="量尺中" label-width="150rpx">
            <view class="form-value">测量全屋空间，量客户抬手高度</view>
          </u-form-item>
          <u-form-item label="量尺后" label-width="150rpx">
            <view class="form-value">现场给出预算范围，确定看图时间</view>
          </u-form-item>
        </view>
      </u-form>
    </view>

    <!-- 量尺空间 -->
    <view class="op-bg-fff op-m-y-20">
      <content-title title="量尺空间" label-width="200rpx" v-if="type === 'create' || type === 'edit'" required>
        <template #tips>
          <span class="tips op-p-l-10">点击添加空间上传图片</span>
        </template>
      </content-title>
      <view class="op-p-b-20 op-p-x-20 op-bg-fff" v-if="type === 'create' || type === 'edit'">
        <u-form>
          <view class="op-flex op-flex-between op-flex-wrap">
            <view class="space-btn" v-for="item in dictionary.spaceType" :key="item.value">
              <u-button
                size="small"
                :plain="true"
                color="#666"
                :type="currentSpace === item.value ? 'warning' : 'info'"
                @tap="drawSpace(item.value, item, 'addSpace')"
              >
                {{ item.label }}
              </u-button>
            </view>
          </view>
          <view class="desc op-p-20" v-if="currentSpace">
            <view>温馨提示</view>
            <view v-for="(message, index1) in scaleStandard[currentSpace] || []" :key="index1">
              {{ message }}
            </view>
          </view>
        </u-form>
      </view>
    </view>

    <!-- 量尺空间信息录入 -->
    <view class="op-p-b-20" v-if="spaceRefresh">
      <view v-for="(group, index) in spaceDataList" class="op-m-b-10 op-bg-fff op-p-20" :key="index">
        <view class="op-p-y-10 op-flex op-flex-between">
          <view style="font-size: 34rpx">空间{{ spaceDataList.length - index }}：{{ group.spaceName }}</view>
          <view v-if="type === 'create' || type === 'edit'" @tap="deleteSpace(index)">
            <u-icon name="trash" :size="20"></u-icon>
          </view>
        </view>
        <view class="op-p-y-10">
          <u-line color="#eee"></u-line>
        </view>
        <view>
          <u-form>
            <u-form-item label="上传现场照片:" label-width="250rpx" :required="true"></u-form-item>
            <view class="img-content">
              <sl-upload
                v-model="group.attachments"
                :disabled="type === 'detail'"
                :deletable="type === 'create' || type === 'edit'"
                :width="75"
                :height="75"
                @changeImg="(e) => changeImg(e, 'attachments', spaceDataList, index)"
              ></sl-upload>
            </view>
          </u-form>
          <view class="op-p-y-10">
            <u-line color="#eee"></u-line>
          </view>
          <u-form>
            <u-form-item label="上传量尺空间/手绘图:" label-width="320rpx"></u-form-item>
            <view class="img-content" v-if="group.handDrawingAttachments.length || type === 'create' || type === 'edit'">
              <sl-upload
                v-model="group.handDrawingAttachments"
                :disabled="type === 'detail'"
                :deletable="type === 'create' || type === 'edit'"
                :width="75"
                :height="75"
                @changeImg="(e) => changeImg(e, 'handDrawingAttachments', spaceDataList, index)"
              ></sl-upload>
            </view>
            <view class="op-p-b-10" v-if="!group.handDrawingAttachments.length && type !== 'create' && type !== 'edit'">
              <u-text text="暂无相关数据" color="#cacdd4" :size="14"></u-text>
            </view>
          </u-form>
          <view class="op-p-y-10">
            <u-line color="#eee"></u-line>
          </view>
          <view>
            备注：
            <u-input
              :disabled="type !== 'create' && type !== 'edit'"
              v-model="group.remark"
              placeholder="输入空间备注/客户要求"
              border="none"
              disabledColor="#fff"
            />
          </view>
          <view class="op-p-y-10">
            <u-line color="#eee"></u-line>
          </view>
          <view class="op-p-b-20">
            <sl-cell title="语音备注" titleSize="30rpx" titleWidth="140rpx" padding="0" borderIndent="0 24rpx 0 36rpx" :border="false">
              <view class="op-p-t-10">
                <sl-recorder
                  ref="Recorder"
                  :multiple="true"
                  v-model="group.voiceAttachments"
                  :disabled="type !== 'create' && type !== 'edit'"
                  @changeRecorder="(e) => changeImg(e, 'voiceAttachments', spaceDataList, index)"
                ></sl-recorder>
              </view>
            </sl-cell>
          </view>
        </view>
      </view>
    </view>
    <view class="submit-btn">
      <u-button v-if="type === 'create' || type === 'edit'" type="primary" @click="confirm">提 交</u-button>
    </view>
  </view>
</template>

<script>
import contentTitle from './components/contentTitle'
import { getLocation, coordinateToAddress } from '@/utils/uniapi'
import { mapActions, mapGetters } from 'vuex'
import env from '@/utils/env'
export default {
  components: { contentTitle },
  data() {
    return {
      pageInfo: { title: '' },
      // 操作类型 create: 新增 edit: 编辑 detail: 查看详情
      type: 'create',
      typeConfig: {
        create: { title: '新增量尺打卡' },
        edit: { title: '编辑量尺打卡' },
        detail: { title: '查看量尺打卡' }
      },
      loading: false,
      params: {
        id: '',
        measureSignAddress: '', // 量尺签到地址
        measureSignRegion: '', // 行政区划代码
        measureSignDt: '', // 量尺签到时间
        remark: '', // 量尺签到备注
        relationOrderList: [], // 已绑定服务单
        spaces: [] // 量尺空间集合
      },
      dictionary: {
        spaceType: [], // 空间类型
        spaceTypeObj: {}, // 空间类型对象
        brand: [], // 品牌
        brandObj: {}, // 品牌对象
        category: [], // 品类
        categoryObj: {} // 品类对象
      }, // 字典数据
      spaceDataList: [], // 量尺空间数据
      currentAddSpaceName: null, //当前添加空间name
      spaceRefresh: true, // 刷新量尺空间
      currentSpace: '', // 当前点击的空间
      scaleStandard: {
        house_holds: ['1.注意梁、柱、地脚、配电箱、可视电话、分水管尺寸及位置', '2.注意入户柜是否和门套冲突', '3.注意门套抽屉等是否能打开'],
        guest_restaurant: [
          '1.注意梁、柱、空调管、空调插、电位等位置及尺寸',
          '2.注意冰箱、饮水机等小家电尺寸',
          '3.注意吊柜位置墙体是否能承重'
        ],
        bedroom: [
          '1.注意梁、柱、空调管、空调插、电位、窗帘位等位置及尺寸',
          '2.注意天花角线、地脚线、飘窗窗台石的尺寸及飘出位置',
          '3.注意墙体垂直度、墙洞六点测量、墙角的角度及顶柜延伸门的高度'
        ],
        supine_position: [
          '1.注意梁、柱、空调管、空调插、电位、窗帘位等位置及尺寸',
          '2.注意天花角线、地脚线、飘窗窗台石的尺寸及飘出位置',
          '3.注意墙体垂直度、墙洞六点测量、墙角的角度及顶柜延伸门的高度'
        ],
        children_room: [
          '1.注意梁、柱、空调管、空调插、电位、窗帘位等位置及尺寸',
          '2.注意天花角线、地脚线、飘窗窗台石的尺寸及飘出位置',
          '3.注意房间布局预留儿童活动空间及学习空间电位位置'
        ],
        old_people_house: [
          '1.注意梁、柱、空调管、空调插、电位、窗帘位等位置及尺寸',
          '2.注意天花角线、地脚线、飘窗窗台石的尺寸及飘出位置',
          '3.注意布局过道的安全性及使用高度的合理性'
        ],
        multi_function_room: [
          '1.注意梁、柱、空调管、空调插、电位、窗帘位等位置及尺寸',
          '2.注意天花角线、地脚线、飘窗窗台石的尺寸、高度及飘出位置',
          '3.注意靠墙的位置要预留封板的位置'
        ],
        balcony: ['1.注意水管、电位、上水及地漏位置', '2.注意台盆大小及台面材质和规格', '3.注意晾衣杆的位置'],
        kitchen: [
          '1.注意避梁避柱、上水、下水及各类电位、吊顶高度',
          '2.注意天然气管道、烟机、炉灶、冰箱位置及尺寸',
          '3.多色笔使用，数据采集，确定好布局，拍厨房全景+录视频'
        ],
        bathroom: ['无']
      }
    }
  },
  computed: {
    ...mapGetters(['formData', 'systemInfo', 'userInfo'])
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    // 获取量尺打卡详情数据
    async getDataInfo(measureId) {
      const params = {
        id: measureId,
        orderId: ''
      }
      uni.showLoading({ title: '数据加载中...' })
      const { status, message, data } = await this.$http('todoTask/selectMeasureInfo', params)
      uni.hideLoading()
      if (status) {
        Object.keys(this.params).forEach((item) => {
          data[item] && this.$set(this.params, item, data[item])
        })
        this.spaceDataList = (data?.spaces || []).map((e) => ({
          ...e,
          attachments: (e.attachments || []).map((attachment) => {
            if (attachment) {
              const { id, ...rest } = attachment
              return rest
            }
            return attachment
          })
        }))
      } else {
        uni.showToast({ title: message || '量尺打卡详情查询失败', icon: 'none' })
      }
    },
    getAudioList(list, item) {
      item.voiceAttachments = list
    },
    // 校验参数是否符合规则
    validateParams() {
      return new Promise((resole) => {
        // 量尺必填
        if (!this.params.measureSignAddress) {
          resole({ message: '请先签到', valid: false })
        }
        // 量尺空间空间必填检测(最少添加一个空间、存在空间则现场照片最少上传一张)
        if (!this.spaceDataList.length) {
          resole({ message: '请添加空间', valid: false })
        }
        const checkSpace = this.spaceDataList.some((item) => !item.attachments.length)
        if (checkSpace) {
          resole({ message: '空间必须上传现场图片', valid: false })
        }
        resole({ message: '', valid: true })
      })
    },
    // 保存量尺打卡
    async confirm() {
      const params = this.$deepClone(this.params)
      delete params.relationOrderList
      params.spaces = this.spaceDataList
      const { valid, message } = await this.validateParams().then((resData) => resData)
      if (!valid) {
        uni.showToast({ title: message, icon: 'none' })
        return
      }

      try {
        const { status, message } = await this.$http('todoTask/saveMeasureInfo', params)
        if (status) {
          uni.showToast({ title: `${this.type === 'edit' ? '编辑' : '新增'}成功`, icon: 'none' })
          uni.$emit('measurelistRefresh')
          uni.navigateBack()
        } else {
          uni.showToast({ title: message || `${this.type === 'edit' ? '编辑' : '新增'}失败`, icon: 'none' })
        }
      } catch (error) {
        uni.showToast({ title: `${this.type === 'edit' ? '编辑' : '新增'}失败`, icon: 'none' })
      }
    },
    // 获取相关字典值
    getMtdsDics() {
      this.handleDict('ROOT_MTDS_space_type', 'space_type')
      // this.handleDict('ROOT_brand', 'brand')
      // this.handleDict('ROOT_category', 'category')
    },
    async handleDict(code, typeDefault) {
      const data = await this.selectDictMapByCon({
        dictTypeList: ['ROOT_brand', 'ROOT_category', 'ROOT_MTDS_space_type'],
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      let type = ''
      if (typeDefault === 'space_type') {
        type = 'spaceType'
      } else {
        type = typeDefault
      }
      this.dictionary[type] = data[code]
      this.dictionary[`${type}Obj`] = this.dictionary[type].reduce((ele, item) => {
        ele[item.value] = item.label
        return ele
      }, {})
    },
    // 获取字典名称
    getDictName(value, type) {
      return this.dictionary[`${type}Obj`][value] ? this.dictionary[`${type}Obj`][value] : ''
    },
    /**
     * 删除量尺空间
     */
    deleteSpace(index) {
      this.spaceDataList.splice(index, 1)
      if (this.spaceDataList.length === 0) {
        this.currentSpace = ''
      }
    },
    /**
     * @desc 渲染量尺空间(新增、回写已保存的空间)
     * @param {Object} spaceCode
     * @param {Object} spaceItem
     * @param {String} type
     */
    drawSpace(spaceCode, spaceItem, type) {
      this.currentSpace = spaceCode
      const self = this
      // 若有旧数据，渲染旧数据
      const _length = this.spaceDataList.length
      const handlerFileList = (fileList = []) => {
        return fileList.map((item) => {
          return {
            name: item.name,
            ossKey: item.ossKey,
            path: item.ossKey,
            size: item.size,
            suffix: item.suffix,
            type: item.suffix,
            url: item.ossKey
          }
        })
      }
      const newSpace = {
        id: spaceItem.id || null, // 空间id-数据库唯一标识,
        spaceId: _length + 1, // 空间id,
        spaceType: spaceItem.spaceType || spaceCode, // 空间类型代码,
        spaceName: spaceItem.spaceName || spaceItem.label, // 空间名称,
        remark: spaceItem.remark || spaceItem.remarks, // 备注
        attachments: handlerFileList(spaceItem.attachments) || [], // 这里已保存的
        voiceAttachments: spaceItem.voiceAttachments || [], // 空间音频
        handDrawingAttachments: handlerFileList(spaceItem.handDrawingAttachments) || [] // 空间手绘图
      }

      if (type && type === 'addSpace') {
        self.currentAddSpaceName = spaceItem.label
        newSpace.id = null
      }
      if (self.spaceDataList.length > 29) {
        uni.showToast({ title: '空间记录最多只能添加30个', icon: 'none' })
        return
      }
      // 数组往前推会导致附件组件内容不刷新 所以加了一个强制刷新的机制
      self.spaceDataList.unshift(newSpace)
      if (type && type === 'addSpace') {
        const title = `空间${self.spaceDataList.length}:${newSpace.spaceName}添加成功`
        uni.showToast({ title, icon: 'none' })
      }
      self.spaceRefresh = false
      self.$nextTick(() => {
        self.spaceRefresh = true
      })
      setTimeout(() => {
        self.spaceDataList.forEach((item, index) => {
          if (item.attachments.length) {
            const spaceAttachmentsRef = this.$refs.spaceAttachments[index]
            spaceAttachmentsRef && spaceAttachmentsRef.setTemporaryFileList(item.attachments)
          }
          if (item.handDrawingAttachments.length) {
            const handDrawingAttachmentsRef = this.$refs.handDrawingAttachments[index]
            handDrawingAttachmentsRef && handDrawingAttachmentsRef.setTemporaryFileList(item.handDrawingAttachments)
          }
        })
      }, 200)
    },
    /**
     * @desc 签到功能
     */
    async signInLocation() {
      if (this.type !== 'create') {
        return
      }
      const res = await getLocation()
      const { latitude, longitude } = res
      const { status, regeocode } = await coordinateToAddress({ latitude, longitude })
      if (status) {
        // this.params.measureSignAddress = regeocode.addressComponent.province + regeocode.addressComponent.city
        this.params.measureSignAddress = regeocode.formatted_address
        this.params.measureSignRegion = regeocode.addressComponent.adcode
        this.params.measureSignDt = res.locationDate
      } else {
        uni.showToast({ title: '定位失败，请检查手机定位服务是否已开启', icon: 'none' })
        return
      }
    },
    /**
     * 删除签到记录
     * @param {Number} index
     */
    delPosition() {
      //删除遗留信息
      this.params.measureSignAddress = ''
      this.params.measureSignRegion = ''
      this.params.measureSignDt = ''
    },
    // 跳转到服务单详情
    handleToServiceOrder(item, index) {
      const obj = this.params.relationOrderList[index]
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(
            // eslint-disable-next-line max-len
            `${env.aiUrl}/serviceNo/#/pages/serviceNo/serviceOrderInfo?serviceId=${obj.serviceId}&fromType=self&serviceType=app_all&serviceOrderId=${obj.id}`
          ),
          title: '服务单详情'
        }
      })
    },
    //图片上传
    changeImg(e, type, spaceDataList, index) {
      console.log(e, type, spaceDataList, index)
      this.spaceDataList[index][type] = e
    }
  },
  onLoad(query) {
    this.type = query?.type
    uni.setNavigationBarTitle({
      title: this.typeConfig[this.type].title
    })
    if (query?.measureId) {
      this.getDataInfo(query?.measureId)
    }
    this.getMtdsDics()
  }
}
</script>

<style lang="scss" scoped>
.op-measure-location-content {
  &.edit {
    padding-bottom: calc(constant(safe-area-inset-bottom) + 128rpx);
    /* 兼容 iOS < 11.2 */
    padding-bottom: calc(env(safe-area-inset-bottom) + 128rpx);
    /* 兼容 iOS >= 11.2 */
  }
}
.tips {
  font-size: 24rpx;
  color: #fa3534;
}
.desc {
  border: 1rpx solid #666;
  border-radius: 10rpx;
  font-size: 24rpx;
  color: #666;
  font-weight: 400;
}
.space-btn {
  width: 18%;
  margin-bottom: 12rpx;
}
.form-value {
  text-align: right;
  color: #333333;
  font-size: 26rpx;
  line-height: 46rpx;
}
.submit-btn {
  position: fixed;
  bottom: 0;
  width: calc(100% - 40rpx);
  background: #fff;
  z-index: 99;
  padding: 24rpx;
  padding-bottom: calc(constant(safe-area-inset-bottom) + 24rpx);
  /* 兼容 iOS < 11.2 */
  padding-bottom: calc(env(safe-area-inset-bottom) + 24rpx);
  /* 兼容 iOS >= 11.2 */
}
.img-content {
  min-height: 160rpx;
}
.icon-right {
  position: absolute;
  right: 20rpx;
  z-index: 99;
}
</style>
