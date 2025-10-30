<template>
  <div class="skill-select">
    <el-checkbox v-if="isCheckAll" v-model="checkAll" :indeterminate="isIndeterminate" @change="handleCheckAllChange">{{ checkAllText }}</el-checkbox>
    <el-checkbox-group v-model="selectedList" style="margin: 10px 0" @change="handleCheckedChange">
      <el-row>
        <el-col v-for="(item, index) in flatData" :key="index" :span="8" style="margin: 5px 0">
          <el-checkbox :label="item">{{ item.brandName }}-{{ item.categoryName }}</el-checkbox>
        </el-col>
      </el-row>
    </el-checkbox-group>
  </div>
</template>
<script>
import { computed, defineComponent, ref } from 'vue-demi'
import { getBrandCategoryData } from '~pkg/op-brand-category-select/src/hooks/useBrandCategory'
export default defineComponent({
  props: {
    value: {
      type: Array,
      default: () => []
    },
    isCheckAll: {
      type: Boolean,
      default: false
    },
    checkAllText: {
      type: String,
      default: '全部'
    },
    allSkillsList: {
      type: Array,
      default: () => []
    }
  },
  setup(props, { emit }) {
    const { flatData, getBrandCategory } = getBrandCategoryData()
    getBrandCategory()

    const isIndeterminate = ref(false)
    const checkAll = ref(false)

    const selectedList = computed({
      get: () => {
        return flatData.value.filter((x) => props.value.some((item) => item.brandCode === x.brandCode && item.categoryCode === x.categoryCode))
      },
      set: (val) => {
        emit('input', val)
      }
    })

    function handleCheckAllChange(val) {
      selectedList.value = val ? props.allSkillsList : []
      isIndeterminate.value = false
    }
    function handleCheckedChange(value) {
      if (!props.isCheckAll) return
      let checkedCount = value.length
      checkAll.value = checkedCount === props.allSkillsList.length
      isIndeterminate.value = checkedCount > 0 && checkedCount < props.allSkillsList.length
    }

    return {
      flatData,
      isIndeterminate,
      checkAll,
      selectedList,
      handleCheckAllChange,
      handleCheckedChange
    }
  }
})
</script>
<style lang="postcss" scoped></style>
