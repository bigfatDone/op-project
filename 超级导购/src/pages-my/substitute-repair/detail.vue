<template>
  <view class="card op-bg-fff op-color-999">
    <view class="card-content op-bg-fff">
      <u-collapse accordion :border="false" :head-style="headStyle" :body-style="bodyStyle" :item-style="itemStyle">
        <u-collapse-item
          :title="collapse.productList && collapse.productList.length ? '标准品报修' : '定制品报修'"
          v-for="(collapse, collapseIndex) in collapseList"
          :key="collapse.id"
          :border="false"
        >
          <u-form :model="collapse" ref="form1" :labelWidth="80" :labelStyle="labelStyle">
            <u-form-item
              :label="cell.title"
              v-for="(cell, index) in dealServiceCellConfigList(collapse, serviceCellConfigList)"
              :key="cell.title"
              :borderBottom="index !== dealServiceCellConfigList(collapse, serviceCellConfigList).length - 1 ? true : false"
              :required="type !== 'view' && cell.required"
            >
              <template v-if="cell.key == 'sex'">
                <view class="op-text-right">
                  <view style="display: inline-block">
                    <u-radio-group
                      :value="collapse[cell.key]"
                      :disabled="type === 'view'"
                      @change="(e) => groupChange(e, collapse, collapseIndex, cell.key)"
                    >
                      <view class="op-p-r-20">
                        <u-radio name="female" label="女士"></u-radio>
                      </view>
                      <u-radio name="male" label="男士"></u-radio>
                    </u-radio-group>
                  </view>
                </view>
              </template>
              <template v-else-if="cell.key == 'brand' || cell.key == 'category'">
                <span class="op-text-right">{{ dealBrandCategory(cell.key, collapse) }}</span>
              </template>
              <template v-else-if="cell.key == 'problemDesc'">
                <descComponents
                  :category="collapse.category"
                  :type="type"
                  :info="collapse[cell.key]"
                  @confirmDesc="(e) => groupChange(e, collapse, collapseIndex, cell.key, false)"
                ></descComponents>
              </template>
              <template v-else-if="cell.key == 'purchaseRegionName'">
                <view class="op-flex">
                  <view class="op-flex-1 op-p-t-10 op-text-right">
                    <sl-select-city
                      :ref="`opSelectCity${collapseIndex}`"
                      :selectLevel="2"
                      :initRegionId="collapse.purchaseRegion"
                      tipText="请选择城市"
                      placeholder="请选择购买城市"
                      @confirmCityData="(e) => cityChange(e, collapse, collapseIndex)"
                    />
                  </view>
                  <span @click="toSelectCity(collapseIndex)" class="blue op-p-l-20" v-if="type !== 'view' && !collapse[cell.key]">
                    请选择
                  </span>
                </view>
              </template>
              <template v-else-if="cell.key == 'attachmentList'">
                <template v-if="type !== 'view'">
                  <sl-upload
                    :value="collapse.attachmentList"
                    accept="all"
                    :width="260 / 4"
                    :height="260 / 4"
                    :deletable="true"
                    @input="(e) => groupChange(e, collapse, collapseIndex, cell.key, false)"
                  ></sl-upload>
                  <p>支持上传图片、视频类附件</p>
                </template>
                <template v-else>
                  <template v-if="collapse.attachmentList.length">
                    <sl-upload
                      :value="collapse.attachmentList"
                      accept="all"
                      :width="260 / 4"
                      :height="260 / 4"
                      :disabled="true"
                      :deletable="false"
                    ></sl-upload>
                    <p>支持上传图片、视频类附件</p>
                  </template>
                  <span class="op-text-right" v-else>无</span>
                </template>
              </template>
              <template v-else>
                <u-input
                  :value="collapse[cell.key]"
                  border="none"
                  inputAlign="right"
                  :placeholder="cell.placeholder"
                  :disabled="type === 'view'"
                  :maxlength="cell.key == 'customerPhone' ? 11 : -1"
                  @change="(e) => inputChange(e, collapse, collapseIndex, cell.key)"
                ></u-input>
              </template>
            </u-form-item>
            <template v-if="collapse.productList.length">
              <view class="standard" v-for="(product, productIndex) in collapse.productList" :key="product.id">
                <u-form-item
                  :label="standard.title"
                  v-for="standard in standardCellConfigList"
                  :key="standard.key"
                  :borderBottom="index !== standardCellConfigList.length - 1 ? true : false"
                  :required="type !== 'view' && standard.required"
                >
                  <template v-if="standard.key == 'attachmentList'">
                    <template v-if="type !== 'view'">
                      <sl-upload
                        :value="product.attachmentList"
                        accept="all"
                        :width="260 / 4"
                        :height="260 / 4"
                        @input="(e) => groupChange(e, collapse, collapseIndex, standard.key, true, productIndex)"
                      ></sl-upload>
                      <p>支持上传图片、视频类附件</p>
                    </template>
                    <template v-else>
                      <template v-if="product.attachmentList.length">
                        <sl-upload
                          :value="product.attachmentList"
                          accept="all"
                          :width="260 / 4"
                          :height="260 / 4"
                          :disabled="true"
                          :deletable="false"
                        ></sl-upload>
                        <p>支持上传图片、视频类附件</p>
                      </template>
                      <span class="op-text-right" v-else>无</span>
                    </template>
                  </template>
                  <template v-else-if="standard.key == 'problemDesc'">
                    <descComponents
                      :category="collapse.category"
                      :type="type"
                      :info="product[standard.key]"
                      @confirmDesc="(e) => groupChange(e, collapse, collapseIndex, standard.key, true, productIndex)"
                    ></descComponents>
                  </template>
                  <template v-else>
                    <u-input :value="product[standard.key]" border="none" inputAlign="right" disabled></u-input>
                  </template>
                </u-form-item>
              </view>
            </template>
          </u-form>
          <u-line></u-line>
        </u-collapse-item>
      </u-collapse>
    </view>
    <view class="foot op-p-x-10 op-p-t-10 op-bg-fff" :style="fixSafeArea">
      <u-row gutter="8" v-if="type !== 'view'">
        <u-col span="3" v-if="buttonList.length == 2"></u-col>
        <u-col :span="button.span" v-for="(button, index) in buttonList" :key="index">
          <u-button :type="button.type" :plain="button.plain" @click="operate(button.operate)" customStyle="height: 34px">
            {{ button.title }}
          </u-button>
        </u-col>
      </u-row>
    </view>
    <u-modal
      :show="show"
      :title="title"
      :confirmText="confirmText"
      @confirm="confirm"
      @cancel="cancel"
      :showCancelButton="showCancelButton"
    >
      <view>
        <p class="op-text-center" :class="{ 'op-color-333': second > 0, 'op-color-999': second === 0 }">{{ content }}</p>
        <p class="op-text-center op-p-t-20" v-if="second > 0">
          页面将在
          <span class="blue">{{ second }}</span>
          后关闭
        </p>
      </view>
    </u-modal>
    <!-- <sl-upload v-model="product1" accept="all" :width="294 / 4" :height="294 / 4"></sl-upload> -->
  </view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import descComponents from './components/desc'
import { getOauth2AccessToken } from '@/utils/tools.js'
export default {
  components: { descComponents },
  data() {
    return {
      serviceCellConfigList: [
        { title: '报修人', key: 'customerName', placeholder: '请输入报修人姓名', required: true },
        { title: '性别', key: 'sex' },
        { title: '报修人号码', key: 'customerPhone', placeholder: '请输入报修人号码', required: true },
        { title: '购买城市', key: 'purchaseRegionName', required: true },
        { title: '购买时间', key: 'purchaseDt', placeholder: '格式为2021年1月或不记得', required: true },
        { title: '安装地址', key: 'installAddress', placeholder: '请输入安装地址', required: true },
        { title: '产品品牌', key: 'brand', placeholder: '', required: true },
        { title: '产品品类', key: 'category', placeholder: '', required: true },
        { title: '附件上传', key: 'attachmentList', placeholder: '' },
        { title: '问题描述', key: 'problemDesc', placeholder: '请输入问题描述', required: true }
      ],
      standardCellConfigList: [
        { title: '标准品名称', key: 'productName', required: true },
        { title: '标准品编码', key: 'productNo', required: true },
        { title: '附件上传', key: 'attachmentList' },
        { title: '问题描述', key: 'problemDesc', placeholder: '请输入问题描述', required: true }
      ],
      buttonList: [
        { title: '取消', span: '3', type: 'info', operate: 'cancel' },
        { title: '提交', span: '3', type: 'primary', operate: 'submit' }
        // { title: '保存并复制链接', span: '6', type: 'primary', operate: 'saveAddCopy' }
      ],
      collapseList: [
        // {
        //   actionList: [],
        //   attachmentList: [],
        //   brand: '',
        //   cancelReason: '',
        //   cancelRemark: '',
        //   category: '',
        //   categoryName: '',
        //   customerName: '',
        //   customerPhone: '',
        //   handlerType: '',
        //   id: '',
        //   installAddress: '',
        //   isEnd: '',
        //   isStartMulti: '',
        //   orgId: '',
        //   problemDesc: '',
        //   productList: '',
        //   purchaseDt: '',
        //   purchaseRegion: '',
        //   purchaseRegionName: '',
        //   reportChannelName: '',
        //   reportChannels: '',
        //   reportDt: '',
        //   serviceOrderId: '',
        //   serviceUserList: '',
        //   sex: '',
        //   shopId: '',
        //   subWorkOrderList: '',
        //   type: '',
        //   validOrgIdList: ''
        // }
      ],
      brandList: [],
      categoryList: [],
      itemStyle: {
        marginTop: '40rpx'
        // background: 'white',
        // borderRadius: '20rpx'
      },
      headStyle: {
        color: '#777'
      },
      bodyStyle: {
        color: '#999'
      },
      labelStyle: {
        color: '#999'
      },
      type: 'view',
      title: '温馨提示',
      show: false,
      showCancelButton: true,
      confirmText: '继续报修',
      content: '是否取消报修？',
      second: 0,
      timer: null,
      params: {
        no: '',
        newNo: ''
      },
      justStandard: null,
      loading: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo']),
    fixSafeArea() {
      const systemInfo = this.systemInfo
      let safeH = 0
      if (systemInfo.uniPlatform === 'mp-weixin') {
        safeH = systemInfo ? systemInfo.screenHeight - systemInfo.safeArea.bottom : 0
      } else {
        return `padding-bottom: 0px; bottom: 0;`
      }
      const fixedHeight = 0
      if (safeH) {
        return `bottom: ${fixedHeight}px;padding-bottom: ${safeH}px;`
      } else {
        return `bottom: ${fixedHeight}px;`
      }
    }
  },
  async onLoad(options) {
    this.type = options?.type
    if (options?.title) {
      uni.setNavigationBarTitle({
        title: options?.title
      })
    }
    if (options.no) {
      this.params.no = options.no
      this.getWorkOrderDetailFun()
    } else {
      const standard = JSON.parse(options.standard)
      const custom = JSON.parse(options.custom)
      const customList = JSON.parse(options.customList)
      console.log(standard, custom, customList, options.justStandard === 'true')
      this.collapseList = []
      this.justStandard = options.justStandard
      if (standard.length) {
        standard.forEach((item) => {
          item.productName = item.productName || item.name
          item.productNo = item.productNo || item.no
          return item
        })
      }

      if (options.justStandard === 'true') {
        delete custom.productList

        this.collapseList = [
          {
            ...custom,
            productList: standard
          }
        ]
      } else {
        delete custom.productList
        customList &&
          customList.map((item) => {
            delete item.productList
            this.collapseList.push(item)
          })
        if (standard.length) {
          this.collapseList.push({
            ...custom,
            productList: standard
          })
        }
      }
      this.dealCity()
    }
    // 批量获取字典
    const resData = await this.selectDictMapByCon({
      dictTypeList: ['ROOT_brand', 'ROOT_category'],
      restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
    })
    this.brandList = resData.ROOT_brand
    this.categoryList = resData.ROOT_category
  },
  methods: {
    ...mapActions(['selectDictMapByCon', 'getDictSimple']),
    dealCity() {
      if (this.collapseList.length) {
        this.collapseList.map((item, index) => {
          setTimeout(() => {
            if (this.$refs[`opSelectCity${index}`] && item.purchaseRegion) {
              this.$refs[`opSelectCity${index}`][0].toSelectCity(item.purchaseRegion)
            }
          }, 88)
        })
      }
    },
    // 确认城市
    cityChange(e, collapse, collapseIndex) {
      if (e.pidsList && e.pidsList.length === 3) {
        this.collapseList[collapseIndex].purchaseRegion = e.pid
        this.collapseList[collapseIndex].purchaseRegionName = e.selectedCity
      }
    },
    // 选择城市
    toSelectCity(index) {
      const $vue = this
      setTimeout(() => {
        if ($vue.$refs[`opSelectCity${index}`]) {
          $vue.$refs[`opSelectCity${index}`][0].show()
          $vue.$refs[`opSelectCity${index}`][0].toSelectCity(1)
        }
      }, 88)
    },

    dealBrandCategory(key, obj) {
      let find = null
      if (key.includes('brand')) {
        find = this[`${key}List`].find((x) => x.value === (obj[`${key}Code`] || obj[key]))
      } else {
        find = this[`${key}List`].find((x) => x.value === (obj['code'] || obj[key]))
      }
      return find ? find.label : ''
    },
    dealServiceCellConfigList(collapse, serviceCellConfigList) {
      if (collapse.productList && collapse.productList.length) {
        return serviceCellConfigList.filter((item) => !['problemDesc', 'attachmentList'].includes(item.key))
      } else {
        return serviceCellConfigList
      }
    },
    async getWorkOrderDetailFun() {
      uni.showLoading({ title: '正在加载数据！' })
      const { status, data } = await this.$http('substituteRepair/getWorkOrderDetail', {
        ajaxTime: new Date().getTime(),
        no: this.params.no
      })
      if (status && data) {
        if (data.subWorkOrderList.length) {
          this.collapseList = []
          // this.collapseList[0] = data
          this.collapseList.push(data)
          data.subWorkOrderList.map((item) => {
            this.collapseList.push(item)
          })
        } else {
          this.collapseList = [data]
        }
        this.dealCity()
        console.log(this.collapseList[0])
      }
      uni.hideLoading()
    },
    //checkArrayFun 检查数组中数据是否填完整
    checkArrayFun(list) {
      let flag = true
      // this.serviceCellConfigList.map((item) => {
      //   list.map((e) => {
      //     if (!e[item.key]) {
      //       this.$Toast(item.placeholder)
      //       flag = false
      //       // return flag
      //     }
      //   })
      // })
      // // if (this.justStandard) {
      // this.standardCellConfigList.map((item) => {
      //   list.map((e) => {
      //     if (e.productList && e.productList.length) {
      //       e.productList.map((ele) => {
      //         if (!ele[item.key]) {
      //           this.$Toast(item.placeholder)
      //           flag = false
      //           // return flag
      //         }
      //       })
      //     }
      //   })
      // })

      list.map((e) => {
        this.serviceCellConfigList.map((item) => {
          if (!e[item.key] && item.required && item.key !== 'problemDesc' && item.key !== 'attachmentList') {
            console.log(88, item)
            this.$Toast(item.placeholder)
            flag = false
            // return flag
          }
          if (
            (item.key === 'problemDesc' || item.key === 'attachmentList') &&
            !e[item.key] &&
            item.required &&
            !(e.productList && e.productList.length)
          ) {
            console.log(88, item)
            this.$Toast(item.placeholder)
            flag = false
          }
        })
        if (e.productList && e.productList.length) {
          this.standardCellConfigList.map((item) => {
            e.productList.map((ele) => {
              if (!ele[item.key] && item.required) {
                console.log(999, item, ele)
                this.$Toast(item.placeholder)
                flag = false
                // return flag
              }
            })
          })
        }
      })

      // }
      // console.log(flag, this.justStandard)
      return flag
    },
    // 按钮操作
    operate(type) {
      switch (type) {
        case 'cancel':
          this.show = true
          this.showCancelButton = true
          break
        case 'submit':
          console.log(this.collapseList, this.checkArrayFun(this.collapseList))
          if (!this.loading) {
            if (this.checkArrayFun(this.collapseList)) {
              const collapseList = this.collapseList
              collapseList.forEach((ele) => {
                ele.type = 0
                ele.brand = ele.brandCode
                ele.category = ele.code
              })
              uni.showLoading({ title: '正在提交数据！' })
              this.loading = true
              this.$http(
                'substituteRepair/addWorkOrderList',
                collapseList
                // [
                //   {
                //     id: '',
                //     avatarUrl: '',
                //     brand: 'brand_baunis_starhomes',
                //     category: 'category_chugui',
                //     customerName: '1',
                //     customerPhone: '13111111111',
                //     installAddress: '1',
                //     problemDesc: '1',
                //     purchaseDt: '不记得',
                //     purchaseRegion: '110100000000',
                //     sex: '',
                //     serviceOrderId: '',
                //     reportDt: null,
                //     attachmentList: [],
                //     productList: [],
                //     type: 0,
                //     reportWay: '3'
                //   }
                // ]
              ).then((res) => {
                const { status, data, message } = res
                uni.hideLoading()
                this.loading = false
                if (status) {
                  uni.showToast({
                    title: '提交成功',
                    icon: 'none'
                  })
                  this.$jumpTo({
                    name: 'substitute-repair',
                    params: {
                      tabsKey: 1
                    }
                  })

                  // this.content = message
                  // this.confirmText = '立即前往查看'
                  // this.cancelText = '我知道了'
                  // this.show = true
                  // this.second = 5
                  // this.params.newNo = data.no
                  // this.timer = setInterval(() => {
                  //   this.second -= 1
                  //   if (this.second === 0) {
                  //     clearInterval(this.timer)
                  //     this.show = false
                  //     // uni.navigateBack({
                  //     //   delta: 1
                  //     // })
                  //     this.$jumpTo({
                  //       name: 'substitute-repair',
                  //       params: {
                  //         tabsKey: 1
                  //       }
                  //     })
                  //   }
                  // }, 1000)
                } else {
                  uni.showToast({
                    title: message,
                    icon: 'none'
                  })
                }
                console.log(res)
              })
            }
          }

          break
        case 'saveAddCopy':
          // eslint-disable-next-line no-case-declarations
          const collapseList = this.collapseList
          collapseList.forEach((ele) => {
            ele.type = 0
          })

          this.$http('substituteRepair/preAddWorkOrderList', collapseList).then((res) => {
            const { status, data, message } = res
            if (status) {
              this.content = '复制成功，发给客户继续填报吧'
              this.confirmText = '我知道了'
              this.showCancelButton = false
              this.show = true
              this.second = 5
              this.copy()
              this.timer = setInterval(() => {
                this.second -= 1
                if (this.second === 0) {
                  clearInterval(this.timer)
                  this.show = false
                  uni.navigateBack({
                    delta: 1
                  })
                }
              }, 1000)
            } else {
              uni.showToast({
                title: message,
                icon: 'none'
              })
            }
            console.log(res)
          })

          break
        default:
      }
    },
    // 复制
    copy(code) {
      const pages = getCurrentPages() // 获取栈实例
      const domain = `${process.env.VUE_APP_AIURL}/superSales/#`
      // const currentRoute = pages[pages.length - 1].route // 获取当前页面路由
      const currentPage = domain + pages[pages.length - 1]['$page']['fullPath'] + `&accessToken=${getOauth2AccessToken()}` //当前页面路径(带参数)
      uni.setClipboardData({
        data: currentPage,
        success: () => {
          setTimeout(() => {
            uni.showToast({
              title: '链接已复制到粘贴板',
              icon: 'none'
            })
          })
        }
      })
      uni.hideToast()
    },
    cancel() {
      uni.navigateBack({
        delta: 1
      })
      // this.$jumpTo({
      //   name: 'substitute-repair'
      // })
    },
    confirm() {
      if (this.confirmText === '立即前往查看') {
        this.$jumpTo({
          name: 'substitute-repair-detail',
          params: {
            no: this.params.newNo,
            title: '报修单记录',
            type: 'view'
          }
        })
      } else {
        this.show = false
      }
    },
    // 输入框输入
    inputChange(e, collapse, collapseIndex, key) {
      this.collapseList[collapseIndex][key] = e
    },
    // 单选框// 附近选择// 问题描述
    groupChange(e, collapse, collapseIndex, key, flag, index) {
      if (!flag) {
        this.collapseList[collapseIndex][key] = e
      } else {
        this.collapseList[collapseIndex].productList[index][key] = e
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.card {
  height: 100vh;

  &-content {
    padding: 10rpx;
    overflow: auto;
    padding-bottom: 150rpx;
  }
  .standard {
    border: 1rpx solid #d6d7d9;
    border-radius: 10rpx;
    padding: 0 20rpx;
    margin-bottom: 10rpx;
  }
  .blue {
    color: #4378ff;
    text-align: right;
    padding-top: 10rpx;
  }
  .foot {
    position: fixed;
    bottom: 0;
    width: calc(100% - 20rpx);
  }
}
</style>
