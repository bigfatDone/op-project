<template>
  <view class="calling-card__info">
    <view class="content-container op-card op-m-t-lg">
      <view class="cell-group op-flex-y-center op-flex-between" @click="uploadProfile" v-if="!isPrevie">
        <view class="cell-title" :class="{ 'op-required': !isPrevie }">头像</view>
        <view class="cell-content op-flex">
          <view class="cell-image-box radius" @click="previewImagesOpen(avatarSrc)">
            <u-image width="60rpx" height="60rpx" mode="aspectFill" shape="circle" :lazyLoad="false" :src="avatarSrc"></u-image>
          </view>
          <view class="op-m-l-20 op-flex-y-center" v-if="!isPrevie">
            <u-icon name="arrow-right" color="'#c8c9cc'" size="16"></u-icon>
          </view>
        </view>
      </view>
      <u-line color="#f2f2f2" v-if="!isPrevie" />
      <view class="cell-group op-flex-y-center op-flex-between">
        <view class="cell-title" :class="{ 'op-required': !isPrevie }">姓名</view>
        <view class="cell-content op-flex-1">
          <view class="op-text-right cell-content-right" v-if="isPrevie">{{ callingCardInfo.name || '暂无姓名' }}</view>
          <u--input
            v-else
            border="none"
            v-model="callingCardInfo.name"
            maxlength="30"
            disabledColor="transparent"
            placeholder="请填写姓名"
            clearable
            inputAlign="right"
          ></u--input>
        </view>
      </view>
      <u-line color="#f2f2f2" />
      <view class="cell-group op-flex-y-center op-flex-between">
        <view class="cell-title op-required">手机</view>
        <view class="cell-content op-flex-1">
          <view class="op-text-right cell-content-right" v-if="isPrevie">{{ callingCardInfo.mobile || '暂无手机号' }}</view>
          <u--input
            v-else
            border="none"
            v-model="callingCardInfo.mobile"
            type="number"
            maxlength="11"
            disabledColor="transparent"
            clearable
            inputAlign="right"
          ></u--input>
        </view>
      </view>
      <!-- <u-line color="#f2f2f2" />
      <view class="cell-group op-flex-y-center op-flex-between">
        <view class="cell-title">座机</view>
        <view class="cell-content op-flex-1">
          <view class="op-text-right cell-content-right" v-if="isPrevie">{{ callingCardInfo.tel || '暂无座机' }}</view>
          <u--input
            v-else
            border="none"
            v-model="callingCardInfo.tel"
            type="number"
            maxlength="11"
            disabledColor="transparent"
            placeholder="-"
            clearable
            inputAlign="right"
          ></u--input>
        </view>
      </view> -->
      <u-line color="#f2f2f2" v-if="!isPrevie" />
      <view class="cell-group op-flex-y-center op-flex-between">
        <view class="cell-title" :class="{ 'op-required': !isPrevie }">职位</view>
        <view class="cell-content op-flex-1">
          <view class="op-text-right cell-content-right" v-if="isPrevie">{{ callingCardInfo.position || '暂无职位' }}</view>
          <u--input
            v-else
            border="none"
            v-model="callingCardInfo.position"
            maxlength="12"
            disabledColor="transparent"
            placeholder="请填写职位"
            clearable
            inputAlign="right"
          ></u--input>
        </view>
      </view>
      <u-line color="#f2f2f2" />
      <view class="cell-group op-flex-y-center op-flex-between" v-if="!isPrevie">
        <view class="cell-title" :class="{ 'op-required': !isPrevie }">二维码类型</view>
        <view class="cell-content op-flex-y-center">
          <view class="op-text-right cell-content-right" v-if="isPrevie">
            {{
              (callingCardInfo.qrcodeType &&
                (callingCardInfo.qrcodeType === 'WECHAT' ? '个人微信' : callingCardInfo.qrcodeType === 'WXWORK' ? '集团企微' : '')) ||
              '暂无职位'
            }}
          </view>
          <u-radio-group v-else v-model="callingCardInfo.qrcodeType" @change="qrcodeChange" disabledColor="transparent" placement="row">
            <u-radio label="个人微信" name="WECHAT"></u-radio>
            <u-radio :customStyle="{ marginLeft: '16rpx' }" label="集团企微" name="WXWORK"></u-radio>
          </u-radio-group>
        </view>
      </view>
      <u-line color="#f2f2f2" v-if="!isPrevie" />
      <view class="cell-group op-flex-y-center op-flex-between" @click="uploadQrcode" v-if="!isPrevie">
        <view class="cell-title" :class="{ 'op-required': !isPrevie }">二维码</view>
        <view class="cell-content op-flex">
          <view class="cell-image-box" @click="previewImagesOpen(qrcodeSrc)">
            <u-image width="60rpx" height="60rpx" mode="aspectFill" :lazyLoad="false" :src="qrcodeSrc"></u-image>
          </view>
          <view class="op-m-l-20 op-flex-y-center" v-if="!isPrevie">
            <u-icon name="arrow-right" color="'#c8c9cc'" size="16"></u-icon>
          </view>
        </view>
      </view>
      <u-line color="#f2f2f2" v-if="!isPrevie" />
      <view class="cell-group op-flex-y-center op-flex-between">
        <view class="cell-title" :class="{ 'op-required': !isPrevie }">地址</view>
        <view class="cell-content op-flex-y-center" @click="selectAddress">
          <text class="op-font-sm" :class="[callingCardInfo.address ? 'op-color-333' : 'op-color-999']">
            {{ callingCardInfo.address || '选择地址' }}
          </text>
          <u-icon color="#999999" name="map" size="16"></u-icon>
        </view>
      </view>

      <u-line color="#f2f2f2" v-if="!isPrevie" />
      <view class="cell-group op-flex-y-center op-flex-between">
        <view class="cell-title" :class="{ 'op-required': !isPrevie }">商场名称</view>
        <view class="cell-content op-flex-1">
          <u--input
            border="none"
            v-model="callingCardInfo.orgName"
            maxlength="10"
            disabledColor="transparent"
            placeholder="请填写商场名称"
            clearable
            inputAlign="right"
          ></u--input>
        </view>
      </view>
      <u-line color="#f2f2f2" v-if="!isPrevie" />
      <view class="cell-group op-flex-y-center op-flex-between">
        <view class="cell-title" :class="{ 'op-required': !isPrevie }">集团名称</view>
        <view class="cell-content op-flex-1">
          <u--input
            border="none"
            v-model="callingCardInfo.orgGroupName"
            maxlength="10"
            disabledColor="transparent"
            placeholder="请填写集团名称"
            clearable
            inputAlign="right"
          ></u--input>
        </view>
      </view>

      <u-line color="#f2f2f2" />
      <view class="cell-group op-flex-y-center op-flex-between" @click="$jumpTo('calling-card-company')" v-if="!isPrevie">
        <view class="cell-title">公司信息</view>
        <view class="cell-content op-text-right">
          <view class="op-m-l-20 op-flex-y-center">
            <u-icon name="arrow-right" color="'#c8c9cc'" size="16"></u-icon>
          </view>
        </view>
      </view>

      <view class="cell-group op-flex-y-center op-flex-between" v-if="!isPrevie || (isPrevie && callingCardInfo.customerNum)">
        <view class="cell-title">服务客户数</view>
        <view class="cell-content op-flex-1">
          <view class="op-text-right cell-content-right" v-if="isPrevie">{{ callingCardInfo.customerNum || '暂无服务客户数' }}</view>
          <u--input
            v-else
            border="none"
            v-model="callingCardInfo.customerNum"
            maxlength="6"
            disabledColor="transparent"
            placeholder="请填写服务客户数"
            clearable
            inputAlign="right"
            type="text"
            ref="customerNum"
          ></u--input>
        </view>
      </view>
      <view class="cell-group op-flex-y-center op-flex-between" v-if="!isPrevie || (isPrevie && callingCardInfo.serviceLength)">
        <view class="cell-title">服务年限</view>
        <view class="cell-content op-flex-1">
          <view class="op-text-right cell-content-right" v-if="isPrevie">{{ callingCardInfo.serviceLength || '暂无服务年限' }}</view>
          <u--input
            v-else
            border="none"
            v-model="callingCardInfo.serviceLength"
            maxlength="6"
            disabledColor="transparent"
            placeholder="请填写服务年限(只保留1位小数)"
            clearable
            inputAlign="right"
            type="digit"
            ref="ServiceLength"
          ></u--input>
        </view>
      </view>
    </view>
    <view class="introduce-container op-card op-m-t-lg">
      <view class="op-card-title op-required">个人介绍</view>
      <view class="info">
        <view class="op-text-right cell-content-right" v-if="isPrevie">{{ callingCardInfo.introduction || '暂无个人介绍' }}</view>
        <u--textarea
          v-else
          v-model="callingCardInfo.introduction"
          maxlength="200"
          count
          disabledColor="transparent"
          placeholder="请输入内容"
        ></u--textarea>
      </view>
    </view>
    <view class="introduce-container op-card op-m-t-lg" v-if="!isPrevie">
      <view class="op-card-title op-required op-flex op-flex-items-center">
        名片宣传语
        <view class="op-card-title-des">显示在名片分享海报</view>
      </view>
      <view class="info">
        <u--textarea
          v-model="callingCardInfo.cardShareContent"
          maxlength="60"
          count
          disabledColor="transparent"
          placeholder="请输入内容"
        ></u--textarea>
      </view>
    </view>
  </view>
</template>

<script>
import { DEFAULT_HEAD, DEFAULT_QRCODE } from '@/utils/_var'
import { actionSheet, chooseFile } from '@/utils/uniapi'
import { uploadMultipleImage } from '@/libs/alioss/uploadFilePublic.js'
import { handlePath, deepClone, removeURLParameter } from '@/utils/tools'
import { chooseLocation, coordinateToAddress } from '@/utils/uniapi'
import { Alert, Confirm } from '@/utils/dialog'
// import { fixZeroEnd } from '@/utils/tools'
import env from '@/utils/env'

export default {
  props: {
    value: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 是否预览
    isPrevie: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      defaultQrcode: DEFAULT_QRCODE,
      ossUrl: env.ossUrl,
      callingCardInfo: null,
      qweeq: '暂无'
    }
  },
  computed: {
    // 头像
    avatarSrc() {
      let avatarSrc = this.defaultHead
      if (this.callingCardInfo?.avatar) {
        avatarSrc = handlePath(this.callingCardInfo?.avatar)
      }
      return avatarSrc
    },
    // 二维码
    qrcodeSrc() {
      let qrcodeSrc = this.defaultQrcode
      if (this.callingCardInfo?.qrcode) {
        qrcodeSrc = handlePath(this.callingCardInfo?.qrcode)
      }
      return qrcodeSrc
    }
  },
  watch: {
    value: {
      deep: true,
      handler(val) {
        this.callingCardInfo = deepClone(val)
      }
    },
    callingCardInfo: {
      deep: true,
      handler(val) {
        this.$emit('input', val)
      }
    }
  },
  created() {
    this.callingCardInfo = deepClone(this.value)
  },
  mounted() {
    this.$nextTick(() => {
      if (!this.isPrevie) {
        if (this.$refs['ServiceLength'] && this.$refs['ServiceLength'].$children && this.$refs['ServiceLength'].$children.length) {
          this.$refs['ServiceLength'].$children.map((item) => {
            item.setFormatter((value) => value.replace(new RegExp(`^\\D*(\\d*(?:\\.\\d{0,${1}})?).*$`, 'g'), '$1'))
          })
        }
        if (this.$refs['customerNum'] && this.$refs['customerNum'].$children && this.$refs['customerNum'].$children.length) {
          this.$refs['customerNum'].$children.map((item) => {
            item.setFormatter((value) => {
              const list = value.replace(/[^\d+]/g, '').split('+')
              const find = list.find((item) => item !== '')
              if (list.length && list.length >= 2) {
                return find ? (value = find + '+') : ''
              } else {
                return find ? (value = find) : ''
              }
            })
          })
        }
      }
    })
  },
  methods: {
    qrcodeChange(e) {
      if (e === 'WXWORK') {
        uni.showModal({
          title: '提示',
          content: '切换二维码类型，将会清空已上传个人二维码',
          showCancel: false,
          confirmText: '确定',
          success: (res) => {
            if (res.confirm) {
              console.log(this.callingCardInfo)
              this.callingCardInfo.qrcode = this.callingCardInfo.wxworkQrcode || ''
            } else if (res.cancel) {
              console.log('用户点击取消')
            }
          }
        })
      } else {
        this.callingCardInfo.qrcode = ''
      }
    },
    // 选择图片
    uploadImage(type = '') {
      const sheetList = {
        camera: '拍照',
        album: '从手机相册选择'
      }
      return new Promise((resolve) => {
        actionSheet(Object.values(sheetList))
          .then((text) => {
            let sourceType = 'album'
            Object.keys(sheetList).forEach((key) => {
              if (sheetList[key] === text.value) {
                sourceType = key
              }
            })
            return chooseFile(sourceType, this.maxCount)
          })
          .then(async (filepaths) => {
            const { successList, failList } = await uploadMultipleImage({
              fileList: filepaths
            })
            if (failList.length > 0) {
              Confirm({
                content: type + '上传失败',
                cancelText: '查看详细',
                cancel() {
                  Alert(JSON.stringify(failList[0]))
                }
              })
            }
            resolve({
              status: !!successList.length,
              ossKey: successList[0]?.ossKey
            })
          })
      })
    },
    // 上传头像
    async uploadProfile() {
      if (this.isPrevie) {
        return
      }
      const { ossKey } = await this.uploadImage('头像')
      this.callingCardInfo.avatar = ossKey
    },
    // 上传二维码
    async uploadQrcode() {
      /* if (this.callingCardInfo.qrcodeType === 'WXWORK') {
        return
      } */
      if (this.isPrevie || this.callingCardInfo.qrcodeType === 'WXWORK') {
        return
      }
      const { ossKey } = await this.uploadImage('二维码')
      this.callingCardInfo.qrcode = ossKey
    },
    // 图片预览
    previewImagesOpen(path) {
      if (!this.isPrevie || !path) {
        return
      }
      const _path = removeURLParameter(path)
      uni.previewImage({
        current: _path,
        urls: [_path]
      })
      // const data = {
      //   path,
      //   list: [path]
      // }
      // uni.setStorageSync('previewImages', data)
      // this.$jumpTo({
      //   name: 'sl-preview-image'
      // })
    },
    // 选择地址
    async selectAddress() {
      // 选择地图地址 获取地址信息
      const { address, name, latitude, longitude } = await chooseLocation()
      // 根据坐标获取更准确的地址信息
      const locationData = await coordinateToAddress({ latitude, longitude })
      const cityCode = locationData?.regeocode?.addressComponent?.adcode
      if (!cityCode || !address || !name) {
        this.$Toast('位置信息获取异常')
        return
      }
      this.callingCardInfo.address = name
      // console.log(address, name, latitude, longitude)
      // 城市code 往后补零12位
      // this.form.cityCode = fixZeroEnd(cityCode, 12)
      // 城市详情地址
      // this.form.cityAddress = address
      // 楼盘名称
      // this.form.floorName = name
    },
    //限制年限小数一位
    changeServiceLength(val) {
      val = val.match(/^\d*(\.?\d{0,1})/g)[0] || ''
      return val
    }
  }
}
</script>
<style lang="scss" scoped>
.calling-card__info {
  .content-container {
    padding: 12rpx 24rpx;
    .cell-group {
      box-sizing: border-box;
      padding: 24rpx 0;
      font-size: 30rpx;
      color: #303133;
    }
    .cell-title {
      padding-right: 35rpx;
    }
    .cell-image-box {
      border: 1px solid #f2f2f2;
      background-color: #dedede;
      &.radius {
        border-radius: 100%;
      }
    }
    .cell-content-right {
      font-size: 30rpx;
      font-weight: 400;
      color: #666;
    }
  }
  .introduce {
    &-container {
      .info {
        font-size: 26rpx;
        font-weight: 400;
        color: #666666;
        line-height: 37rpx;
        margin-top: 24rpx;
      }
      .add-data {
        font-size: 25rpx;
        font-weight: 400;
        color: #4378ff;
      }
    }
  }
  .op-card-title-des {
    margin-left: 10rpx;
    font-size: 28rpx;
    color: #ccc;
  }
}
</style>
