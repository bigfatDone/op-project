import { ref, computed } from 'vue-demi'
import formApi from '@/api/form'

export default function useFilterResult(data) {
  const keyList = ref([])
  const selectedKey = ref('')
  const keyMap = ref({})
  const tableMap = ref({})

  const getKeyList = id => {
    formApi.getPermissionList(id).then(res => {
      keyList.value = res.table.reduce((prev, next) => {
        const tableName = next.relation === 'MAIN' ? next.name : 'sub_' + next.name
        tableMap.value[tableName] = next.description
        const filedList = next.entityFieldList.map(item => {
          keyMap.value[`${tableName}.${item.name}`] = `${item.description || item.customFieldName}`
          return {
            label: `${item.description || item.customFieldName}(${tableName}.${item.name})`,
            value: `${tableName}.${item.name}`,
          }
        })
        prev.push(...filedList)
        return prev
      }, [])
      console.log(tableMap.value)
    })
  }

  const filterDiffResult = computed(() => {
    if (!selectedKey.value) {
      return data.value
    } else {
      const result = data.value.filter(x => x.key.indexOf(selectedKey.value) > -1)
      return result
    }
  })

  const translateKeyName = key => {
    const keyPath = key.split('.')
    if (keyPath.length === 3) {
      // 子表字段
      console.log(`${keyPath[1]}.${keyPath[2]}`)
      return {
        keyName: keyMap.value[`${keyPath[1]}.${keyPath[2]}`] || '',
        tableName: `${tableMap.value[keyPath[0]]} - ${tableMap.value[keyPath[1]]}`,
      }
    } else if (keyPath.length === 2) {
      // 主表字段
      return {
        keyName: keyMap.value[key] || '',
        tableName: tableMap.value[keyPath[0]] + (tableMap.value[keyPath[1]] ? ` - ${tableMap.value[keyPath[1]]}` : ''),
      }
    }
    return {
      keyName: '',
      tableName: '',
    }
  }

  return {
    getKeyList,
    keyList,
    selectedKey,
    translateKeyName,

    filterDiffResult,
  }
}
