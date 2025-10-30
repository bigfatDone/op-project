declare module 'vue' {
  // GlobalComponents for Volar
  export interface GlobalComponents {
    OpTable: typeof import('../packages/vue-component-plus')['OpTable']
    OpColumn: typeof import('../packages/vue-component-plus')['OpColumn']
    OpFormItemWrap: typeof import('../packages/vue-component-plus')['OpFormItemWrap']
    OpTableHeaderConfig: typeof import('../packages/vue-component-plus')['OpTableHeaderConfig']
    createAdvanceSearch: typeof import('../packages/vue-component-plus')['createAdvanceSearch']
  }
}

export {}
