<template>
  <div class="position-select">
    <span>事业部：</span>
    <el-select v-model="classifySelected" placeholder="请选择事业部" clearable size="small" @change="handleClassfiySelect">
      <el-option key="all" label="全部" value="all"></el-option>
      <el-option v-for="item in classifyList" :key="item.value" :label="item.label" :value="item.value"></el-option>
    </el-select>
    <div class="job-head">
      <el-checkbox v-model="isAllPositionByClassify[classifySelected]" size="small" @change="handleCheckAllPositionChange">全选</el-checkbox>
    </div>
    <div class="jobs-box">
      <el-checkbox-group v-model="currentSelectList" style="margin: 10px 0" @change="handleCheckedPositionChange">
        <el-col v-for="item of positionListWithClassify" :key="item.positionValue" :span="6" style="margin: 5px 0">
          <el-checkbox :label="item">{{ item.label }}</el-checkbox>
        </el-col>
      </el-checkbox-group>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref, computed, watch, onMounted } from 'vue-demi'
import { useDictData } from '@/hooks/useDictionary'
export default defineComponent({
  props: {
    // 从父组件传入的已选列表
    selectList: {
      type: Array,
      default: () => []
    }
  },
  setup(props, { emit }) {
    const {
      ROOT_market_classify: classifyList,
      ROOT_MARKET_POST_TYPE: positionList,
      getDictData
    } = useDictData(['ROOT_market_classify', 'ROOT_MARKET_POST_TYPE'])

    const classifySelected = ref('all')
    const classifySelectedName = ref('全部')
    const currentSelectList = ref([])
    const isAllPositionByClassify = ref({
      all: false
    })
    const searchChannelName = ref('')
    const confirmSearchChannelName = ref('')

    // 每个事业部都有数据层面上互相独立的渠道列表
    const classPositionTypeList = computed(() => {
      const list = {}
      classifyList.value.forEach((classItem) => {
        list[classItem.value] = positionList.value.map((item) => {
          const newItem = JSON.parse(JSON.stringify(item))
          newItem.marketClassify = classItem.value
          newItem.marketClassifyName = classItem.label
          newItem.positionValue = newItem.value
          return newItem
        })
      })
      list['all'] = positionList.value.map((item) => {
        const newItem = JSON.parse(JSON.stringify(item))
        newItem.marketClassify = 'all'
        newItem.positionValue = newItem.value
        newItem.marketClassifyName = '全部'
        return newItem
      })
      return list
    })

    const currentClassifyList = computed(() => {
      return (props.selectList || []).reduce((prev, next) => {
        if (!prev.includes(next.marketClassify)) {
          prev.push(next.marketClassify)
        }
        return prev
      }, [])
    })

    const positionListWithClassify = computed(() => {
      return classPositionTypeList.value[classifySelected.value] || []
    })

    // 每次选择checkbox是判断当前事业部的岗位是否已经全选
    function handleCheckedPositionChange(val) {
      isAllPositionByClassify.value[classifySelected.value] = val.length && val.length === positionListWithClassify.value.length
      emit('update:selectList', currentSelectList.value)
    }

    function setCurrentList() {
      let _currentList = []
      currentClassifyList.value.forEach((classify) => {
        if (classPositionTypeList.value[classify]) {
          _currentList = _currentList.concat(
            classPositionTypeList.value[classify].filter((x) => {
              return props.selectList.some((item) => item.marketClassify === x.marketClassify && item.positionValue === x.positionValue)
            })
          )
        }
      })
      currentSelectList.value = _currentList
    }

    function handleClassfiySelect(val) {
      let obj = classifyList.value.find((item) => {
        return item.value === val
      })
      if (obj) {
        classifySelectedName.value = obj.label
      } else {
        classifySelectedName.value = '全部'
      }
    }
    function handleCheckAllPositionChange(val) {
      if (val) {
        positionListWithClassify.value.forEach((item) => {
          if (!currentSelectList.value.some((c) => item.positionValue === c.positionValue && item.marketClassify === c.marketClassify)) {
            currentSelectList.value.push(item)
          }
        })
      } else {
        positionListWithClassify.value.forEach((item) => {
          if (currentSelectList.value.some((c) => item.positionValue === c.positionValue && item.marketClassify === c.marketClassify)) {
            const index = currentSelectList.value.findIndex((c) => item.positionValue === c.positionValue && item.marketClassify === c.marketClassify)
            currentSelectList.value.splice(index, 1)
          }
        })
      }
      emit('update:selectList', currentSelectList.value)
    }

    onMounted(async () => {
      await getDictData()
      classifyList.value.forEach((classify) => {
        // 初始化isAllPositionByClassify
        isAllPositionByClassify.value[classify.value] = false
      })

      setCurrentList()
    })

    return {
      classifyList,
      classifySelected,
      classifySelectedName,
      isAllPositionByClassify,
      searchChannelName,
      classPositionTypeList,
      currentSelectList,
      positionListWithClassify,
      handleClassfiySelect,
      handleCheckedPositionChange,
      handleCheckAllPositionChange
    }
  }
})
</script>
<style lang="postcss" scoped>
.position-select {
  ::v-deep .el-checkbox-group div {
    line-height: 10px;
  }
}
.activeChannel {
  color: #f08519;
}
</style>
