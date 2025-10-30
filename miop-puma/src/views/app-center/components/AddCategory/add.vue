<template>
  <el-dialog
    title="修改"
    :visible.sync="dialogVisible"
    width="85%"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm v-model="form" :formConfig="formConfig"></SchemaForm>
    <template v-for="(item, index) in form.brandCategoryList">
      <div :key="`${item.sourceChannel}${index}`">
        <SchemaForm
          :ref="`schemaForm${index}`"
          v-model="form.brandCategoryList[index]"
          :formConfig="brandCategoryConfig"
        >
          <template #row>
            <el-col :span="1" @click.native="addConfig">
              <svg-icon icon-class="add" class="text-2xl mt-2.5"></svg-icon>
            </el-col>
            <el-col :span="1" @click.native="removeConfig(index)" v-if="form.brandCategoryList.length > 1">
              <svg-icon icon-class="minus" class="text-2xl mt-2.5 text-commonRed"></svg-icon>
            </el-col>
          </template>
        </SchemaForm>
      </div>
    </template>

    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import SchemaForm from '@/components/form/SchemaForm'
import { booleanOptions } from '@/helper/constant'
import { mapGetters } from 'vuex'
import { DicType } from '@/helper/constant'
export default {
  components: {
    SchemaForm,
  },
  props: {
    id: {
      type: String,
      default: '',
    },
    data: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialogVisible: false,
      subAppChannelList: [],
      form: {
        subAppId: '',
        brandCategoryList: [
          {
            belongMarketClassify: '',
            brand: '',
            category: '',
            show: true,
          },
        ],
      },
      formConfig: {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'input',
              label: '子应用ID',
              key: 'subAppId',
              rules: [{ required: true, message: '请输入子应用id' }],
              span: 12,
              disabled: true,
            },
          ],
        ],
      },
    }
  },
  computed: {
    ...mapGetters(['dic']),
    brandCategoryConfig() {
      return {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'select',
              label: '事业线',
              options: this.dic(DicType.ROOT_market_classify),
              key: 'belongMarketClassify',
              clearable: true,
              span: 6,
            },
            {
              type: 'select',
              label: '品牌',
              key: 'brand',
              clearable: true,
              options: this.dic(DicType.ROOT_brand),
              span: 6,
            },
            {
              type: 'select',
              label: '品类',
              key: 'category',
              clearable: true,
              options: this.dic(DicType.ROOT_category),
              span: 6,
            },
          ],
        ],
      }
    },
  },
  created() {
    this.dialogVisible = true
    this.form.subAppId = this.id
    this.form.brandCategoryList = Object.assign(this.form.brandCategoryList, this.data)
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      const _validates = []
      for (let ref in this.$refs) {
        _validates.push(this.$refs[ref][0].validate())
      }
      Promise.all(_validates).then(() => {
        this.$emit('returnValue', this.form)
        this.handleClose()
      })
    },
    addConfig() {
      this.form.brandCategoryList.push({
        belongMarketClassify: '',
        brand: '',
        category: '',
        show: true,
      })
    },
    removeConfig(index) {
      this.form.brandCategoryList.splice(index, 1)
    },
  },
}
</script>
