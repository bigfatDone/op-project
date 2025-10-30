<template>
  <div>
    <op-uc-all-selector :current-selected.sync="select" @change="handleChange"></op-uc-all-selector>
  </div>
</template>
<script>
export default {
  data() {
    return {
      select: {},
      newSelect: {
        department: [
          {
            deptId: '1647',
            deptName: '营销职能部门'
          }
        ],
        position: [
          {
            id: '1518482831263604738',
            type: 'ROOT_MARKET_POST_TYPE',
            label: '网销设计师',
            marketClassify: 'all',
            marketClassifyName: '全部',
            positionId: '1518482831263604738',
            positionType: 'ROOT_MARKET_POST_TYPE',
            positionValue: 'wangxiaoshejishi',
            positionName: '网销设计师'
          }
        ],
        users: [
          {
            id: '1033896915848134656',
            name: '于选辉',
            userId: '1033896915848134656',
            userName: '于选辉',
            account: 'OP.103035',
            orgNo: 'OPPEIN.COM',
            orgId: '1',
            departmentNo: 'OPPEIN.COM',
            positionType: '072'
          }
        ],
        markets: [
          {
            orgId: 'c2a6fcf3ba7342729fd0c2c20e420526',
            orgName: 'IT组测试商场',
            orgNo: 'S000044',
            orgRegion: '440111017000'
          }
        ],
        skills: [
          {
            brandCode: 'brand_oppein',
            brandName: '欧派',
            categoryCode: 'category_youcai',
            categoryName: '优材',
            pid: '1216918847609675277',
            id: '1483724802966290434',
            brandId: '1216918847609675277',
            brandCategoryCode: 'brand_oppein-category_youcai',
            brandCategoryName: '欧派-优材'
          }
        ],
        classify: [
          {
            classifyId: '1331',
            classifyName: 'V1线'
          }
        ],
        channel: []
      }
    }
  },
  mounted() {
    setTimeout(() => {
      this.select = this.newSelect
    }, 2000)
  },
  methods: {
    handleChange(val) {
      console.log(val)
    }
  }
}
</script>
<style></style>
