<template>
  <view class="pages-business__measur-container">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <view class="select-content bottom-btn-safe-padding-bottom" v-if="!selectImage">
      <sl-image-custom width="100vw" mode="widthFix" :src="imageConfig.logo" :showLoading="false"></sl-image-custom>
      <view class="select-foot op-m-t-50">
        <view class="select-button op-flex-1 op-flex-xy-center op-flex-items-center" @click="chooseImage('camera')">
          <sl-icon name="paizhao" color="#FFF" size="18"></sl-icon>
          <view class="op-m-l-10">拍照</view>
        </view>
        <view class="select-button album op-m op-flex-1 op-flex-xy-center op-flex-items-center" @click="chooseImage('album')">
          <sl-icon name="congxiangcezhongxuanze" color="#FFF" size="18"></sl-icon>
          <view class="op-m-l-10">从相册中选择</view>
        </view>
      </view>
    </view>
    <view v-else>
      <view id="deleteBox" class="delete-box op-flex-y-center">
        <view class="op-flex-y-center op-flex-1 op-p-l-20">
          <view
            v-for="(color, index) in colorList"
            :key="index"
            class="color-box op-m-r-20"
            :class="[color, { 'color-box-active': selected === color }]"
            @click.stop.prevent="handleColor(color)"
          ></view>
          <view class="op-m-l-10 op-p-r-20" v-if="clickedIndex !== -1">
            <sl-icon name="icon-shanchu2" size="24px" color="#fff" @click.stop.prevent="handleDelete"></sl-icon>
          </view>
        </view>
        <view class="op-flex-y-center">
          <view class="op-p-20" @click="rotateBg">
            <sl-icon name="youxuanzhuan" color="#FFF" size="24px"></sl-icon>
          </view>
          <view v-if="isCanvasing || scale !== 1" class="op-m-left-10 op-p-r-20" @click="handleResetScale">
            <sl-icon name="huanyuanhuabu" color="#FFF" size="24px"></sl-icon>
          </view>
        </view>
      </view>
      <view
        :style="{
          position: 'relative',
          width: '750rpx',
          height: movableHeight,
          overflow: 'hidden'
        }"
      >
        <view class="scale-done">
          <u-button v-if="isCanvasing" type="primary" size="small" icon="checkbox-mark" @click="isCanvasing = false">继续标注</u-button>
        </view>
        <movable-area
          scale-area="true"
          :style="{
            width: '750rpx',
            height: movableHeight
          }"
        >
          <movable-view
            direction="all"
            :scale="isCanvasing"
            :disabled="!isCanvasing"
            :scale-min="0.8"
            :scale-max="3"
            :scale-value="scaleValue"
            :x="movableX"
            :y="movableY"
            :style="{ width: canvasBoxWidth, height: canvasBoxHeight }"
            @scale="handleScaleChange"
          >
            <view
              id="canvas-box"
              :style="{
                backgroundSize: 'cover',
                position: 'relative',
                width: canvasBoxWidth,
                height: canvasBoxHeight,
                margin: 'auto'
              }"
            >
              <view v-if="isCanvasing" class="canvas-mask"></view>
              <!-- 用单独一个canvas绘制背景,因为用同个canvas每次整个重绘太卡了 -->
              <canvas
                ref="canvasBg"
                id="canvasBg"
                type="2d"
                :disable-scroll="true"
                class="canvas-bg"
                :style="{ width: canvasImgWidth + 'px', height: canvasImgHeight + 'px', position: 'absolute', zIndex: 999 }"
                :class="{ 'move-postion': popupShow }"
              ></canvas>
              <canvas
                ref="canvas"
                id="canvas"
                type="2d"
                :disable-scroll="true"
                class="canvas-callout"
                :style="{ width: canvasImgWidth + 'px', height: canvasImgHeight + 'px', zIndex: 1000 }"
                :class="{ 'move-postion': popupShow }"
                @touchstart="touchstart"
                @touchmove="touchmove"
                @touchend="touchend"
              ></canvas>
            </view>
          </movable-view>
        </movable-area>
      </view>
      <view id="bottomHandle" class="canvas-bottom-handle bottom-btn-safe-padding-bottom op-flex op-flex-end">
        <view class="canvas-button back op-m-r-lg op-flex-1 op-flex-xy-center op-flex-items-center" @click="historyBack()">
          <sl-icon name="huitui" color="#FFF" size="18"></sl-icon>
          <view class="op-m-l-10">回退</view>
        </view>
        <view class="canvas-button confirm op-flex-1 op-flex-xy-center op-flex-items-center" @click="createImage">
          <sl-icon name="baocun" color="#FFF" size="18"></sl-icon>
          <view class="op-m-l-10">保存</view>
        </view>
      </view>
    </view>

    <!-- 量尺标注弹窗 -->
    <u-popup :safeAreaInsetBottom="false" :show="calloutModel" mode="center" round="16">
      <view class="callout__popup-content">
        <view class="title">输入尺寸</view>
        <view class="input-box op-p-y-lg">
          <u-input
            size="mini"
            v-model="modelValue"
            type="text"
            :focus="calloutFocus"
            maxlength="20"
            placeholder="请输入尺寸"
            :customStyle="calloutInputStyle"
          ></u-input>
        </view>
        <view class="text-btn-group op-flex op-flex-y-center">
          <view class="text-btn op-flex-1" @click="handleCalloutModelClose">取消</view>
          <view class="text-btn confirm op-flex-1" @click="handleCalloutModelConfirm">确认</view>
        </view>
      </view>
    </u-popup>

    <!-- 文字备注弹窗 -->
    <u-popup :safeAreaInsetBottom="false" :show="remarkModel" mode="center" round="16" zIndex="19999">
      <view class="callout__popup-content">
        <view class="title">请输入描述</view>
        <view class="input-box op-p-y-lg">
          <u-textarea v-model="remarkValue" :focus="remarkFocus" height="200rpx" maxlength="50" placeholder="请输入描述" count></u-textarea>
        </view>
        <view class="text-btn-group op-flex op-flex-y-center">
          <view class="text-btn op-flex-1" @click="handleRemarkModelClose">取消</view>
          <view class="text-btn confirm op-flex-1" @click="handleRemarkModelConfirm">确认</view>
        </view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'
import { asyncdDelay, splitString, formatDate, deepClone } from '@/utils/tools'
import { Confirm } from '@/utils/dialog'
import env from '@/utils/env'
import { checkOssToken, uploadImage } from '@/libs/alioss/uploadFilePublic.js'
import { getBoundingClientRect } from '@/utils/uniapi.js'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-business/measur`
const imageConfig = {
  logo: `${imageOssPath}/logo.png`
}
const LINE_WIDTH = 1
const CLICKED_LINE_WIDTH = 2

export default {
  mixins: [CommonMixin],
  data() {
    return {
      query: null,
      imageConfig,
      // selectImage: 'http://tmp/M7kGYatZGhHgc7272672fd1cea43725802a4d8c397a9.jpg',
      // 选择的图片
      selectImage: '',
      tempFilePath: '',
      biaochitext: '尺寸',
      isCanvas: false,
      // 标注弹窗控制器
      calloutModel: false,
      // 标注自动获取焦点
      calloutFocus: false,
      calloutInputStyle: {
        borderRadius: '8rpx',
        height: '90rpx',
        padding: '0 24rpx'
      },
      // 文字备注
      remarkValue: '',
      remarkModel: false,
      // 备注自动获取焦点
      remarkFocus: false,
      modelValue: '',
      canvasImgWidth: 300,
      canvasImgHeight: 300,
      imgObj: {
        width: 300,
        height: 300,
        rotateWidth: 300,
        rotateHeight: 300
      },
      canvasBoxWidth: '750rpx',
      canvasBoxHeight: 'auto',
      // canvasBoxWidth: '100%',
      // canvasBoxHeight: 'auto',
      movableHeight: '100vh',
      start: {},
      end: {},
      ctx: null,
      canvas: null,
      canvasObj: null,
      paintingRecord: [], // 绘画记录
      currentPaintingIndex: 0, // 当前绘画记录下标
      flag: false,
      systemInfo2: {}, // 系统信息
      clickedIndex: -1, // 点击选中的内容下标
      originOssKey: '',
      colorList: ['yellow', 'red', 'blue'],
      selected: 'yellow',
      moveIndex: -1,
      moveItem: null,
      imgScale: 1, // 图片宽高比例
      rotateCount: 0, // 旋转次数，每次90度
      isCanvasing: false, // 是否缩放
      scaleValue: 1,
      scale: 1,
      movableX: 0,
      movableY: 0
    }
  },
  computed: {
    popupShow() {
      const systemInfo = uni.getSystemInfoSync()
      return (this.calloutModel || this.remarkModel) && systemInfo?.platform === 'devtools'
    },
    callbackName() {
      return this.query?.callbackName || 'takephotoMarkCallback'
    }
  },
  methods: {
    // 初始化canvas容器
    initCanvasBox() {
      this.initMovableBox()
      return new Promise(async (resolve) => {
        wx.createSelectorQuery()
          .select('#canvas') // 在 WXML 中填入的 id
          .fields({ node: true, size: true })
          .exec((res) => {
            // Canvas 对象
            const canvas = res[0].node
            // Canvas 画布的实际绘制宽高
            const renderWidth = res[0].width
            const renderHeight = res[0].height
            // Canvas 绘制上下文
            const ctx = canvas.getContext('2d')
            this.ctx = ctx
            this.canvas = canvas
            // 初始化画布大小
            const dpr = this.systemInfo2.pixelRatio
            canvas.width = renderWidth * dpr
            canvas.height = renderHeight * dpr
            ctx.scale(dpr, dpr)
          })
        wx.createSelectorQuery()
          .select('#canvasBg') // 在 WXML 中填入的 id
          .fields({ node: true, size: true })
          .exec((res) => {
            // Canvas 对象
            const canvas = res[0].node
            // Canvas 画布的实际绘制宽高
            const renderWidth = res[0].width
            const renderHeight = res[0].height
            // Canvas 绘制上下文
            const ctx = canvas.getContext('2d')
            this.ctxBg = ctx
            this.canvasBg = canvas
            // 初始化画布大小
            const dpr = this.systemInfo2.pixelRatio
            canvas.width = renderWidth * dpr
            canvas.height = renderHeight * dpr
            ctx.scale(dpr, dpr)
          })

        const canvasBox = await this.$u.getRect('#canvas-box')
        uni.getImageInfo({
          src: this.tempFilePath,
          success: async (res2) => {
            this.isCanvas = true
            // 算出图片比例
            this.imgScale = res2.width / res2.height
            const { windowHeight } = this.systemInfo2
            let _canvasImgWidth = canvasBox.width
            let _canvasImgHeight = canvasBox.width / this.imgScale
            const footerHeight = uni.upx2px(400)
            if (_canvasImgHeight > windowHeight - footerHeight) {
              _canvasImgHeight = windowHeight - footerHeight
              _canvasImgWidth = _canvasImgHeight * this.imgScale
            }
            this.imgObj.width = _canvasImgWidth
            this.imgObj.height = _canvasImgHeight
            this.imgObj.rotateHeight = canvasBox.width
            this.imgObj.rotateWidth = this.imgObj.rotateHeight * this.imgScale
            if (this.imgObj.rotateWidth > windowHeight - footerHeight) {
              this.imgObj.rotateWidth = windowHeight - footerHeight
              this.imgObj.rotateHeight = this.imgObj.rotateWidth / this.imgScale
            }
            // 设置画布宽高
            this.canvasImgWidth = _canvasImgWidth
            this.canvasImgHeight = _canvasImgHeight
            this.canvasBoxWidth = _canvasImgWidth + 'px'
            this.canvasBoxHeight = _canvasImgHeight + 'px'
            this.movableX = this.getMovableX()
            // 创建画布对象
            await this.draw()
            resolve()
          }
        })
      })
    },
    chooseImage(type) {
      uni.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sourceType: [type],
        camera: 'back',
        success: async (res) => {
          if (res.errMsg !== 'chooseMedia:ok') {
            this.$Toast(res.errMsg)
            return
          }
          const tempFiles = res?.tempFiles || [{}]
          const tempFilePath = tempFiles[0]?.tempFilePath
          this.tempFilePath = tempFilePath
          if (!tempFilePath) {
            this.$Toast('图片选择或拍照失败，请重试')
            return
          }
          const tempBase64 = wx.getFileSystemManager().readFileSync(tempFilePath, 'base64')
          this.selectImage = 'data:image/png;base64,' + tempBase64
          // this.selectImage = tempFiles[0]?.tempFilePath
          await asyncdDelay(100)
          await this.initCanvasBox()
          this.rePainting('init')
        },
        fail: (error) => {
          console.error('chooseImage', error)
        }
      })
    },
    drawDate() {
      // this.ctx.beginPath()
      this.ctx.save()
      this.ctx.font = '14px Arial'
      this.ctx.fillStyle = 'rgb(255, 255, 255)'
      this.ctx.shadowBlur = 2
      this.ctx.shadowColor = 'black'
      this.ctx.textBaseline = 'middle'
      const dateText = formatDate(Date.now(), 'yyyy-MM-dd HH:mm:ss')
      const metrics = this.ctx.measureText(dateText)
      const textWidth = metrics.width
      this.ctx.fillText(
        dateText,
        this.canvas.width / this.systemInfo2.pixelRatio - textWidth - 10,
        this.canvas.height / this.systemInfo2.pixelRatio - 20
      )
      this.ctx.restore()
      // this.ctx.draw()
      // await new Promise((r) => setTimeout(r, 1000))
    },
    // 创建画布
    draw() {
      return new Promise((resolve) => {
        wx.createSelectorQuery()
          .select('#canvas') // 在 WXML 中填入的 id
          .fields({ node: true, size: true })
          .exec(async (res) => {
            const canvas = res[0].node
            const ctx = canvas.getContext('2d')
            this.ctx = ctx
            const dpr = this.systemInfo2.pixelRatio
            canvas.width = this.canvasImgWidth * dpr
            canvas.height = this.canvasImgHeight * dpr
            ctx.scale(dpr, dpr)
            const canvasObj = await this.$u.getRect('#canvas-box')
            this.canvasObj = canvasObj
            resolve()
          })
        wx.createSelectorQuery()
          .select('#canvasBg') // 在 WXML 中填入的 id
          .fields({ node: true, size: true })
          .exec(async (res) => {
            const canvas = res[0].node
            const ctx = canvas.getContext('2d')
            this.ctxBg = ctx
            const dpr = this.systemInfo2.pixelRatio
            canvas.width = this.canvasImgWidth * dpr
            canvas.height = this.canvasImgHeight * dpr
            ctx.scale(dpr, dpr)
          })
      })
    },
    // 开始绘画
    async touchstart(e) {
      if (this.isCanvasing) {
        return
      }
      if (e.touches.length === 2) {
        this.isCanvasing = true
        return
      }
      this.modelValue = ''
      this.remarkValue = ''

      const canvasRect = await getBoundingClientRect('#canvas')
      const currentTouche = e.touches[0]
      const pageX = ((currentTouche.pageX || currentTouche.x) - canvasRect.left) / this.scale
      const pageY = ((currentTouche.pageY || currentTouche.y) - canvasRect.top) / this.scale
      const start = { x: pageX, y: pageY }
      this.start = start
      this.moveIndex = this.getClickedIndex(this.start.x, this.start.y)
      if (this.moveIndex === -1) {
        this.moveItem = null
        this.currentPaintingIndex = this.paintingRecord.length
        this.paintingRecord[this.currentPaintingIndex] = {}
      } else {
        this.currentPaintingIndex = this.moveIndex
        this.moveItem = deepClone(this.paintingRecord[this.currentPaintingIndex])
      }
      this.end = {}
      this.flag = true
    },
    async touchmove(e) {
      if (this.isCanvasing) {
        return
      }
      const canvasRect = await getBoundingClientRect('#canvas')
      const currentTouche = e.touches[0]
      const pageX = ((currentTouche.pageX || currentTouche.x) - canvasRect.left) / this.scale
      const pageY = ((currentTouche.pageY || currentTouche.y) - canvasRect.top) / this.scale
      const start = this.start
      const end = this.windowToCanvas(this.canvasObj, pageX, pageY)
      this.end = end
      if (this.flag) {
        const distance = this.euclideanDistance(start.x, start.y, end.x, end.y)
        if (distance < 10) {
          this.end = {}
          return
        }
        if (this.moveIndex === -1) {
          // 新增标注
          this.paintingCallout(start, end, true)
        } else {
          // 移动标注
          const moveX = end.x - start.x
          const moveY = end.y - start.y
          if (this.moveItem.type === 'callout') {
            const newStart = {
              x: this.moveItem.line.start.x + moveX,
              y: this.moveItem.line.start.y + moveY
            }
            const newEnd = {
              x: this.moveItem.line.end.x + moveX,
              y: this.moveItem.line.end.y + moveY
            }
            this.paintingCallout(newStart, newEnd, false)
          } else if (this.moveItem.type === 'remark') {
            const x = this.moveItem.remarkText.x + moveX
            const y = this.moveItem.remarkText.y + moveY
            this.paintingRecord[this.currentPaintingIndex].remarkText.x = x
            this.paintingRecord[this.currentPaintingIndex].remarkText.y = y
            this.rePainting()
          }
        }
      }
    },
    // 计算欧式距离
    euclideanDistance(x1, y1, x2, y2) {
      const dx = x2 - x1
      const dy = y2 - y1
      return Math.sqrt(dx * dx + dy * dy)
    },
    touchend() {
      if (this.isCanvasing) {
        return
      }
      if (!this.flag) {
        return
      }
      if (JSON.stringify(this.end) === '{}') {
        if (this.getClickedIndex(this.start.x, this.start.y) === -1) {
          this.showPromptRemark()
        }
        this.flag = false
        return
      } else {
        const distance = this.euclideanDistance(this.start.x, this.start.y, this.end.x, this.end.y)
        if (distance < 10) {
          this.end = {}
          if (this.getClickedIndex(this.start.x, this.start.y) === -1) {
            this.showPromptRemark()
          }
          this.flag = false
          return
        }
      }
      this.clearClick()
      this.rePainting()
      // this.paintingCallout(this.start, this.end, true)
      if (this.moveIndex === -1) {
        this.calloutModel = true
        setTimeout(() => {
          this.calloutFocus = true
        })
      }

      this.flag = false
    },
    // 绘制图片
    drawImageCustom(type) {
      return new Promise(async (resolve) => {
        const canvas = type === 'saveImage' ? this.canvas : this.canvasBg
        const ctx = type === 'saveImage' ? this.ctx : this.ctxBg
        const image = canvas.createImage()
        image.onload = () => {
          // 计算新的宽高（旋转后）
          let newWidth = this.imgObj.width
          let newHeight = this.imgObj.height
          if (this.rotateCount % 2 === 1) {
            newWidth = this.imgObj.rotateWidth
            newHeight = this.imgObj.rotateHeight
          }
          const dpr = this.systemInfo2.pixelRatio

          // 重新设置画布宽高
          if (this.rotateCount % 2 === 1) {
            this.canvasImgWidth = newHeight
            this.canvasImgHeight = newWidth
            this.canvasBoxWidth = newHeight + 'px'
            this.canvasBoxHeight = newWidth + 'px'

            this.canvasBg.width = newHeight * dpr
            this.canvasBg.height = newWidth * dpr
            this.canvas.width = newHeight * dpr
            this.canvas.height = newWidth * dpr
          } else {
            this.canvasImgWidth = newWidth
            this.canvasImgHeight = newHeight
            this.canvasBoxWidth = newWidth + 'px'
            this.canvasBoxHeight = newHeight + 'px'

            this.canvasBg.width = newWidth * dpr
            this.canvasBg.height = newHeight * dpr
            this.canvas.width = newWidth * dpr
            this.canvas.height = newHeight * dpr
          }

          // 保存当前状态
          this.ctxBg.scale(dpr, dpr)
          this.ctxBg.save()
          this.ctx.scale(dpr, dpr)
          this.ctx.save()

          this.$nextTick(async () => {
            const canvasObj = await this.$u.getRect('#canvas-box')
            this.canvasObj = canvasObj
          })

          // 移动原点到中心点
          const centerX = this.canvasBg.width / dpr / 2
          const centerY = this.canvasBg.height / dpr / 2
          ctx.translate(centerX, centerY)

          // 根据旋转次数计算旋转角度
          const angle = (90 * this.rotateCount * Math.PI) / 180
          ctx.rotate(angle)
          ctx.drawImage(image, -newWidth / 2, -newHeight / 2, newWidth, newHeight)
          ctx.restore()
          resolve()
        }
        image.src = this.selectImage
      })
    },
    // 绘画标注
    paintingCallout(start, end, push = false) {
      const currentPath = {
        start,
        end
      }
      if (push) {
        this.paintingRecord[this.currentPaintingIndex] = {
          type: 'callout',
          line: {
            ...currentPath,
            lineWidth: LINE_WIDTH
          },
          color: this.selected,
          arrows: currentPath
        }
      } else {
        const findIndex = this.paintingRecord.findIndex((e) => e.type === 'callout' && e.clicked)
        this.paintingRecord[findIndex].line = deepClone(currentPath)
        this.paintingRecord[findIndex].arrows = deepClone(currentPath)
        this.paintingRecord[findIndex].text = {
          ...this.paintingRecord[findIndex].text,
          ...deepClone(currentPath)
        }
      }
      this.rePainting()
    },
    // 绘画备注
    paintingRemark(x, y, text) {
      const currentPath = { x, y, text }
      this.paintingRecord[this.currentPaintingIndex] = {
        type: 'remark',
        remarkText: currentPath
      }
      this.rePainting()
    },
    // 重新绘画
    async rePainting(type) {
      this.ctx.clearRect(0, 0, this.canvasImgWidth, this.canvasImgHeight)
      if (type) {
        this.ctxBg.clearRect(0, 0, this.canvasImgWidth, this.canvasImgHeight)
        await this.drawImageCustom(type)
      }
      if (this.query?.isDrawDate) {
        this.drawDate()
      }
      this.paintingRecord.forEach((item) => {
        if (item.type === 'callout') {
          if (item.clicked) {
            item.line.lineWidth = CLICKED_LINE_WIDTH
          } else {
            item.line.lineWidth = LINE_WIDTH
          }
          // item.line && this._line(item.line, item.color)
          item.arrows && this._arrows(item.arrows, item.clicked, item.color, item.line)
          item.text && this._sizeText(item.text, item.clicked, item.color)
        } else if (item.type === 'remark') {
          item.remarkText && this._remarkText({ ...item.remarkText }, item.clicked, item.color)
        }
      })
      uni.$emit(this.callbackName, {
        updateExtend: true,
        extend: this.getExtendData()
      })
    },
    // 画线
    _line({ start, end, lineWidth }, color) {
      this.ctx.lineWidth = lineWidth || LINE_WIDTH
      this.ctx.beginPath()
      if (color) {
        this.ctx.strokeStyle = color
      } else {
        this.ctx.fillStyle = this.selected
      }
      this.ctx.moveTo(start.x, start.y)
      this.ctx.lineTo(end.x, end.y)
      this.ctx.closePath()
      this.ctx.stroke()
    },
    // 画箭头
    _arrows({ start, end }, clicked, color, line) {
      const distanceX = end.x - start.x,
        distanceY = end.y - start.y
      const distance = Math.sqrt(distanceY * distanceY + distanceX * distanceX)
      // 箭头的尺寸
      // const distanceArrow = 7,
      //   sharpeArrow = 6
      const lineWidth = line.lineWidth || 7
      const distanceArrow = lineWidth === 7 ? 7 : 5,
        sharpeArrow = distanceArrow / 2 + 1

      // 先确定轴线与三角两个尖角点交汇坐标
      const arrowMoveTo = {
        x: start.x + (distanceArrow * distanceX) / distance,
        y: start.y + (distanceArrow * distanceY) / distance
      }
      const arrowLineTo = {
        x: end.x - (distanceArrow * distanceX) / distance,
        y: end.y - (distanceArrow * distanceY) / distance
      }
      // 4个对称点坐标
      const arrowTo1 = {
        x: arrowMoveTo.x - (sharpeArrow * distanceY) / distance,
        y: arrowMoveTo.y + (sharpeArrow * distanceX) / distance
      }
      const arrowTo2 = {
        x: arrowMoveTo.x + (sharpeArrow * distanceY) / distance,
        y: arrowMoveTo.y - (sharpeArrow * distanceX) / distance
      }
      const arrowTo3 = {
        x: arrowLineTo.x - (sharpeArrow * distanceY) / distance,
        y: arrowLineTo.y + (sharpeArrow * distanceX) / distance
      }
      const arrowTo4 = {
        x: arrowLineTo.x + (sharpeArrow * distanceY) / distance,
        y: arrowLineTo.y - (sharpeArrow * distanceX) / distance
      }

      /* 绘制一条粗点的作为底部描边 */
      this.ctx.lineWidth = line.lineWidth + 1 || 4
      this.ctx.beginPath()
      this.ctx.lineCap = 'round'
      this.ctx.lineJoin = 'round'
      this.ctx.strokeStyle = '#333'
      this.ctx.fillStyle = '#333'
      this.ctx.moveTo(start.x, start.y)
      // 两个起始对称点
      this.ctx.lineTo(arrowTo1.x, arrowTo1.y)
      // this.ctx.lineTo(arrowTo2.x, arrowTo2.y)
      this.ctx.moveTo(arrowTo2.x, arrowTo2.y)
      // 回到起始点
      this.ctx.lineTo(start.x, start.y)
      // 重复single的绘制
      this.ctx.lineTo(end.x, end.y)
      this.ctx.lineTo(arrowTo3.x, arrowTo3.y)
      this.ctx.moveTo(arrowTo4.x, arrowTo4.y)
      this.ctx.lineTo(end.x, end.y)
      this.ctx.closePath()
      this.ctx.stroke()
      // this.ctx.fill()

      /* 真实线条 */
      this.ctx.lineWidth = line.lineWidth || 2
      this.ctx.beginPath()
      this.ctx.lineCap = 'round'
      this.ctx.lineJoin = 'round'
      if (color) {
        this.ctx.strokeStyle = color
        this.ctx.fillStyle = color
      } else {
        this.ctx.strokeStyle = this.selected
        this.ctx.fillStyle = this.selected
      }
      this.ctx.moveTo(start.x, start.y)
      // 两个起始对称点
      this.ctx.lineTo(arrowTo1.x, arrowTo1.y)
      this.ctx.moveTo(arrowTo2.x, arrowTo2.y)
      // 回到起始点
      this.ctx.lineTo(start.x, start.y)
      // 重复single的绘制
      this.ctx.lineTo(end.x, end.y)
      this.ctx.lineTo(arrowTo3.x, arrowTo3.y)
      this.ctx.moveTo(arrowTo4.x, arrowTo4.y)
      this.ctx.lineTo(end.x, end.y)
      this.ctx.closePath()
      this.ctx.stroke()
      // this.ctx.fill()
      this.ctx.lineWidth = 1
    },
    // 画标尺文字
    _sizeText({ start, end, text }, clicked, color) {
      const x = (start.x + end.x) / 2
      const y = (start.y + end.y) / 2
      const tanVal = (end.x - start.x) / (end.y - start.y)
      let regVal = (Math.atan(tanVal) * 180) / Math.PI
      if (tanVal <= 0) {
        regVal = Math.abs(regVal) - 90
      } else {
        regVal = 90 - Math.abs(regVal)
      }
      this.ctx.save()
      this.ctx.beginPath()
      // this.ctx.fillStyle = clicked ? 'rgb(255, 0, 0)' : 'rgb(248, 231, 28)'
      if (color) {
        this.ctx.fillStyle = color
      } else {
        this.ctx.fillStyle = this.selected
      }
      this.ctx.shadowBlur = 1
      this.ctx.shadowColor = 'black'
      this.ctx.font = '14px STheiti, SimHei'
      this.ctx.textAlign = 'center'
      this.ctx.textBaseline = 'bottom'
      this.ctx.translate(x, y) // 将画布的原点移动到正中央
      this.ctx.rotate((Math.PI / 180) * regVal) // 弧度 = (Math.PI/180)*角度
      this.ctx.fillText(text, 0, -2)
      this.ctx.restore()
    },
    // 画备注文字
    _remarkText({ x, y, text }, clicked, color) {
      let _x = x
      let _y = y
      // 文字最大长度 超过就换行
      const textMaxLen = 10
      const textList = splitString(text, textMaxLen)
      // 文字大小
      const textSize = 14
      // 获取canvas宽度(px)
      const actualWidth = this.canvasImgWidth
      // 获取canvas高度(px)
      const actualHeight = this.canvasImgHeight
      const safeY = textList.length * textSize
      if (_y + safeY > actualHeight) {
        _y = _y - (_y + safeY - actualHeight)
      }
      this.ctx.beginPath()
      this.ctx.font = `${textSize}px Arial`
      // this.ctx.fillStyle = clicked ? 'rgb(255, 0, 0)' : 'rgb(248, 231, 28)'
      if (color) {
        this.ctx.fillStyle = color
      } else {
        this.ctx.fillStyle = this.selected
      }
      this.ctx.shadowBlur = 1
      this.ctx.shadowColor = 'black'
      this.ctx.textBaseline = 'middle'
      textList.forEach((item, index) => {
        // 安全坐标，防止超过画布之外
        const safeX = this.ctx.measureText(item).width
        if (_x + safeX > actualWidth) {
          _x = _x - (_x + safeX - actualWidth) - 20
        }
        const remarkEnd = _y + index * 20
        this.ctx.fillText(item, _x, remarkEnd)
      })
    },
    // 撤销
    historyBack() {
      const length = this.paintingRecord.length
      if (length > 0) {
        this.paintingRecord.length = length - 1
        this.rePainting()
      }
    },
    // 限制画线起点必须在画布内
    windowToCanvas(canvas, x, y) {
      const moveX = x,
        moveY = y
      const obj = { x, y }
      // start 结束的点必须在canvas 的长宽范围内
      if (moveX >= 0 && moveX <= canvas.width) {
        obj.x = moveX
      } else if (moveX < 0) {
        obj.x = 0
      } else if (moveX > canvas.width) {
        obj.x = canvas.width
      }
      if (moveY >= 0 && moveY <= canvas.height) {
        obj.y = moveY
      } else if (moveY < 0) {
        obj.y = 0
      } else if (moveY > canvas.height) {
        obj.y = canvas.height
      }
      // end 结束的点必须在canvas 的长宽范围内
      return obj
    },
    // 标注弹窗确认
    async handleCalloutModelConfirm() {
      if (!this.modelValue) {
        this.$Toast('请输入尺寸')
        return
      }
      this.calloutModel = false
      this.calloutFocus = false
      // 编辑标注
      if (this.clickedIndex !== -1) {
        this.paintingRecord[this.clickedIndex].text.text = this.modelValue
        this.rePainting()
      } else {
        this.biaochitext = this.modelValue
        this.modelValue = ''
        this.setSizeText()
      }
    },
    // 设置文字
    setSizeText() {
      const calloutText = {
        start: this.start,
        end: this.end,
        text: this.biaochitext
      }
      this.paintingRecord[this.currentPaintingIndex].text = calloutText
      this.rePainting()
    },
    // 标注弹窗取消
    handleCalloutModelClose() {
      if (this.clickedIndex === -1) {
        this.historyBack({ clearText: false })
      }
      this.biaochitext = ''
      this.modelValue = ''
      this.calloutModel = false
      this.calloutFocus = false
    },
    // 显示备注弹窗
    showPromptRemark() {
      if (!this.isCanvas) {
        return false
      }
      this.remarkValue = ''
      this.remarkModel = true
      setTimeout(() => {
        this.remarkFocus = true
      })
    },
    // 备注弹窗确认
    async handleRemarkModelConfirm() {
      if (!this.remarkValue) {
        this.$Toast('请输入描述')
        return
      }
      await this.buttonClickCollect('sale-tool-confirm', {
        start: this.start,
        remarkValue: this.remarkValue
      })

      if (this.clickedIndex !== -1) {
        this.paintingRecord[this.clickedIndex].remarkText.text = this.remarkValue
        this.rePainting()
      } else {
        this.paintingRemark(this.start.x, this.start.y, this.remarkValue)
      }
      this.remarkModel = false
      this.remarkFocus = false
    },
    // 备注弹窗取消
    handleRemarkModelClose() {
      this.remarkValue = ''
      this.remarkModel = false
      this.remarkFocus = false
      if (this.currentPaintingIndex === this.paintingRecord.length - 1 && !this.paintingRecord[this.currentPaintingIndex].type) {
        this.paintingRecord.pop()
      }
    },
    createImage() {
      if (!this.isCanvas) {
        return
      }
      this.$showLoading('正在生成图片')
      this.rePainting('saveImage')
      setTimeout(() => {
        this.saveImage()
      }, 1000)
    },
    getExtendData() {
      const extend = {
        paintingRecord: this.paintingRecord.map((item) => {
          const newItem = { ...item }
          delete newItem.clicked
          return newItem
        }),
        rotateCount: this.rotateCount,
        originOssKey: this.originOssKey
      }
      return {
        extend: JSON.stringify(extend)
      }
    },
    saveImage() {
      uni.canvasToTempFilePath(
        {
          canvas: this.canvas,
          width: this.canvas.width,
          height: this.canvas.height,
          destWidth: this.canvas.width,
          destHeight: this.canvas.height,
          fileType: 'png',
          success: async (res) => {
            if (this.query?.fromPage === 'measuring-book') {
              // 量尺本进入，则使用保存到量尺本的逻辑
              await checkOssToken()

              const [err, file] = await uploadImage({
                file: res.tempFilePath,
                dir: `sale-tool-frontend/files/measuring/${formatDate(Date.now(), 'yyyy-MM-dd')}/`
              })
              if (!err && file) {
                file.extend = this.getExtendData()
                const otherFile = { callbackName: this.callbackName, file, saveNow: true }
                uni.$emit(this.callbackName, otherFile)
                setTimeout(() => {
                  this.$back()
                }, 300)
              } else {
                this.$Toast('上传OSS失败')
                uni.$emit(this.callbackName, {
                  updateExtend: true,
                  extend: this.getExtendData(),
                  saveNow: true
                })
              }
            } else {
              this.saveImageToPhotosAlbum(res.tempFilePath)
            }
            this.$hideLoading()
          },
          fail: (err) => {
            this.$hideLoading()
            this.$Toast('保存失败！')
            console.error('canvasToTempFilePath err', err)
          }
        },
        this
      )
    },
    // 保存到相册
    saveImageToPhotosAlbum(filePath) {
      uni.saveImageToPhotosAlbum({
        filePath,
        success: () => {
          this.$Toast('已保存至手机相册')
          setTimeout(() => {
            this.clearAllRect()
          }, 200)
        },
        fail: (err) => {
          this.$Toast('保存失败！')
          console.error('saveImageToPhotosAlbum err', err)
        }
      })
    },
    // 清理所有痕迹进入下一个图片
    clearAllRect() {
      this.ctx.clearRect(0, 0, this.canvasImgWidth, this.canvasImgHeight)
      this.paintingRecord = []
      this.selectImage = ''
      this.tempFilePath = ''
      this.canvasBoxWidth = '100%'
      this.canvasBoxHeight = 'auto'
    },
    async setInitialTempFile() {
      if (!this.query?.tempFilePath) {
        return
      }
      uni.showLoading({ title: '加载中...', mask: true })
      this.tempFilePath = this.query.tempFilePath
      const tempBase64 = wx.getFileSystemManager().readFileSync(this.query.tempFilePath, 'base64')
      this.selectImage = 'data:image/png;base64,' + tempBase64
      // this.selectImage = tempFiles[0]?.tempFilePath
      await asyncdDelay(100)
      await this.initCanvasBox()
      if (this.query.isEdit) {
        const extend = uni.getStorageSync('takephotoMarkEdit')
        this.paintingRecord = extend.paintingRecord
        this.rotateCount = parseInt(extend.rotateCount || 0)
        this.originOssKey = extend.originOssKey
        this.rePainting('init')
      }
      uni.hideLoading()
    },
    // 清空点击选中状态
    clearClick() {
      this.clickedIndex = -1
      this.paintingRecord.forEach((item) => {
        item.clicked = false
      })
    },
    // 获取点击选中的标注
    getClickedIndex(mouseX, mouseY) {
      const oldClicked = this.paintingRecord.findIndex((item) => item.clicked)
      this.paintingRecord.forEach((item) => {
        item.clicked = false
      })
      const clickedList = []
      this.paintingRecord.forEach((item, index) => {
        if (item.type === 'callout') {
          const line = item.line
          let isOnText = false
          if (item.text) {
            isOnText = this.isPointOnText(line.start, line.end, item.text.text, { x: mouseX, y: mouseY })
          }
          const result = this.isPointOnLineSegment(line.start, line.end, { x: mouseX, y: mouseY })
          if (result.clicked || isOnText) {
            clickedList.push({
              index,
              isOnText,
              ...result
            })
          }
        } else if (item.type === 'remark') {
          const remarkText = item.remarkText
          const result = this.isPointOnRemark(remarkText.x, remarkText.y, remarkText.text, { x: mouseX, y: mouseY })
          if (result.clicked) {
            clickedList.push({
              index,
              ...result
            })
          }
        }
      })
      const clickedItem = clickedList.length ? clickedList.reduce((acc, curr) => (acc.number < curr.number ? acc : curr)) : null
      this.clickedIndex = clickedItem ? clickedItem.index : -1
      if (this.clickedIndex !== -1) {
        this.paintingRecord[this.clickedIndex].clicked = true
        // const lineWidth = this.paintingRecord[this.clickedIndex].line.lineWidth || 2

        if (this.paintingRecord[this.clickedIndex].type === 'callout') {
          this.paintingRecord[this.clickedIndex].line.lineWidth = 4
        }
      }
      this.rePainting()

      if (this.clickedIndex !== -1 && this.flag) {
        const clickedRecord = this.paintingRecord[this.clickedIndex]
        if (clickedRecord.type === 'callout' && clickedItem.isOnText) {
          this.modelValue = clickedRecord.text.text
          this.calloutModel = true
        } else if (clickedRecord.type === 'remark') {
          this.remarkValue = clickedRecord.remarkText.text
          this.remarkModel = true
        }
      }
      return this.clickedIndex !== -1 ? this.clickedIndex : oldClicked
    },
    // 判断点是否在线段上
    isPointOnLineSegment(start, end, point) {
      // 添加两端端点点击判断
      const distanceStartX = Math.abs(point.x - start.x)
      const distanceStartY = Math.abs(point.y - start.y)
      const distanceEndX = Math.abs(point.x - end.x)
      const distanceEndY = Math.abs(point.y - end.y)
      if (distanceStartX < 10 && distanceStartY < 10) {
        return {
          clicked: true,
          number: distanceStartX < distanceStartY ? distanceStartX : distanceStartY
        }
      }
      if (distanceEndX < 10 && distanceEndY < 10) {
        return {
          clicked: true,
          number: distanceEndX < distanceEndY ? distanceEndX : distanceEndY
        }
      }

      // 计算线段斜率
      const slope = (end.y - start.y) / (end.x - start.x)

      // 特殊情况：垂直线
      // 垂直或几乎垂直的线
      if (slope === Infinity || slope === -Infinity || Math.abs(end.x - start.x) < 15) {
        return {
          clicked:
            (point.x === start.x || Math.abs(point.x - start.x) < 20) &&
            point.y >= Math.min(start.y, end.y) &&
            point.y <= Math.max(start.y, end.y),
          number: Math.abs(point.x - start.x)
        }
      }
      // 横线或几乎全横的线
      if (slope === Infinity || slope === -Infinity || Math.abs(end.y - start.y) < 15) {
        return {
          clicked:
            (point.y === start.y || Math.abs(point.y - start.y) < 20) &&
            point.x >= Math.min(start.x, end.x) &&
            point.x <= Math.max(start.x, end.x),
          number: Math.abs(point.y - start.y)
        }
      }

      // 普通线段，计算直线方程并通过代入法判断
      const lineY = slope * (point.x - start.x) + start.y
      const epsilon = 15 * this.systemInfo2.pixelRatio // 定义一个误差范围，可根据实际情况调整
      return {
        clicked: Math.abs(lineY - point.y) < epsilon && point.x >= Math.min(start.x, end.x) && point.x <= Math.max(start.x, end.x),
        number: Math.abs(lineY - point.y)
      }
    },
    // 判断点击点是否在文字上
    isPointOnText(lineStart, lineEnd, text, clickPoint) {
      // 计算线段的中点
      const centerX = (lineStart.x + lineEnd.x) / 2
      const centerY = (lineStart.y + lineEnd.y) / 2

      // 添加中间点点击判断
      const distanceCenterX = Math.abs(clickPoint.x - centerX)
      const distanceCenterY = Math.abs(clickPoint.y - centerY)
      if (distanceCenterX < 10 && distanceCenterY < 10) {
        return true
      }

      const metrics = this.ctx.measureText(text)
      let textWidth = metrics.width
      const textHeight = 30
      textWidth = textWidth < 50 ? 50 : textWidth

      // 计算矩形的左右边界
      let leftBound = centerX - textWidth / 2
      let rightBound = centerX + textWidth / 2

      // 计算矩形的上下边界
      let topBound = centerY + textHeight / 2
      let bottomBound = centerY - textHeight / 2

      // 计算线的斜率
      const slope = (lineEnd.y - lineStart.y) / (lineEnd.x - lineStart.x)
      // 根据线的斜率调整文字边界
      if (Math.abs(slope) > 1) {
        // 竖直线
        topBound = centerY + textWidth / 2
        bottomBound = centerY - textWidth / 2

        // 计算矩形的左右边界
        leftBound = centerX - textHeight / 2
        rightBound = centerX + textHeight / 2
      }
      // 判断点击点的坐标是否在矩形范围内
      const isWithinHorizontalBounds = leftBound <= clickPoint.x && clickPoint.x <= rightBound
      const isWithinVerticalBounds = bottomBound <= clickPoint.y && clickPoint.y <= topBound

      // 如果点击点的坐标同时满足水平和垂直边界条件，则认为点击点在矩形范围内
      return isWithinHorizontalBounds && isWithinVerticalBounds
    },
    // 判断点击点是否在备注上
    isPointOnRemark(x, y, text, clickPoint) {
      const metrics = this.ctx.measureText(text)
      let textWidth = metrics.width
      const textHeight = 30
      textWidth = textWidth < 50 ? 50 : textWidth

      // 计算矩形的左右边界
      const leftBound = x - 10
      const rightBound = x + textWidth

      // 计算矩形的上下边界
      const topBound = y - textHeight / 2
      const bottomBound = y + textHeight / 2

      // 判断点击点的坐标是否在矩形范围内
      const isWithinHorizontalBounds = leftBound <= clickPoint.x && clickPoint.x <= rightBound
      const isWithinVerticalBounds = topBound <= clickPoint.y && clickPoint.y <= bottomBound

      return {
        clicked: isWithinHorizontalBounds && isWithinVerticalBounds,
        number: Math.abs(x - clickPoint.x) < Math.abs(y - clickPoint.y) ? Math.abs(x - clickPoint.x) : Math.abs(y - clickPoint.y)
      }
    },
    // 删除选中的标注
    handleDelete() {
      if (this.clickedIndex === -1) {
        return
      }
      this.paintingRecord.splice(this.clickedIndex, 1)
      this.rePainting()
      this.clickedIndex = -1
    },
    handleColor(color) {
      if (this.clickedIndex === -1) {
        this.selected = color
      } else {
        this.selected = color
        this.paintingRecord[this.clickedIndex].color = color
        this.rePainting()
      }
    },
    // 旋转画布
    async rotateBg() {
      if (this.paintingRecord.length) {
        Confirm({
          content: '旋转图片将清空已有标注，确认是否操作？',
          confirm: async () => {
            await this.doRotate()
            this.handleResetScale()
          }
        })
      } else {
        await this.doRotate()
        this.handleResetScale()
      }
    },
    async doRotate() {
      this.paintingRecord = []
      this.rotateCount += 1
      if (this.rotateCount % 4 === 0) {
        this.rotateCount = 0
      }
      await this.rePainting('init')
    },
    async initMovableBox() {
      const deleteBox = await this.$u.getRect('#deleteBox')
      const bottomHandle = await this.$u.getRect('#bottomHandle')
      this.movableHeight = `calc(100vh - (${deleteBox.bottom + bottomHandle.height}px))`
    },
    getMovableX() {
      let movableX = 0
      if (this.canvasImgWidth < this.systemInfo2.windowWidth) {
        movableX = (this.systemInfo2.windowWidth - this.canvasImgWidth) / 2
      }
      return movableX
    },
    handleResetScale() {
      this.isCanvasing = true
      this.scaleValue = 1.1
      this.movableX = 0.1
      this.movableY = 0.1
      this.$nextTick(async () => {
        this.scaleValue = 1
        this.movableX = this.getMovableX()
        this.movableY = 0
        await asyncdDelay(100)
        this.isCanvasing = false
      })
    },
    handleScale() {
      this.isCanvasing = !this.isCanvasing
    },
    handleScaleChange(event) {
      this.scale = event.detail.scale
    }
  },
  async onLoad(query) {
    this.query = query
    this.systemInfo2 = wx.getSystemInfoSync()
    this.setInitialTempFile()
    // 调试用
    // await asyncdDelay(100)
    // this.initCanvasBox()
  }
}
</script>
<style lang="scss" scoped>
.pages-business__measur-container {
  width: 100vw;
  height: 100vh;
  background-color: #fff;
  .select-content {
    .select-foot {
      padding: 200rpx 24rpx 0;
    }
    .select-button {
      height: 90rpx;
      line-height: 90rpx;
      background: linear-gradient(90deg, #608dff 0%, #4367ff 100%);
      border-radius: 999rpx;
      font-size: 32rpx;
      font-weight: 400;
      color: #ffffff;
      &.album {
        background: linear-gradient(90deg, #17c1e4 0%, #1eb9d8 100%);
        margin-top: 36rpx;
      }
    }
  }
  .uploadSection__input {
    color: transparent;
    opacity: 0;
    width: 100%;
    position: absolute;
    left: 0;
    top: 0;
  }
  .image {
    position: relative;
  }
  .image img {
    max-width: 100%;
    max-height: 70vh;
  }
  .cavasImg {
    opacity: 0;
    transition: opacity 1s;
    margin: auto;
  }
  .imageShow {
    opacity: 1 !important;
  }
  .topHandle {
    justify-content: space-between;
    .save {
      text-align: right;
      .cube-btn {
        padding: 5px 10px;
        border-radius: 5px;
      }
    }
    .iconfont {
      color: #fff;
      font-size: 35px;
      /* margin-right: 15px; */
    }
  }
  .canvas-bottom-handle {
    position: absolute;
    height: 146rpx;
    box-sizing: border-box;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 24rpx;
    background-color: #fff;
    .canvas-button {
      border-radius: 99px;
      font-size: 36rpx;
      font-weight: 400;
      color: #ffffff;
      height: 98rpx;
      line-height: 98rpx;
      text-align: center;
      &.back {
        background-color: #1eb9d8;
      }
      &.confirm {
        background-color: #1677ff;
      }
    }
  }
  .topHandledisabled {
    color: rgb(193, 193, 193) !important;
  }
  .canvas-main {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    margin: auto;
    z-index: 99;
  }
  .canvas-mainTop {
    top: 45px;
  }
  .saveEndImage {
    width: 100%;
  }
  .wxSaveImgPopup {
    img {
      width: auto;
      /* height: 400px; */
      display: block;
      margin: 0 auto;
      // pointer-event: none;
      -webkit-user-select: none;
      -moz-user-select: none;
      user-select: none;
    }
  }

  .buttonGroup {
    width: 250px;
    margin: 0 auto;
    position: relative;
    top: 10px;
    display: flex;
    justify-content: space-between;
  }
  .next-but {
    display: inline-block;
    max-width: 100px;
    height: 30px;
    line-height: 30px;
    border-radius: 5px;
    padding: 0;
  }
}
.canvas-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
  background: rgba(0, 0, 0, 0.3);
}
.canvas-bg,
.canvas-callout {
  position: absolute;
  top: 0;
  left: 0;
}
.move-postion {
  position: absolute;
  left: -200% !important;
}
.callout__popup-content {
  padding-top: 40rpx;
  .title {
    font-size: 36rpx;
    font-weight: 500;
    color: #333333;
    line-height: 50rpx;
    text-align: center;
  }
  .input-box {
    padding: 40rpx 24rpx 0;
    width: 560rpx;
  }
  .text-btn-group {
    margin-top: 60rpx;
    border-top: 1rpx solid #e5e5e5;
    height: 98rpx;
  }
  .text-btn {
    font-size: 36rpx;
    font-weight: 400;
    color: #1677ff;
    height: 98rpx;
    line-height: 98rpx;
    text-align: center;
    &:last-child {
      border-left: 1rpx solid #e5e5e5;
    }
    .confirm {
      font-weight: 600;
    }
  }
}
.delete-box {
  // position: absolute;
  // top: 0;
  // left: 0;
  // z-index: 1010;
  width: 100%;
  height: 80rpx;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
}
.color-box {
  width: 50rpx;
  height: 50rpx;
  border-radius: 50%;
  border: 4rpx solid #fff;
  &.yellow {
    background: yellow;
  }
  &.red {
    background: red;
  }
  &.blue {
    background: blue;
  }
  &-active {
    border-color: #4a7df7;
  }
}
.scale-done {
  position: absolute;
  z-index: 999;
  bottom: 100rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 180rpx;
}
</style>
