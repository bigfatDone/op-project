<template>
  <div class="field-pannel" :class="{ 'field-pannel--disabled': disabled }" @click="() => $emit('open')">
    <template v-if="list.length">
      <div
        v-for="(item, index) in list"
        :key="item[config.value]"
        :style="{
          backgroundColor: color
        }"
        class="field-pannel__tag"
      >
        <span>{{ item[config.label] }}</span>
        <div v-if="closable && !disabled" class="close" @click.prevent.stop="() => $emit('close', item, index)">
          <svg-icon icon-class="close" class="icon"></svg-icon>
        </div>
      </div>
    </template>
    <template v-else>
      <div class="placeholder">{{ placeholder }}</div>
    </template>
  </div>
</template>
<script>
export default {
  name: 'FieldPannel',
  props: {
    placeholder: {
      type: String,
      default: '请选择'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    closable: {
      type: Boolean,
      default: false
    },
    list: {
      type: Array,
      default: () => []
    },
    config: {
      type: Object,
      default: () => {
        return {
          label: 'label',
          value: 'value'
        }
      }
    },
    color: {
      type: String,
      default: 'var(--tag-color)'
    }
  }
}
</script>
<style lang="postcss" scoped>
.field-pannel {
  border: 1px solid var(--sub-color);
  padding: 0 4px 2px;
  border-radius: 4px;
  &__tag {
    font-size: 12px;
    line-height: 12px;
    padding: 4px 6px;
    display: inline-block;
    margin-right: 8px;
    color: #909399;
    border-radius: 4px;
    span {
      vertical-align: middle;
    }
    .close {
      display: inline-block;
      cursor: pointer;
      border-radius: 50%;
      line-height: 0;
      overflow: hidden;
      border-color: transparent;
      background-color: #c0c4cc;
      vertical-align: middle;
      margin-left: 4px;
      :hover {
        background-color: #909399;
      }
    }
  }
  &--disabled {
    background-color: var(--disabled);
    cursor: not-allowed;
  }
  .placeholder {
    font-size: 12px;
    padding-left: 12px;
    color: var(--placeholder-color);
  }
}
</style>
