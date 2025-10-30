import mergeWith from 'lodash/mergeWith';
import { __Error } from '@/helper/show';

export const mergeConfigData = (object, sources) => mergeWith(object, sources, (obj, src) => {
  if (Array.isArray(obj)) {
    return src;
  }
});

export const getBpmnNodeInstance = function () {
  let currentVNode = this.$root;
  let targetVNode = this;
  while (currentVNode.$children.length) {
    currentVNode.$children.map((child, index) => {
      currentVNode = child;
    });
    // console.log(':::::::::::', currentVNode?.$vnode?.tag);
    // 定义/模型根节点
    if (currentVNode.$vnode?.tag.indexOf('bpmEditor') !== -1
            || currentVNode.$vnode?.tag.indexOf('op-edit-flow-define') !== -1) {
      targetVNode = currentVNode;
    }
  }
  return targetVNode;
};

const MONACO_EDITOR_BASE = 'https://cdn.staticfile.org/monaco-editor/0.33.0/min/vs';
export const MONACO_EDITOR_STYLE = `${MONACO_EDITOR_BASE}/editor/editor.main.min.css`;
export const MONACO_EDITOR_LOADER = `${MONACO_EDITOR_BASE}/loader.js`;

export const loadMonaco = async (callback) => {
  await LoadScript(MONACO_EDITOR_STYLE, 'style');
  await LoadScript(MONACO_EDITOR_LOADER);

  const evalMonaco = `
        require.config({ paths: { 'vs': MONACO_EDITOR_BASE }});
        require.config({ 'vs/nls': { availableLanguages: { '*': 'zh-cn' } }});
        require(["vs/editor/editor.main"], async (monaco) => {
          await callback(monaco)
        });
        `;
  eval(evalMonaco);
};

export const unLoadMonaco = () => {
  const scripts = Array.from(document.querySelectorAll('script')).filter((i) => i.src && i.src.indexOf('monaco-editor') !== -1);
  const styles = Array.from(document.querySelectorAll('style')).filter((i) => i.src && i.src.indexOf('monaco-editor') !== -1);
  scripts.map((el) => {
    document.head.removeChild(el);
  });
  styles.map((el) => {
    document.head.removeChild(el);
  });
};
export const LoadScript = function (src, type = 'script', parent = 'head') { // eslint-disable-line no-param-reassign
  return new Promise((resolve, reject) => {
    let shouldAppend = false; let
      el;
    if (type === 'script') {
      el = document.querySelector(`script[src="${src}"]`);
      if (!el) {
        el = document.createElement('script');
        el.type = 'text/javascript';
        el.async = true;
        el.src = src;
        shouldAppend = true;
      } else if (el.hasAttribute('data-loaded')) {
        resolve(el);
        return;
      }
    }
    if (type === 'style') {
      el = document.querySelector(`style[src="${src}"]`);
      if (!el) {
        el = document.createElement('style');
        el.type = 'text/css';
        // el.async = true;
        el.setAttribute('src', src);
        shouldAppend = true;
      } else if (el.hasAttribute('data-loaded')) {
        resolve(el);
        return;
      }
    }

    el.addEventListener('error', reject);
    el.addEventListener('abort', reject);
    el.addEventListener('load', () => {
      el.setAttribute('data-loaded', true);
      resolve(el);
    });

    if (shouldAppend) document[parent].appendChild(el);
  });
};

export const unloadScript = function (src, type = 'script', parent = 'body') {
  return new Promise((resolve, reject) => {
    const el = document.querySelector(`${type}[src="${src}"]`);
    if (!el) {
      reject();
      return;
    }
    document[parent].removeChild(el);
    resolve();
  });
};
