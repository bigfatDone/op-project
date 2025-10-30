import { mapGetters } from 'vuex'
export default {
  data() {
    return {
      joinOrgs: [],
      brandCategoryList: [],
      signUpBrandList: []
    }
  },
  computed: {
    ...mapGetters(['activityDetailInfo']),
    categoryActive(brandId, categoryId) {
      return (brandId, categoryId) => {
        const res = this.signUpBrandList.find((item) => item.brandId === brandId && item.categoryId === categoryId)
        return !!res
      }
    }
  },
  methods: {
    async getInitJoinOrgs(operatorOrgNo, operatorOrgId) {
      this.joinOrgs = this.getJoinOrgs(this.activityDetailInfo.activityAuthorityVo.activityParticipatorAgencyItemVos)
      this.getBrandCategoryList()
      this.getManages()
      const activityBrandCategories = this.activityDetailInfo.activityAuthorityVo.activityBrandCategories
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
      const params = {
        activityId: this.activityDetailInfo.activityBaseVo.id,
        orgSearch: operatorOrgNo,
        orgId: operatorOrgId
      }
      const { data } = await this.$http('activity/findAgencyItemList', params)
      const list = []
      if (data && data.length) {
        data.forEach((item) => {
          const findOrgIndex = list.findIndex((f) => f.orgId === item.orgId)
          if (findOrgIndex === -1) {
            list.push({
              ...item,
              brandCategoryOrg: [item],
              manages: [],
              checked: false
            })
          } else {
            list[findOrgIndex].brandCategoryOrg.push(item)
          }
        })
      }
      const selectedOrgs = list.filter((item) => item.orgNo === operatorOrgNo)
      await this.joinOrgConfirm(selectedOrgs)
      this.saveBeforeDo()
    },
    getManages() {
      if (!this.activityDetailInfo.activityAuthorityVo.orgManagerUserList) {
        return
      }
      this.activityDetailInfo.activityAuthorityVo.orgManagerUserList.forEach((item) => {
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
    getBrandCategoryList() {
      this.brandCategoryList = []
      this.joinOrgs.forEach((org) => {
        org.brandCategoryOrg.forEach((item) => {
          const findBrandIndex = this.brandCategoryList.findIndex((f) => f.brandId === item.brandId)
          if (findBrandIndex < 0) {
            this.brandCategoryList.push({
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
            const findCategory = this.brandCategoryList[findBrandIndex].categoryList.find((f) => f.categoryId === item.categoryId)
            if (!findCategory) {
              this.brandCategoryList[findBrandIndex].categoryList.push({
                categoryName: item.categoryName,
                categoryId: item.categoryId
              })
            }
          }
        })
      })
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
      // 选中模板已勾选的品牌品类
      this.signUpBrandList = this.signUpBrandList.filter((item) => {
        const hasBrandCate = this.brandCategoryList.find((b) => {
          return b.brandId === item.brandId && b.categoryList.find((c) => c.categoryId === item.categoryId)
        })
        return !!hasBrandCate
      })
      const reqList = []
      newAddOrgs.forEach(async (item) => {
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
    saveBeforeDo() {
      const activityParticipatorAgencyItemVos = []
      const orgManagerUserList = []
      this.joinOrgs.forEach((item) => {
        activityParticipatorAgencyItemVos.push(...item.brandCategoryOrg)
        orgManagerUserList.push({
          orgId: item.orgId,
          managerUserList: item.manages
        })
      })
      const activityDetail = JSON.parse(JSON.stringify(this.activityDetailInfo))
      activityDetail.activityAuthorityVo.activityParticipatorAgencyItemVos = activityParticipatorAgencyItemVos
      activityDetail.activityAuthorityVo.orgManagerUserList = orgManagerUserList
      activityDetail.activityAuthorityVo.activityBrandCategories = this.getSaveBrandCategories(
        JSON.parse(JSON.stringify(this.brandCategoryList))
      )
      this.$store.commit('setActivityDetail', activityDetail)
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
