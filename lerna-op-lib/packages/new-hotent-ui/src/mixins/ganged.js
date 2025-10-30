import utils from '../utils.js'
import CustomQuery from '../services/CustomQuery'

export default {
  props: {
    ganged: Object,
    props: {
      type: Object,
      default: function() {
        return {
          key: 'key',
          value: 'value',
        }
      },
    },
  },
  computed: {
    propKey: function() {
      if (this.props && this.props.key) {
        return this.props.key
      }
      return 'key'
    },
    propValue: function() {
      if (this.props && this.props.value) {
        return this.props.value
      }
      return 'value'
    },
  },
  methods: {
    /**
     * 执行关联查询
     * @param {Object} params 构建好的关联查询条件，传null时会采用默认方法构建查询参数
     * @param {Boolean} morph  是否按照valueBind/labelBind重新组织返回的options
     * @returns Promise  resolve(options)、reject(error)
     */
    doCustomQuery: function(params, morph) {
      if (!this.ganged || !this.ganged.alias) {
        return new Promise(resolve => resolve(null))
      }
      const paramsVal = params || this._prepareLoadParams(this.ganged.bind)
      return new Promise((resolve, reject) => {
        CustomQuery.load(this.ganged.alias, paramsVal)
          .then(data => {
            if (!morph) {
              // 直接返回原始数据
              resolve(data)
            } else {
              // 按照回填值来构建选项
              const options = []
              data.forEach(m => {
                const opt = {}
                if (this.ganged.valueBind) {
                  opt[this.propKey] = m[this.ganged.valueBind]
                }
                if (this.ganged.labelBind) {
                  opt[this.propValue] = m[this.ganged.labelBind]
                }
                options.push(opt)
              })
              resolve(options)
            }
          })
          .catch(error => {
            CustomQuery._throwException(error)
            reject(error)
          })
      })
    },
    // 准备查询参数
    _prepareLoadParams: function(condition) {
      let params = {}
      if (condition && !utils.isEmpty(condition)) {
        // 获取当前控件是否在子表某行中
        let { index } = utils.getSubScopeElAndIndex(this.$el)

        const pInst = utils.getOnlineFormInstance(this)
        Object.keys(condition).forEach(k => {
          const bindSet = condition[k]
          let val = null
          // 参数绑定是对象
          if (bindSet.constructor == Object) {
            const bindSetKey = bindSet['key']
            const defaultVal = bindSet['default']
            if (bindSetKey) {
              val =
                index == null
                  ? utils.getValueByPath(pInst, bindSetKey)
                  : utils.getValueByPath(pInst, bindSetKey, index)
            }
            if (val == null || val == undefined) {
              val = defaultVal
            }
          }
          // 参数绑定是字符串
          else if (bindSet.constructor == String) {
            val =
              index == null
                ? utils.getValueByPath(pInst, bindSet)
                : utils.getValueByPath(pInst, bindSet, index)
          }
          if (!utils.isEmpty(val)) {
            params[k] = val
          }
        })
      }
      return params
    },
  },
}
