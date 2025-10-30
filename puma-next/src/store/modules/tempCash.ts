import { useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';
import {TempCashModuleType} from "~/types/store";

export const useTempCashStore = defineStore('tempCashStore', {
    state: (): TempCashModuleType => ({
        tempCashes: useStorage('tempCashes', {} as any),
    }),
    actions: {
      setTempCash(tempCash: any, id: string) {
        if (!this.tempCashes[id]) {
          this.tempCashes[id] = tempCash;
        }
      },
      getTempCash(id: string) {
          if(this.tempCashes[id]) {{
            return this.tempCashes[id];
          }}
          return null;
      }
    }
})
