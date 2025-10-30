/**
 * @description: 动态导入components
 * @author sundan
 */

import unpluginAutoImport from 'unplugin-auto-import/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import unpluginVueComponent from 'unplugin-vue-components/vite'

export const createUnPlugin = (env: Record<string, string>) => {
  return [
    unpluginAutoImport({
      imports: [
        'vue',
        'pinia',
        'vue-i18n',
        'vue-router',
        '@vueuse/core',
        {
          axios: [['default', 'axios']],
        },
      ],
      dts: './auto-imports.d.ts',
      dirs: ['src/hooks'],
    }),
    unpluginVueComponent({
      // 将公用组件放到library/components文件夹下即可实现自动导入
      // 一定要注意导入的越多网页加载也慢，如无必要请勿修改此配置
      dirs: ['library/components', 'src/plugins', 'src/**/vabAutoComponents'],
      dts: './components.d.ts',
      resolvers: [
        ElementPlusResolver({
          importStyle: false, // 必须设置false，否则会严重影响开发体验
        }),
      ],
    }),
  ]
}
