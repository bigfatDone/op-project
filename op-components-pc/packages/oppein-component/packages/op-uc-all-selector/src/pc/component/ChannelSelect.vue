<template>
  <div class="position-select">
    <span>事业部：</span>
    <el-select v-model="classifySelected" placeholder="请选择事业部" clearable size="small" @change="handleClassfiySelect">
      <el-option key="all" label="全部" value="all"></el-option>
      <el-option v-for="item in classifyList" :key="item.value" :label="item.label" :value="item.value"></el-option>
    </el-select>
    <el-input v-model="searchChannelName" style="width: 200px; margin: 0 10px" placeholder="请输入渠道名称进行搜索" clearable></el-input>
    <el-button type="primary" @click="searchCurrentChannel">查询</el-button>
    <el-button type="info" @click="resetSearchChannelName">重置</el-button>
    <div class="job-head">
      <el-checkbox v-model="isAllPositionByClassify[classifySelected]" size="small" @change="handleCheckAllPositionChange">全选</el-checkbox>
    </div>
    <div class="jobs-box">
      <el-col
        v-for="(item, index) in currentClassPositionTypeList[classifySelected]"
        :key="index"
        style="margin-bottom: 4px"
        :span="6"
        :class="{
          activeChannel: currentSelectList.find((x) => x.channelCode === item.channelCode && x.marketClassify === item.marketClassify)
        }"
      >
        <div style="cursor: pointer" @click="addChannel(item)">
          <span>{{ item.channelName }}</span>
        </div>
      </el-col>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref, computed, watch, onMounted } from 'vue-demi'
import { getChannelData } from '~pkg/op-channel-select/src/hooks/useChannelSelect'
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
    const { ROOT_market_classify: classifyList, getDictData } = useDictData(['ROOT_market_classify'])
    const { flatData: channelData, getChannel } = getChannelData()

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
        list[classItem.value] = channelData.value.map((item) => {
          const newItem = JSON.parse(JSON.stringify(item))
          newItem.marketClassify = classItem.value
          newItem.marketClassifyName = classItem.label
          return newItem
        })
      })
      list['all'] = channelData.value.map((item) => {
        const newItem = JSON.parse(JSON.stringify(item))
        newItem.marketClassify = 'all'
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

    const channelListWithClassify = computed(() => {
      return classPositionTypeList.value[classifySelected.value] || []
    })

    function searchCurrentChannel() {
      confirmSearchChannelName.value = searchChannelName.value
      isAllPositionByClassify.value[classifySelected.value] = false
    }

    function addChannel(item) {
      const hadSelect = currentSelectList.value.find((x) => x.channelCode === item.channelCode && x.marketClassify === item.marketClassify)
      if (hadSelect) {
        const _currentSelectList = []
        currentSelectList.value.forEach((item) => {
          if (hadSelect.channelCode !== item.channelCode || hadSelect.marketClassify !== item.marketClassify) {
            _currentSelectList.push(item)
          }
        })
        currentSelectList.value = _currentSelectList
      } else {
        currentSelectList.value.push(item)
      }
      emit('update:selectList', currentSelectList.value)
    }

    function resetSearchChannelName() {
      searchChannelName.value = ''
      confirmSearchChannelName.value = ''
      currentSelectList.value = []
      for (let key in isAllPositionByClassify.value) {
        isAllPositionByClassify.value[key] = false
      }
      emit('update:selectList', currentSelectList.value)
    }

    function setCurrentList() {
      let _currentList = []
      currentClassifyList.value.forEach((classify) => {
        if (classPositionTypeList.value[classify]) {
          _currentList = _currentList.concat(
            classPositionTypeList.value[classify].filter((x) =>
              props.selectList.some((item) => item.marketClassify === x.marketClassify && item.channelCode === x.channelCode)
            )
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
        channelListWithClassify.value.forEach((item) => {
          if (!currentSelectList.value.some((c) => item.id === c.id && item.marketClassify === c.marketClassify)) {
            currentSelectList.value.push(item)
          }
        })
      } else {
        channelListWithClassify.value.forEach((item) => {
          if (currentSelectList.value.some((c) => item.id === c.id && item.marketClassify === c.marketClassify)) {
            const index = currentSelectList.value.findIndex((c) => item.id === c.id && item.marketClassify === c.marketClassify)
            currentSelectList.value.splice(index, 1)
          }
        })
      }
      emit('update:selectList', currentSelectList.value)
    }

    onMounted(async () => {
      await getDictData()
      getChannel()
      setCurrentList()
    })

    return {
      classifyList,
      channelData,
      classifySelected,
      classifySelectedName,
      isAllPositionByClassify,
      searchChannelName,
      classPositionTypeList,
      currentSelectList,
      searchCurrentChannel,
      resetSearchChannelName,
      handleClassfiySelect,
      addChannel,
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
