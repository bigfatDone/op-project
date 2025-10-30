<template>
  <el-scrollbar wrapStyle="height:60vh;overflow-x: hidden;">
    <el-tree node-key="id"
             style="background-color: #f5f5f5;border-radius: 6px;"
             default-expand-all
             :data="varTree"
             @node-click="nodeClick($event, currentItem)"
             :props="defaultProps" ></el-tree>
  </el-scrollbar>
</template>

<script>
import { DefineConfig } from '../../api';

export default {
  name: 'OpAsideVerTree',
  model: {
    name: "value",
    event: "update"
  },
  props: {
    value: [Object, String],
    formKey: String,
    onlyTable: {
      type: Boolean,
      default: false,
    },
    onlyVer: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  watch: {
    formKey: {
      deep: true,
      handler(val) {
        console.log(val);
        if (val) this.formKey = val;
        this.getVarTree();
      },
    },
  },
  data() {
    return {
      varTree: null,
      visible: false,
      defaultProps: {
        children: 'children',
        label: 'desc',
      },
    };
  },
  computed: {
    currentItem: {
      get: function () {
        return this.value
      },
      set: function (val) {
        this.$emit("update", val)
      }
    }
  },
  mounted() {
    this.getVarTree();
  },
  beforeDestroy() {
    this.varTree = null;
    this.visible = false;
  },
  methods: {
    nodeClick(node) {
      let str = node.name
      if(node.parentId) {
       const pItem = this.findItemWithId(this.varTree, node.parentId);
        if (pItem && node.name) {
          str = `${pItem.name}.${node.name}`;
          // str = `${pItem.name}.get("${node.name}")`;
        }
      }
      this.currentItem = str
      this.$emit('node-click', node, str);
      this.visible = false;
    },
    async getVarTree() {
      if (!this.formKey) return;
      // if (import?.meta?.env?.DEV) {
      //   if (!this.formKey) throw Error('必须props 传入formKey！！！');
      // }else {
      //   return;
      // }
      const { status, data } = await this.$request().get(DefineConfig.varTree, { formKey: this.formKey });
      if (status) {
        // 仅仅变量
        if (this.onlyVer) {
          this.varTree = [data[1]];
        } else {
          this.varTree = this.onlyTable ? [data[0]] : data;
        }
      }
    },
    findItemWithId(list, id) {
      let temp;
      const f = (list, id) => {
        list.map((item) => {
          if (item.id === id) {
            temp = item;
          } else if (item.children && item.children.length) {
            f(item.children, id);
          }
        });
      };
      f(list, id);
      return temp;
    },
  },
};
</script>

<style scoped>
</style>
