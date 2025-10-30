<template>
  <div class="brand-category">
    <field-pannel
      v-if="modal"
      :list="echoList"
      :disabled="disabled"
      closable
      :config="{
        label: 'brandCategoryName',
        value: 'brandCategoryCode'
      }"
      @open="open"
      @close="removeItem"
    ></field-pannel>
    <div v-else class="brand-category-chooseArea">
      <template v-if="multiple">
        <el-select
          v-model="currentVal"
          class="brand-category-chooseArea__select"
          multiple
          placeholder="请选择"
          clearable
          :disabled="disabled"
          filterable
          @change="changeBrandCategory"
        >
          <el-option v-for="item in flatData" :key="item.brandCategoryCode" :label="item.brandCategoryName" :value="item.brandCategoryCode"></el-option>
        </el-select>
      </template>
      <template v-else>
        <el-select
          v-model="singleValue"
          class="brand-category-chooseArea__select"
          placeholder="请选择"
          :disabled="disabled"
          clearable
          filterable
          @change="changeBrandCategory"
        >
          <el-option v-for="item in flatData" :key="item.brandCategoryCode" :label="item.brandCategoryName" :value="item.brandCategoryCode"></el-option>
        </el-select>
      </template>
    </div>
    <!-- 弹出层 -->
    <el-dialog title="选择品牌品类" append-to-body :visible.sync="visible" width="70vw" top="8vh" @close="close">
      <el-container>
        <el-main class="brand-category-chooseArea">
          <el-card :style="`height:${height + 82}px;overflow: auto;`">
            <el-collapse v-model="activeName">
              <el-collapse-item v-for="brandCategory in brandCategoryData" :key="brandCategory.code" :title="brandCategory.name" :name="brandCategory.name">
                <template v-if="multiple">
                  <el-checkbox-group v-model="currentVal">
                    <el-checkbox
                      v-for="item in brandCategory.children"
                      :key="item.id"
                      class="brand-category-chooseArea__checkbox"
                      :label="item.brandCategoryCode"
                      @change="(val) => changeBrandCategory(val, item)"
                    >
                      {{ item.brandCategoryName }}
                    </el-checkbox>
                  </el-checkbox-group>
                </template>
                <template v-else>
                  <el-radio-group v-model="singleValue">
                    <el-radio
                      v-for="item in brandCategory.children"
                      :key="item.id"
                      class="brand-category-chooseArea__radio"
                      :label="item.brandCategoryCode"
                      @change="(val) => changeBrandCategory(val, item)"
                    >
                      {{ item.brandCategoryName }}
                    </el-radio>
                  </el-radio-group>
                </template>
              </el-collapse-item>
            </el-collapse>
          </el-card>
        </el-main>
        <el-aside v-if="multiple" width="250px" class="brand-category-choosed">
          <el-card>
            <div slot="header">
              <span>已选择</span>
            </div>
            <div :style="`height:${height - 18}px;overflow: auto;`">
              <div v-for="(item, index) in selection" :key="item.brandCategoryCode">
                <el-tag closable class="brand-category-choosed__tag" @close="removeItem(item, index, false)">
                  {{ item.brandCategoryName }}
                </el-tag>
              </div>
            </div>
          </el-card>
        </el-aside>
      </el-container>
      <el-footer class="brand-category-button">
        <el-button @click="close">取 消</el-button>
        <el-button type="primary" @click="save">确 定</el-button>
      </el-footer>
    </el-dialog>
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
      removeItem,
      setInnerValue,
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
      if (!props.modal) {
        setInnerValue(currentVal.value, selection.value)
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
      activeName,
      height,
      visible,

      getBrandCategory,
      initData,
      removeItem,
      changeBrandCategory,
      open,
      save,
      close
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
  &-chooseArea {
    padding: 0;
    height: auto;
    &__select {
      width: 100%;
    }
  }
  &-choosed {
    &__tag {
      margin-bottom: 8px;
    }
  }
  &-button {
    padding-top: 16px;
    text-align: center;
  }
}
</style>
