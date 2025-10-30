<template>
  <div class="main">
    <div class="card">
      <div class="title">
        <span>参与经销商</span>
        <div class="addBtn" @click="showAddOperatorOrg = true">
          <u-icon name="plus" size="20" color="#ffffff"></u-icon>
          <span>添加参与经销商</span>
        </div>
      </div>
      <div class="org-list">
        <div class="org-item" v-for="(item, index) in joinOrgs" :key="index">
          <div class="header">
            <div>
              <span>{{ item.orgName }}</span>
              <span>{{ item.orgNo }}</span>
            </div>
            <button class="move_button" @click="deleteOrg(index)" v-if="!isPublished">移除</button>
          </div>
          <div class="manage-title">经销商管理员：</div>
          <div class="manage-list">
            <div class="manage-item" v-for="(m, i) in item.manages" :key="i">
              <span class="manage-name" v-if="m.name">{{ m.name }}</span>
              {{ m.mobile }}
              <span class="delete" @click="deleteManage(index, i)"><u-icon name="close" size="17" color="#999999"></u-icon></span>
            </div>
            <span class="add-manage-icon" @click="addManage(index)">+</span>
          </div>
        </div>
      </div>
    </div>
    <div class="card" v-if="showBrandCategory === 'yes'">
      <div class="title">
        <span>
          客户可报名品牌品类
          <span class="tips op-m-l-20">请勾选核心品牌品类（建议不超过3个）</span>
        </span>
      </div>
      <div class="brand-category" v-for="(item, index) in brandCategoryList" :key="index">
        <div class="brand">{{ item.brandName }}</div>
        <!-- <div class="op-brand" :class="['op-' + item.brand]">{{ item.brandName }}</div> -->
        <div class="category-list">
          <div
            class="category"
            @click="selectSignUpBrand(item, cate)"
            :class="{ active: categoryActive(item.brandId, cate.categoryId) }"
            v-for="(cate, i) in item.categoryList"
            :key="i"
          >
            {{ cate.categoryName }}
          </div>
        </div>
      </div>
    </div>
    <button class="confirm_button" @click="save">确定</button>
    <u-popup :show="showAddOperatorOrg" mode="center" :radius="12" closeable @close="showAddOperatorOrg = false">
      <SearchJoinOrgDialog
        v-if="showAddOperatorOrg"
        :operatorOrgId="operatorOrgId"
        :activityId="activityId"
        @confirm="joinOrgConfirm"
        :operatorOrgNo="operatorOrgNo"
      ></SearchJoinOrgDialog>
    </u-popup>
    <u-popup :show="showAddManage" mode="center" :radius="12" closeable @close="showAddManage = false">
      <div class="addManageDialog">
        <div class="title">添加经销商管理员</div>
        <div class="input-item" v-if="joinOrgs[currentOrgIndex].businessType == '2'">
          <span>姓名</span>
          <div>
            <u-input border="none" placeholder="请输入姓名" v-model="manageInfo.name" />
          </div>
        </div>
        <div class="input-item">
          <span>手机号</span>
          <div>
            <u-input border="none" placeholder="请输入手机号" v-model="manageInfo.mobile" />
          </div>
        </div>
        <button class="addManageDialog-button" @click="confirmManage">确定</button>
      </div>
    </u-popup>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import SearchJoinOrgDialog from '../components/SearchJoinOrgDialog.vue'
import { checkMobile } from '../static/tools'
export default {
  name: 'PermissionSetting',
  components: {
    SearchJoinOrgDialog
  },
  data() {
    return {
      activityId: '',
      showAddOperatorOrg: false,
      showAddManage: false,
      operatorOrgNo: '',
      operatorOrgId: '',
      joinOrgs: [],
      brandCategoryList: [],
      signUpBrandList: [],
      currentOrgIndex: null,
      showBrandCategory: 'yes',
      manageInfo: {
        name: '',
        mobile: ''
      }
    }
  },
  computed: {
    ...mapGetters(['activityDetailInfo']),
    activityDetail() {
      return this.activityDetailInfo
    },
    isPublished() {
      return this.activityDetail && this.activityDetail.activityBaseVo.status
    },
    categoryActive(brandId, categoryId) {
      return (brandId, categoryId) => {
        const res = this.signUpBrandList.find((item) => item.brandId === brandId && item.categoryId === categoryId)
        return !!res
      }
    }
  },
  onLoad(query) {
    this.activityId = this.activityDetail?.activityBaseVo?.id
    this.operatorOrgNo = query.operatorOrgNo
    this.operatorOrgId = query.operatorOrgId
    this.showBrandCategory = query?.showBrandCategory
    this.joinOrgs = this.getJoinOrgs(this.activityDetail.activityAuthorityVo.activityParticipatorAgencyItemVos)
    this.getBrandCategoryList()
    this.getManages()
    const activityBrandCategories = this.activityDetail.activityAuthorityVo.activityBrandCategories
    activityBrandCategories.forEach((brand, brandIndex) => {
      const dealerBrandItem = this.brandCategoryList.find((dealerBrand) => dealerBrand.brandId === brand[0].brandId)
      if (dealerBrandItem) {
        dealerBrandItem.brandIndex = brandIndex
      }
      brand.forEach((category, categoryIndex) => {
        //默认选择品牌品类
        if (category.canSignUp) {
          const obj = {
            brandId: category.brandId,
            categoryId: category.categoryId
          }
          this.signUpBrandList.push(obj)
        }
        if (dealerBrandItem) {
          const dealercategoryItem = dealerBrandItem.categoryList.find((dealercategory) => {
            return dealercategory.categoryId === category.categoryId
          })
          if (dealercategoryItem) {
            dealercategoryItem.categoryIndex = categoryIndex
          }
        }
      })
    })
    this.dealerBrandListSort()
  },
  methods: {
    dealerBrandListSort() {
      this.brandCategoryList.forEach((brand) => {
        if (brand.brandIndex === undefined) {
          brand.brandIndex = 9999
        }
        brand.categoryList.forEach((category) => {
          if (category.categoryIndex === undefined) {
            category.categoryIndex = 9999
          }
        })
      })
      //排序
      this.arrSortByKey(this.brandCategoryList, 'brandIndex', true)
      this.brandCategoryList.forEach((item) => {
        this.arrSortByKey(item.categoryList, 'categoryIndex', true)
      })
    },

    arrSortByKey(arr, key, order) {
      return arr.sort((a, b) => {
        const val1 = a[key]
        const val2 = b[key]
        if (order) {
          return val1 - val2
        } else {
          return val2 - val1
        }
      })
    },
    addManage(index) {
      this.currentOrgIndex = index
      this.manageInfo.name = ''
      this.manageInfo.mobile = ''
      this.showAddManage = true
    },
    deleteOrg(index) {
      uni.showModal({
        title: '温馨提示',
        content: '是否确定删除该经销商？',
        success(res) {
          if (res.confirm) {
            this.joinOrgs.splice(index, 1)
            this.getBrandCategoryList()
            this.dealerBrandListSort()
          }
        }
      })
    },
    deleteManage(index, i) {
      uni.showModal({
        title: '温馨提示',
        content: '是否确定删除该管理员？',
        success(res) {
          if (res.confirm) {
            this.joinOrgs[index].manages.splice(i, 1)
          }
        }
      })
    },
    confirmManage() {
      if (!this.manageInfo.mobile) {
        return this.$Toast('请先输入手机号')
      }
      if (!checkMobile(this.manageInfo.mobile)) {
        return this.$Toast('请输入合法手机号')
      }
      const find = this.joinOrgs[this.currentOrgIndex].manages.find((item) => item.mobile === this.manageInfo.mobile)
      if (!find) {
        this.joinOrgs[this.currentOrgIndex].manages.push({
          name: this.manageInfo.name,
          mobile: this.manageInfo.mobile
        })
      }
      this.showAddManage = false
    },
    getManages() {
      if (!this.activityDetail.activityAuthorityVo.orgManagerUserList) {
        return
      }
      this.activityDetail.activityAuthorityVo.orgManagerUserList.forEach((item) => {
        const findIndex = this.joinOrgs.findIndex((f) => f.orgId === item.orgId)

        if (findIndex !== -1) {
          this.joinOrgs[findIndex].manages = item.managerUserList
        }
      })
    },
    getJoinOrgs(orgs) {
      if (!orgs) {
        return []
      }
      const list = []
      orgs.forEach((item) => {
        const findOrgIndex = list.findIndex((f) => f.orgId === item.orgId)
        if (findOrgIndex === -1) {
          list.push({
            ...item,
            brandCategoryOrg: [item],
            manages: []
          })
        } else {
          list[findOrgIndex].brandCategoryOrg.push(item)
        }
      })
      return list
    },
    selectSignUpBrand(item, cate) {
      const index = this.signUpBrandList.findIndex((s) => s.categoryId === cate.categoryId && s.brandId === item.brandId)
      if (index === -1) {
        this.signUpBrandList.push({
          brandId: item.brandId,
          categoryId: cate.categoryId
        })
      } else {
        this.signUpBrandList.splice(index, 1)
      }
    },
    getBrandCategoryList() {
      // this.brandCategoryList = []
      const brandArr = []
      this.joinOrgs.forEach((org) => {
        org.brandCategoryOrg.forEach((item) => {
          const findBrandIndex = brandArr.findIndex((f) => f.brandId === item.brandId)
          if (findBrandIndex < 0) {
            brandArr.push({
              brandName: item.brandName,
              brandId: item.brandId,
              categoryList: [
                {
                  categoryName: item.categoryName,
                  categoryId: item.categoryId
                }
              ]
            })
          } else {
            const findCategory = brandArr[findBrandIndex].categoryList.find((f) => f.categoryId === item.categoryId)
            if (!findCategory) {
              brandArr[findBrandIndex].categoryList.push({
                categoryName: item.categoryName,
                categoryId: item.categoryId
              })
            }
          }
        })
      })
      this.brandCategoryList = this.diffSortIndex(brandArr)
    },

    // 品牌品类前后对比
    diffSortIndex(brandArr) {
      this.brandCategoryList.forEach((brand, brandIndex) => {
        const dealerBrandItem = brandArr.find((dealerBrand) => dealerBrand.brandId === brand.brandId)
        if (dealerBrandItem) {
          dealerBrandItem.brandIndex = brandIndex
        }
        brand.categoryList.forEach((category, categoryIndex) => {
          if (dealerBrandItem) {
            const dealercategoryItem = dealerBrandItem.categoryList.find((dealercategory) => {
              return dealercategory.categoryId === category.categoryId
            })
            if (dealercategoryItem) {
              dealercategoryItem.categoryIndex = categoryIndex
            }
          }
        })
      })
      return brandArr
    },
    async joinOrgConfirm(orgs) {
      const newAddOrgs = []
      orgs.forEach((org) => {
        const find = this.joinOrgs.find((item) => item.orgId === org.orgId)
        if (!find) {
          newAddOrgs.push(org)
          this.joinOrgs.push(org)
        }
      })
      this.getBrandCategoryList()
      this.dealerBrandListSort()
      // 选中模板已勾选的品牌品类
      this.signUpBrandList = this.signUpBrandList.filter((item) => {
        const hasBrandCate = this.brandCategoryList.find((b) => {
          return b.brandId === item.brandId && b.categoryList.find((c) => c.categoryId === item.categoryId)
        })
        return !!hasBrandCate
      })
      const reqList = []
      newAddOrgs.forEach((item) => {
        reqList.push(this.getJoinOrgsManages(item.orgId))
      })
      const allRes = await Promise.all(reqList)
      allRes.forEach((res, index) => {
        if (res.data && res.data.length) {
          const findIndex = this.joinOrgs.findIndex((org) => newAddOrgs[index].orgId === org.orgId)
          let manages = res.data
          if (newAddOrgs[index].businessType === 1) {
            manages = res.data.map((m) => {
              return { name: '', mobile: m.mobile }
            })
          }
          this.joinOrgs[findIndex].manages.push(...manages)
        }
      })
      this.showAddOperatorOrg = false
    },
    async getJoinOrgsManages(orgId) {
      const res = await this.$http('activity/getOrgAdminAndDispatcher', { orgId: orgId })
      return res
    },
    save() {
      const activityParticipatorAgencyItemVos = []
      const orgManagerUserList = []
      this.joinOrgs.forEach((item) => {
        activityParticipatorAgencyItemVos.push(...item.brandCategoryOrg)
        orgManagerUserList.push({
          orgId: item.orgId,
          managerUserList: item.manages
        })
      })
      if (this.joinOrgs.some((item) => !item.manages.length)) {
        return this.$Toast('参与经销商的管理员都不能为空')
      }
      // const activityDetail = JSON.parse(JSON.stringify(this.activityDetail))
      const activityDetail = this.activityDetail
      activityDetail.activityAuthorityVo.activityParticipatorAgencyItemVos = activityParticipatorAgencyItemVos
      activityDetail.activityAuthorityVo.orgManagerUserList = orgManagerUserList
      activityDetail.activityAuthorityVo.activityBrandCategories = this.getSaveBrandCategories(
        JSON.parse(JSON.stringify(this.brandCategoryList))
      )
      this.$store.commit('setActivityDetail', activityDetail)
      uni.navigateBack()
    },
    getSaveBrandCategories(activityBrandCategories) {
      const param_1 = []
      activityBrandCategories.forEach((brand) => {
        const param_2 = []
        brand.categoryList.forEach((category) => {
          const item = {
            brandId: brand.brandId,
            categoryId: category.categoryId,
            canSignUp: this.categoryActive(brand.brandId, category.categoryId)
          }
          param_2.push(item)
        })
        param_1.push(param_2)
      })
      return param_1
    }
  }
}
</script>

<style scoped lang="scss">
.main {
  background: #f5f5f5;
  min-height: 100vh;
  box-sizing: border-box;
  padding: 24rpx;
  .confirm_button {
    width: 654rpx;
    font-size: 36rpx;
    color: #ffffff;
    background: #f19048;
    border-radius: 49rpx;
    margin: 40rpx 24rpx;
  }
}
.card {
  background: #ffffff;
  border-radius: 12rpx;
  margin-bottom: 16rpx;
  padding-bottom: 12rpx;
  .title {
    display: flex;
    justify-content: space-between;
    padding: 24rpx 24rpx 17rpx 24rpx;
    .tips {
      font-size: 24rpx;
      color: #333333;
      font-weight: normal;
    }
    .addBtn {
      width: 232rpx;
      height: 50rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24rpx;
      color: #ffffff;
      background: linear-gradient(90deg, #f9c37e 0%, #f19048 100%);
      border-radius: 8rpx;
      span {
        margin-left: 10rpx;
      }
    }
    > span {
      font-size: 36rpx;
      color: #333333;
      font-weight: bold;
    }
  }
}
.org-list {
  overflow: hidden;
  padding-bottom: 8rpx;
}
.brand-category {
  padding: 0 24rpx;
  .brand {
    margin-top: 19rpx;
    border-left: 6rpx solid #f19048;
    padding-left: 12rpx;
    font-weight: bold;
    margin-bottom: 20rpx;
    color: #333333;
  }
  .category-list {
    display: flex;
    flex-flow: wrap;
    margin-left: -12rpx;
    .category {
      width: 198rpx;
      height: 70rpx;
      box-sizing: border-box;
      background: #ebebeb;
      border-radius: 35px;
      display: flex;
      justify-content: center;
      align-items: center;
      margin: 0 12rpx 12rpx 12rpx;
      color: #333333;
    }
    .active {
      border: 1px solid #f19048;
      color: #f19048;
      background: #fff0e5;
    }
  }
}
.org-item {
  margin: 0 24rpx 16rpx 24rpx;
  background: linear-gradient(360deg, #fafafa 0%, #fff4ec 100%);
  border-radius: 8rpx;
  padding: 24rpx;
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 6rpx;
    > div {
      > span {
        font-weight: bold;
        color: #333333;
        font-size: 30rpx;
        margin-right: 10rpx;
      }
    }
  }
  .move_button {
    width: 100rpx;
    font-size: 24rpx;
    border-radius: 8rpx;
    color: #ffffff;
    background-color: #f19048;
  }
  .manage-title {
    font-size: 24rpx;
    color: #333333;
    margin-bottom: 16rpx;
  }
  .manage-list {
    display: flex;
    flex-flow: wrap;
    .add-manage-icon {
      width: 33rpx;
      height: 33rpx;
      background: #f19048;
      color: #ffffff;
      font-size: 34rpx;
      text-align: center;
      line-height: 28rpx;
      border-radius: 50%;
      font-weight: bold;
    }
    .manage-item {
      padding: 2rpx 6rpx 2rpx 10rpx;
      font-size: 24rpx;
      color: #e28036;
      background: #ffebdd;
      border-radius: 18rpx;
      margin-right: 20rpx;
      display: flex;
      align-items: center;
      margin-bottom: 15rpx;
      .manage-name {
        font-size: 22rpx;
        margin-right: 10rpx;
      }
      .delete {
        width: 27rpx;
        height: 27rpx;
        background: #ffffff;
        border-radius: 50%;
        display: inline-block;
        text-align: center;
        line-height: 20rpx;
        margin-left: 10rpx;
      }
    }
  }
}
.addManageDialog {
  width: 654rpx;
  .title {
    text-align: center;
    font-size: 36rpx;
    color: #333333;
    font-weight: bold;
    padding-top: 73rpx;
    padding-bottom: 48rpx;
  }
  .input-item {
    padding: 0 48rpx;
    margin-bottom: 24rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    span {
      font-size: 30rpx;
      color: #333333;
    }
    > div {
      width: 400rpx;
      height: 86rpx;
      border-radius: 43rpx;
      border: 1px solid #c2c2c2;
      display: flex;
      align-items: center;
      padding-left: 36rpx;
    }
  }

  &-button {
    width: 238rpx;
    height: 100rpx;
    line-height: 100rpx;
    color: #ffffff;
    background: #f19048;
    font-size: 30rpx;
    border-radius: 43rpx;
    margin: 48rpx 208rpx 76rpx 208rpx;
  }
}
</style>
