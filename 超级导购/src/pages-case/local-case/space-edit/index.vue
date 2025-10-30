<template>
  <view class="safe-padding-bottom">
    <!-- 案例空间（详情介绍） -->
    <text class="op-font-24 op-color-999" v-if="form.localCaseSpaceCmdList.length === 0">暂未添加空间...</text>
    <view v-if="form.localCaseSpaceCmdList.length">
      <view v-for="(item, index) in form.localCaseSpaceCmdList" :key="index">
        <sl-card>
          <view slot="title" class="op-flex" style="padding-left: 0; font-weight: 550">
            <view>{{ item.caseName }}（{{ item.spaceImgList.length }}）</view>
          </view>
          <view slot="right">
            <view class="op-flex op-flex-xy-center op-color-999">
              <view class="wrap-btn" style="display: flex; margin-right: 6rpx">
                <sl-icon
                  name="icon-shanchu2"
                  size="20px"
                  color="#333"
                  :customStyle="{ marginLeft: '6px' }"
                  @click="deleteSpaceObj(index)"
                ></sl-icon>
                <sl-icon
                  name="icon-shangyi"
                  size="20px"
                  color="#333"
                  :customStyle="{ marginLeft: '6px' }"
                  @click="moveUp(index)"
                  v-if="index > 0"
                ></sl-icon>
                <sl-icon
                  name="icon-xiayi"
                  size="20px"
                  color="#333"
                  :customStyle="{ marginLeft: '6px' }"
                  @click="moveDown(index)"
                  v-if="index < form.localCaseSpaceCmdList.length - 1"
                ></sl-icon>
              </view>
            </view>
          </view>
          <view slot="content" class="op-p-lg">
            <template>
              <view>
                <sl-upload
                  v-model="form.localCaseSpaceCmdList[index].spaceImgList"
                  @on-uploaded="handleCoverImg"
                  :maxSize="10 * 1024 * 1024"
                  tipsText="单张图片大小不能大于10M"
                ></sl-upload>
                <view class="op-m-t-lg op-p-r-lg">
                  <u--textarea v-model="form.localCaseSpaceCmdList[index].remark" placeholder="良好的空间介绍能让案例更丰富"></u--textarea>
                </view>
              </view>
            </template>
          </view>
        </sl-card>
      </view>
    </view>

    <view class="op-bg-fff"></view>
    <!-- fixed 底部操作面板 & 占位元素 -->
    <view style="height: 128rpx"></view>
    <div class="fix-panel uni-app--maxwidth safe-padding-bottom">
      <div class="op-p-lg op-flex">
        <div class="op-flex-1 op-m-r-base">
          <u-button
            type="primary"
            size="small"
            shape="circle"
            @click="
              () => {
                addSpace.show = true
                disabledScroll = true
              }
            "
          >
            添加空间
          </u-button>
        </div>
        <div class="op-flex-1">
          <u-button type="primary" size="small" shape="circle" @click="handleSubmit">保存空间</u-button>
        </div>
      </div>
    </div>

    <!-- 添加空间 -->
    <!-- 添加空间 -->
    <u-popup
      :show="addSpace.show"
      zIndex="99999"
      mode="bottom"
      closeable
      @close="
        () => {
          addSpace.show = false
          disabledScroll = false
        }
      "
    >
      <view>
        <view class="op-font-lg op-color-333 op-p-lg op-m-b-base op-text-center">选择添加空间</view>
        <view class="op-flex op-p-base">
          <u-checkbox-group v-model="allCheck">
            <u-checkbox
              activeColor="#3D7FFF"
              :customStyle="{ marginLeft: '9px' }"
              size="13"
              name="all"
              label="全选"
              @change="addSpaceCheckAll"
            ></u-checkbox>
          </u-checkbox-group>
        </view>
        <view class="tags-list op-flex-xy-center op-flex-between op-flex-wrap op-p-lg">
          <view
            class="item op-font-sm op-color-666 op-m-y-base"
            v-for="(t, i) in addSpace.list"
            :class="[!!addSpace.checkedList.some((x) => x.name === t.name) && 'active']"
            @click="toggleAddSpaseTags(t)"
            :key="i"
          >
            {{ t.name }}
          </view>
          <!-- 用来占位的 -->
          <view class="item hide" v-for="otherItem in getFlexPerchLength(addSpace.length, 4)" :key="otherItem"></view>
        </view>
        <div class="op-p-lg op-flex">
          <div class="op-flex-1 op-m-r-lg">
            <u-button
              type="primary"
              size="small"
              shape="circle"
              :plain="true"
              :hairline="true"
              @click="
                () => {
                  addSpace.show = false
                  disabledScroll = false
                }
              "
            >
              取消
            </u-button>
          </div>
          <div class="op-flex-1">
            <u-button type="primary" size="small" shape="circle" @click="addSpaceSubmit">确定添加</u-button>
          </div>
        </div>
      </view>
    </u-popup>
  </view>
</template>
<script>
import { Confirm } from '@/utils/dialog'
import { deepClone, getFlexPerchLength, handlePath } from '@/utils/tools'
import { IMAGE_SUFFIX } from '@/utils/_var'
import { huxing, kongjian, fengge, menbanfenlei, remenxiaoqu, buju, sexi } from '@/pages-case/static/tagsData'
import formData from '@/pages-case/static/formData'

export default {
  components: {},
  data() {
    return {
      spaceCmdList: [],
      localCaseSpaceCmdListDeletedList: [],

      caseId: '',
      callback: 'localCaseRefresh',
      loading: '',
      // 是否禁止滚动
      disabledScroll: false,
      // 是否展示引用来源按钮
      hideRequireBtn: false,
      showSelectCaseRequired: false,
      selectCaseRequiredList: [
        { name: '精品案例', key: 'choose-case', fn: 'selectCase' },
        { name: '总部展厅', key: 'choose-template-case', fn: 'selectTemplateCase' }
      ],
      showUpload: {
        cityAddress: false,
        addSpace: false,
        uploadCoverImg: false,
        uploadVideo: false,
        houseTypeImageList: false,
        realImageList: false
      },
      brandCategoryList: [], // 专业能力
      // 表单数据
      form: deepClone(formData),
      isChanged: false,
      copyFormData: JSON.stringify(formData),
      shareShop: false,
      shareShopListShowMore: false,
      spaceListCurrent: 0,
      addSpace: {
        show: false,
        list: kongjian,
        checkedList: []
      },
      addTags: {
        huxing,
        brand: [],
        kongjian,
        fengge,
        // mianji,
        menbanfenlei,
        buju,
        remenxiaoqu,
        sexi,

        filterTxt: '',
        show: false,
        list: [],
        name: '',
        type: ''
        // diyTagShow: false, // 添加自定义标签
        // txt: '' // 自定义标签名称
      },
      editSpaceName: {
        txt: '',
        index: 0,
        show: false
      },
      // 是否允许共享
      sharedPermission: false,
      allCheck: [] // 全选
    }
  },
  watch: {
    // 控制页面滚动效果 比用class效果更好 不会导致top置顶问题
    disabledScroll: {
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
  methods: {
    handlePath(src, type) {
      let pro = false
      if (['MATERIAL', 'HAO_WU', 'CMS_BRAND_CULTURE', 'DESIGN_CASE', 'TEMPLATE_CASE'].includes(type)) {
        pro = true
      }
      return handlePath(src, 720, pro)
    },
    setUploadClick(refName) {
      try {
        this.showUpload[refName] = true
        this.$refs[refName].startUpload()
      } catch (e) {
        console.log(e)
      }
    },
    /* 上移 */
    moveUp(index) {
      const spaceList = this.form.localCaseSpaceCmdList[index]
      this.$set(this.form.localCaseSpaceCmdList, index, this.form.localCaseSpaceCmdList[index - 1])
      this.$set(this.form.localCaseSpaceCmdList, index - 1, spaceList)
      this.form.localCaseSpaceCmdList.forEach((item, index) => {
        item.sort = index + 1
      })
    },
    /* 下移 */
    moveDown(index) {
      const spaceList = this.form.localCaseSpaceCmdList[index]
      this.$set(this.form.localCaseSpaceCmdList, index, this.form.localCaseSpaceCmdList[index + 1])
      this.$set(this.form.localCaseSpaceCmdList, index + 1, spaceList)
      this.form.localCaseSpaceCmdList.forEach((item, index) => {
        item.sort = index + 1
      })
    },

    getFlexPerchLength,

    // 点击激活空间
    spaceListCurrentChange(item) {
      this.spaceListCurrent = item.index
    },
    // 删除当前激活空间
    deleteSpaceObj(index) {
      Confirm({
        title: '提示',
        content: '您确定要删除此空间吗？',
        confirm: () => {
          if (this.form.localCaseSpaceCmdList[index].id) {
            // 已保存的空间使用软删除
            this.form.localCaseSpaceCmdList[index].status = 1
            const [removeItem] = this.form.localCaseSpaceCmdList.splice(index, 1)
            this.localCaseSpaceCmdListDeletedList.push(removeItem)
          } else {
            this.form.localCaseSpaceCmdList.splice(index, 1)
          }
          this.spaceListCurrent = 0
        }
      })
    },
    // 空间二次确认弹窗选择
    toggleAddSpaseTags(spaceItem) {
      const checkedList = this.addSpace.checkedList
      const i = checkedList.findIndex((x) => x.name === spaceItem.name)
      if (i > -1) {
        checkedList.splice(i, 1)
      } else {
        checkedList.push(spaceItem)
      }
    },
    // 空间二次确认弹窗全选
    addSpaceCheckAll(val) {
      if (val) {
        this.addSpace.checkedList = kongjian.filter((x) => !this.form.localFlagVoList.some((y) => y.id === x.code))
      } else {
        this.addSpace.checkedList = []
      }
    },

    // 空间二次确认弹窗确认
    addSpaceSubmit() {
      this.addSpace.show = false
      this.disabledScroll = false
      const checkedList = this.addSpace.checkedList
      checkedList.forEach((item) => {
        this.addSpaceObj(item)
      })
    },
    // 将空间二次确认弹窗数据添加到 this.form.localCaseSpaceCmdList
    addSpaceObj(spaceItem = null) {
      this.showUpload.addSpace = true
      const localCaseSpaceCmdList = this.$deepClone(this.form?.localCaseSpaceCmdList || [])
      const caseName = spaceItem?.name

      // 判断相同空间数量 目前只有名称判断 如果以后放开修改名称会有问题
      const isMaxLength = localCaseSpaceCmdList.reduce((prev, next) => {
        if (next.caseName.includes(caseName)) {
          prev = prev + 1
        }
        return prev
      }, 0)
      if (isMaxLength >= 3) {
        this.$Toast('相同空间最多只能添加三个')
        return
      }

      // 添加空间
      localCaseSpaceCmdList.push({
        id: '',
        // 空间名称 ps: 空间就是一个案例/与案例是父子关系
        // caseName: caseName + (isMaxLength === 0 ? '' : isMaxLength),
        caseName: caseName,
        // 空间图
        spaceImgList: [],
        // 空间简介
        remark: '',
        // 状态 0使用 1删除
        status: 0,
        // 排序: 小在前
        sort: this.form.localCaseSpaceCmdList.length + 1
      })

      this.form.localCaseSpaceCmdList = localCaseSpaceCmdList
    },

    // 提交/预览时重新计算面积、空间标签。
    handleParams() {},

    // 空间上传的第一张图片作为封面
    handleCoverImg(list) {
      if (!this.form.coverImg) {
        const item = list && list.length && list[0]
        if (!item || !item.suffix) {
          return false
        }
        // 2023-5-19 不知道为什么以前上传是不会有.的，最近变成了.开头例如 .jpg
        if (item.suffix.indexOf('.') === 0) {
          const suffix = item.suffix.split('.')[1]
          if (!IMAGE_SUFFIX.includes(suffix.toUpperCase())) {
            return false
          }
        } else if (!IMAGE_SUFFIX.includes(item.suffix.toUpperCase())) {
          return false
        }
        if (item.ossKey) {
          this.form.coverImg = item.ossKey
        } else {
          this.form.coverImg = item.path
        }
        this.showUpload.uploadCoverImg = true
      }
    },

    // 保存空间
    async handleSubmit() {
      uni.$emit('chooseSpaceCallback', this.form.localCaseSpaceCmdList)
      this.$nextTick(function () {
        this.$back()
      })
    },

    async onLoad(options) {
      this.form.localCaseSpaceCmdList = JSON.parse(decodeURIComponent(options?.localCaseSpaceCmdList))

      // this.getCaseTags() // 获取标签
      uni.$on('selectShareShopCallback', this.selectShareShopCallback)
      uni.$on('chooseCaseCallback', this.selectCaseCallback)
      uni.$on('chooseTemplateCaseCallback', this.selectCaseCallback)
      uni.$on('selectGongyiCailiaoCodeCallback', this.selectGongyiCailiaoCodeCallback)
    },
    onUnload() {
      uni.$off('selectShareShopCallback', this.selectShareShopCallback)
      uni.$off('chooseCaseCallback', this.selectCaseCallback)
      uni.$off('chooseTemplateCaseCallback', this.selectCaseCallback)
      uni.$off('selectGongyiCailiaoCodeCallback', this.selectGongyiCailiaoCodeCallback)
    }
  }
}
</script>
<style lang="scss" scoped>
.disabled-opacity {
  opacity: 0.5;
}
.fix-panel {
  z-index: 9999;
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f5f5f5;
}
.tags-list {
  .item {
    // 48 = 3 * 16 间距16rpx
    width: calc((100% - 48rpx) / 4);
    height: 50rpx;
    line-height: 50rpx;
    border-radius: 999rpx;
    // border: 1rpx solid #ddd;
    text-align: center;
    &.active {
      color: #f1f3f5;
      background-color: #4367ff;
      // border: 1rpx solid #4367ff;
    }
    &.disabled {
      color: #999;
      background-color: #ddd;
      border: 1rpx solid #ddd;
    }
    &.hide {
      border: none;
      background-color: transparent;
    }
  }
}
.brand-list {
  .item {
    // 48 = 3 * 16 间距16rpx
    width: calc((100% - 48rpx) / 4);
    margin-left: 12rpx;
    height: 50rpx;
    line-height: 50rpx;
    border-radius: 999rpx;
    // border: 1rpx solid #ddd;
    text-align: center;
    &.active {
      color: #f1f3f5;
      background-color: #4367ff;
      // border: 1rpx solid #4367ff;
    }
  }
}
.valid_message {
  color: red;
  font-size: 24rpx;
}
.delete-space {
  position: relative;
  top: -20px;
  left: -20px;
}
</style>
