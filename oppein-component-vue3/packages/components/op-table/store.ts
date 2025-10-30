const OP_TABLE_STORE = 'OP_TABLE_STORE'

export interface ColumnConfig {
  label: string
  prop: string
  fixed?: 'left' | 'right'
  init?: boolean
}

class TableStore {
  displayColumnStore: Record<string, string[]>
  columnStore: Record<string, ColumnConfig[]>
  constructor() {
    if (localStorage.getItem(OP_TABLE_STORE)) {
      const tableStore = JSON.parse(localStorage.getItem(OP_TABLE_STORE) as string)
      this.displayColumnStore = tableStore.displayColumnStore || {}
      this.columnStore = tableStore.columnStore || {}
    }
    else {
      this.displayColumnStore = {}
      this.columnStore = {}
    }
    this.updateStore()
  }

  get tableStore() {
    return {
      displayColumnStore: this.displayColumnStore,
      columnStore: this.columnStore,
    }
  }

  getDisplayedColumns(id: string) {
    return this.displayColumnStore[id] || []
  }

  updateDisplayedColumns(id: string, data: string[]) {
    if (!id) {
      throw new Error('使用displayedColumns必须要有tableId')
    }
    this.updateStore()
    this.displayColumnStore[id] = data
    localStorage.setItem(OP_TABLE_STORE, JSON.stringify(this.tableStore))
  }

  getColumns(id: string) {
    return this.tableStore.columnStore[id] || []
  }

  updateColumns(id: string, data: ColumnConfig[]) {
    if (!id) {
      return
    }
    this.updateStore()
    this.tableStore.columnStore[id] = data
    localStorage.setItem(OP_TABLE_STORE, JSON.stringify(this.tableStore))
  }

  updateStore() {
    if (localStorage.getItem(OP_TABLE_STORE)) {
      const tableStore = JSON.parse(localStorage.getItem(OP_TABLE_STORE) as string)
      this.displayColumnStore = tableStore.displayColumnStore || {}
      this.columnStore = tableStore.columnStore || {}
    }
    else {
      this.displayColumnStore = {}
      this.columnStore = {}
    }
    if (!this.tableStore.displayColumnStore) {
      this.tableStore.displayColumnStore = {}
    }
    if (!this.tableStore.columnStore) {
      this.tableStore.columnStore = {}
    }
  }
}

export default TableStore
