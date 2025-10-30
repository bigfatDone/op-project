<template>
  <div class="brand-category">
    <field-pannel
      :list="echoList"
      :disabled="disabled"
      :config="{
        label: 'brandCategoryName',
        value: 'brandCategoryCode'
      }"
      @open="open"
    ></field-pannel>
    <van-popup :value="visible" round position="bottom" :close-on-click-overlay="false">
      <van-nav-bar title="" @click-left="close" @click-right="save">
        <template #left>
          <p class="">取消</p>
        </template>
        <template #right>
          <span class="">确认</span>
        </template>
      </van-nav-bar>
      <div :style="`height:${height + 82}px;overflow: auto;`">
        <van-collapse v-model="activeName" style="">
          <van-collapse-item v-for="brandCategory in brandCategoryData" :key="brandCategory.code" :title="brandCategory.name" :name="brandCategory.name">
            <template v-if="multiple">
              <van-checkbox-group v-model="currentVal" direction="horizontal">
                <van-checkbox v-for="item in brandCategory.children" :key="item.id" :name="item.brandCategoryCode" shape="square" icon-size="14px">
                  {{ item.brandCategoryName }}
                </van-checkbox>
              </van-checkbox-group>
            </template>
            <template v-else>
              <van-radio-group v-model="singleValue" direction="horizontal" @change="(val) => changeBrandCategory(val)">
                <van-radio v-for="item in brandCategory.children" :key="item.id" :name="item.brandCategoryCode" icon-size="14px">
                  {{ item.brandCategoryName }}
                </van-radio>
              </van-radio-group>
            </template>
          </van-collapse-item>
        </van-collapse>
        <div style="height: 100px"></div>
      </div>
    </van-popup>
  </div>
</template>
<script>
import { defineComponent, ref, onMounted } from 'vue-demi'
import { getBrandCategoryData, useSelect } from '../hooks/useBrandCategory'
import useModal from '@/hooks/useModal'
import FieldPannel from '@/components/common/FieldPannel/index.vue'
import props from '../props'
export default defineComponent({
  name: 'OpBrandCategorySelect',

  components: {
    FieldPannel
  },
  props: { ...props },
  setup(props) {
    const height = ref(500)
    const { brandCategoryData, flatData, getBrandCategory } = getBrandCategoryData(props.filtersFunc)

    const {
      currentVal,
      selection,
      echoList,
      singleValue,
      activeName,

      initData,
      handleSingleSelect,
      handleSubmit
    } = useSelect(flatData, props)

    const { visible, open, close } = useModal(props)

    onMounted(() => {
      getBrandCategory().then(() => {
        initData()
      })
    })

    /**
     * methods
     */
    const changeBrandCategory = (val) => {
      if (!props.multiple) {
        handleSingleSelect(val)
      }
    }

    const save = () => {
      handleSubmit()
      close()
    }
    return {
      brandCategoryData,
      flatData,
      currentVal,
      selection,
      echoList,
      singleValue,
      height,
      visible,
      activeName,

      initData,
      getBrandCategory,
      changeBrandCategory,
      open,
      close,
      save
    }
  }
})
</script>
<style lang="postcss" scoped>
.brand-category {
  &-preview {
    cursor: pointer;
    border: 1px solid var(--sub-color);
    padding: 4px;
    border-radius: 4px;
    &__tag {
      margin-right: 10px;
    }
    .placeholder {
      font-size: 12px;
      padding-left: 12px;
      color: var(--placeholder-color);
    }
    &--disabled {
      background-color: var(--disabled);
      cursor: not-allowed;
    }
  }
}
</style>
