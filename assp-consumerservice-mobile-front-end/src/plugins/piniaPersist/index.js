const isH5 = typeof alert === 'function'
const updateStorage = (strategy, store, options = {}) => {
  const storage = strategy.storage;
  const storeKey = strategy.key || store.$id;
  // 是否执行自定义储存
  const isCustomStorage = isH5 || options?.enforceCustomStorage;

  if (strategy.paths) {
      const partialState = strategy.paths.reduce((finalObj, key) => {
          finalObj[key] = store.$state[key];
          return finalObj;
      }, {});
      if (isCustomStorage && storage) {
          storage.setItem(storeKey, JSON.stringify(partialState))
      } else {
          uni.setStorage({ key: storeKey, data: JSON.stringify(partialState) });
      }
  } else if (isCustomStorage && storage) {
      storage.setItem(storeKey, JSON.stringify(store.$state))
  } else {
      uni.setStorage({ key: storeKey, data: JSON.stringify(store.$state) })
  }
}


export default ({ options, store }) => {
    if (options.persist?.enabled) {
        const defaultStrategy = [
            {
                key: store.$id,
                storage: options.persist?.H5Storage || window?.sessionStorage,
            },
        ]

        const strategies = options.persist?.strategies?.length
            ? options.persist?.strategies
            : defaultStrategy

        strategies.forEach((strategy) => {
            const storage = strategy.storage || options.persist?.H5Storage || window?.sessionStorage
            const storeKey = strategy.key || store.$id
            let storageResult
            if (isH5 || options.persist?.enforceCustomStorage) {
                storageResult = storage.getItem(storeKey)
            } else {
                storageResult = uni.getStorageSync(storeKey)
            }

            if (storageResult) {
                store.$patch(JSON.parse(storageResult))
                updateStorage(strategy, store, options.persist)
            }
        })

        store.$subscribe(
            () => {
                strategies.forEach((strategy) => {
                    updateStorage(strategy, store, options.persist)
                })
            },
            { detached: !!options.persist?.detached }
        )
    }
}