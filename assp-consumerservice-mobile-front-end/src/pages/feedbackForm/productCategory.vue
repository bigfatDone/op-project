<template>
  <view class="popup-content">
    <view class="category-box">
      <view class="categories">
        <view
          v-for="(item, index) in categories.filter(_ => _.effective === 1)"
          :key="index"
          :class="['categories-item', currentCategory.label === item.label ? 'categories-item__active' : '']"
          @click="onCategory(item, index)"
        >
          {{ item.label }}
        </view>
      </view>

      <view
        v-if="currentCategoryIndex != null && categories[currentCategoryIndex] && categories[currentCategoryIndex].children"
        class="sub-categories"
      >
        <wd-checkbox-group
          v-model="checkboxValue"
          :border-bottom="true"
          cell
          @change="checkboxChange"
        >
          <wd-checkbox
            v-for="(item, index) in categories[currentCategoryIndex].children.filter(_ => _.effective === 1)"
            :key="index"
            checked-color="#ff771c"
            :modelValue="item.value"
          >{{item.label}}</wd-checkbox>
        </wd-checkbox-group>
      </view>
    </view>
    <safe-bottom-button
      text="确定"
      @click="onconfirm"
    />
  </view>
</template>

<script setup>
import { nextTick, ref, unref} from "vue";
import SafeBottomButton from "../../components/SafeBottomButton.vue";
import {onLoad} from "@dcloudio/uni-app";
import {__GET} from "../../service/request";

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
})
const categories = ref([])
const currentCategoryIndex = ref(0)
const currentCategory = ref(null)
const checkboxValue = ref([])
const checkboxGroup = ref({})

onLoad(async function (query) {
// 加载字典
  await getUCDictCOTreeListByRegexpLeftCode()
  // 初始化回填信息
  try {
    if (query && query.list) {
      const backFillList = JSON.parse(query.list)
      backFillList.map(_ => {
        // 首次赋值
        if(!checkboxValue.value.length) {
          checkboxValue.value = _.children.map(sub => sub.value)
        }
        checkboxGroup.value[_.value] = _.children.map(sub => sub.value)
      })
    }
  } catch (e) {
    // 数据结构错误，不做处理
    console.log(e)
  }
})
// 字典接口请求方法
async function getUCDictCOTreeListByRegexpLeftCode() {
  const resp = await __GET('/mtdsbase/internal/cache/getUCDictCOTreeListByRegexpLeftCode?code=ROOT_ASSP_CS_goods_category')
  if (resp.status && resp.data && resp.data && resp.data[0]) {
    categories.value = resp.data[0].children.map(_c => {
      return {
        id: _c.id,
        label: _c.label,
        value: _c.value,
        effective: _c.effective,
        children: _c.children.map(_subC => {
          return {
            id: _subC.id,
            label: _subC.label,
            value: _subC.value,
            effective: _subC.effective,
          }
        })
      }
    })
    currentCategory.value = categories.value[0]
  }
  return resp
}

// 选择一级分类
function onCategory(item, index) {
  currentCategoryIndex.value = index
  currentCategory.value = item
  checkboxValue.value = checkboxGroup.value[item.value]
}

// 二级分类监听
const checkboxChange = ({ value }) => {
  checkboxGroup.value[currentCategory.value.value] = value
}
const onconfirm = () => {
  // 向填报页面发送分类更新事件，并返回到填报页面
  const _categories = JSON.parse(JSON.stringify(categories.value)) // 深拷贝
  const _checkboxValueList = _categories.map(category => {
    const currentKey = category.value
    const tempValues = checkboxGroup.value[currentKey]
    category.children = category.children.filter(_ => tempValues && Array.isArray(tempValues) && tempValues.includes(_.value))
    return category
  }).filter(_c => _c.children.length)
  // 推送事件到上一页
  uni.$emit('update:category', unref(_checkboxValueList))
  uni.navigateBack({ delta: 1 })
}
</script>

<style lang="scss">
page {
  height: 100%;
  width: 100%;
}
</style>
<style lang="scss" scoped>
.popup-content{
  background-color: #ffffff;
  height: 100%;
  display: flex;
  .category-box {
    display: flex;
    height: 100%;
    width: 100%;
    .categories {
      width: 128px;
      &-item {
        padding: 8px 10px;
        border-bottom: solid 1px #f5f5f5;
        font-size: 12px;
        font-weight: 600;
        &__active {
          color: #ffffff;
          background-color: var(--primary-color);
        }
      }
    }
    .sub-categories{
      flex: 1;
      background-color: #f5f5f5;
      border-top-left-radius: 12px;
      border-top-right-radius: 12px;
      padding: 10px;
      box-sizing: border-box;
    }
  }
}
:deep(.wd-checkbox + .wd-checkbox) {
  border-top: solid 1px #ededed;
}
</style>
