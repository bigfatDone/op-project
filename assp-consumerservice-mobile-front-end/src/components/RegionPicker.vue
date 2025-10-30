<template>
  <wd-cell :required="required"
           :readonly="readonly"
           :title="title"
           @click="show=true"
           :value="regionText ? regionText : placeholder" is-link></wd-cell>
  <wd-popup v-model="show" height="450px" position="bottom" z-index="999">
    <view class="title-panel">
      <text class="btn cancel" @tap="show=false">取消</text>
      <text class="btn submit" @tap="confirm">确定</text>
    </view>
    <picker-view v-if="show" :indicator-style="indicatorStyle" :value="current" @change="bindChange" class="picker-view">
      <template v-for="(column, i) in list">
        <picker-view-column v-if="column.length" :key="i">
          <view class="item" v-for="(item,index) in column" :key="index">{{item.name}}</view>
        </picker-view-column>
      </template>
    </picker-view>
  </wd-popup>
</template>

<script setup>
import {computed, onMounted, ref, watch} from "vue";
import {useRegionDexie} from "../hooks/useRegionDexie";
import {__DEV__} from "../utils/constant";

const props = defineProps({
  modelValue: {
    type: String,
    default: ""
  },
  regionText: {
    type: String,
    default: ""
  },
  title: {
    type: String,
    default: "所属区域"
  },
  required: {
    type: Boolean,
    default: false
  },
  readonly: {
    type: Boolean,
    default: false
  },
  placeholder: {
    type: String,
    default: "请选择所属区域"
  },
  divider: {
    type: String,
    default: '-'
  }
})
const emits = defineEmits(["update:modelValue", "update:regionText"])
const region = computed({
  get: function () {
    if(props.modelValue) {
      const provincial = `${props.modelValue.slice(0,2)}0000000000`,
        municipal = `${props.modelValue.slice(0,4)}00000000`,
        district =  `${props.modelValue.slice(0,6)}000000`,
        streets = `${props.modelValue.slice(0,9)}000`;
      return ["1", provincial, municipal, district, streets]
    }
  },
  set: function (val) {
    console.log('computed region:', val)
    emits("update:modelValue", val)
  }
})
const regionText = computed({
  get: function () {
    return props.regionText
  },
  set: function (val) {
    emits("update:regionText", val)
  }
})


const list = ref([])
const show = ref(false)
const indicatorStyle = `height: 50px;`
const { getListByPid } = useRegionDexie()

onMounted( async () => {
  // 初始化
  if(!props.modelValue) {
    init()
  } else {
    await init(region.value.slice(0,4))
    setReginText()
  }
})

watch(() => props.modelValue, function (value) {
  if(value && Array.isArray(region.value) && region.value.length && region.value[0] === "1") {
    init(region.value.slice(0,4)).then(() => {
      setReginText()
    })
  }
}, { deep: true, immediate: true })
async function init(ids=["1", "110000000000", '110100000000', "110101000000"]) {
  const idsPromise = []
  ids.map(id => idsPromise.push(getListByPid(id)))
  list.value = await Promise.all(idsPromise)
  if(__DEV__) {
    console.log(':::::::::::::::::', list.value)
  }
}

function setReginText() {
  current.value = list.value.map((item, index) => item.findIndex(_ => _.id === region.value[index+1]))
  if(!regionText.value) {
    const listLength = list.value.length
    if(list.value[listLength-1] && current.value[listLength-1] !== null && list.value[listLength-1][current.value[listLength-1]]) {
      regionText.value = list.value[listLength-1][current.value[listLength-1]].pidsName.replace("中国.", "")
    }
  }
}
async function fetchData(regionPid, count) {
  const _list = []
  let temp = [];
  while (count <= 3) {
    temp = await getListByPid(regionPid)
    if(temp && Array.isArray(temp) && temp.length) {
      regionPid = temp[0].id
    }
    _list.push(temp)
    count++
  }
  return _list
}

const current = ref([0,0,0,0])
function bindChange(e) {
  const indexList = e.detail.value
  const startDiffIndex = findDifferenceIndex(current.value, indexList)
  const startIndex = startDiffIndex === 3 ? 3 : startDiffIndex+1
  if(startDiffIndex < 3) {
    const startId = list.value[startDiffIndex][indexList[startDiffIndex]].id
    fetchData(startId, startIndex).then(_list => {
      let sIndex = 0
      for (let i = startIndex; i<=3; i++) {
        list.value[i] = _list[sIndex] || []
        indexList[i] = 0
        sIndex++
      }
      current.value = indexList
    })
  }
}

function findDifferenceIndex(arr1, arr2) {
  let index = 0;
  while (index < arr1.length && arr1[index] === arr2[index]) {
    index++;
  }
  return index;
}

function confirm() {
  const _list = list.value.map((item, index) => item[current.value[index]]).filter(item => item)
  const lastRes = _list[_list.length-1]
  region.value = lastRes.id
  show.value = false
  regionText.value = lastRes.pidsName.replace("中国.", "")
}

</script>
<style lang="scss" scoped>
.title-panel {
  display: flex;
  justify-content: space-between;
  height: 45px;
  background-color: #ffffff;
  align-items: center;
  padding: 0 10px;
  box-sizing: border-box;
  width: 100%;
  text:first-child{
    color: #666666;
  }
  text:last-child{
    color: var(--primary-color);
  }
}
.picker-view {
  width: 750rpx;
  height: 600rpx;
  margin-top: 20rpx;
  background-color: #f5f5f5;
}
.item {
  line-height: 100rpx;
  text-align: center;
}
</style>
