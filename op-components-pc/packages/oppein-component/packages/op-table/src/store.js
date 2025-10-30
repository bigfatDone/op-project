const OP_TABLE_STORE = 'OP_TABLE_STORE'
class TableStore {
  constructor() {
    this.updateStore()
  }

  getDisplayedColumns(id) {
    return this.tableStore.displayColumnStore[id] || []
  }

  updateDisplayedColumns(id, data) {
    if (!id) {
      throw new Error('使用displayedColumns必须要有tableId')
    }
    this.updateStore()
    this.tableStore.displayColumnStore[id] = data
    localStorage.setItem(OP_TABLE_STORE, JSON.stringify(this.tableStore))
  }

  getColumns(id) {
    return this.tableStore.columnStore[id] || []
  }

  updateColmns(id, data) {
    if (!id) {
      return
    }
    this.updateStore()
    this.tableStore.columnStore[id] = data
    localStorage.setItem(OP_TABLE_STORE, JSON.stringify(this.tableStore))
  }

  updateStore() {
    if (localStorage.getItem(OP_TABLE_STORE)) {
      this.tableStore = JSON.parse(localStorage.getItem(OP_TABLE_STORE))
    } else {
      this.tableStore = {}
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
