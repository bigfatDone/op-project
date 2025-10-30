export const LoadScript = function (src: any, type = 'script', parent = 'head') { // eslint-disable-line no-param-reassign
    if (!src) return
    return new Promise((resolve, reject) => {
        let shouldAppend = false;
        let el: any;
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

        if (shouldAppend) { // @ts-ignore
            document[parent].appendChild(el);
        }
    });
};

export const loadCssFile=  (url:string)=> {
    // TODO: 这里是否要考虑处理资源加载失败的情况？
    const link = document.createElement("link")
    link.setAttribute("rel","stylesheet")
    link.setAttribute("type", "text/css")
    link.setAttribute("href", url)
    const heads = document.getElementsByTagName("head")
    if(heads.length){
        heads[0].appendChild(link)
    } else {
        document.documentElement.appendChild(link)
    }
}

export const unloadScript = function (src: string, type = 'script', parent = 'body') {
    if (!src) return
    return new Promise((resolve, reject) => {
        const el = document.querySelector(`${type}[src="${src}"]`);
        if (!el) {
            reject(false);
            return;
        }
        // @ts-ignore
        document[parent].removeChild(el);
        resolve(el);
    });
};
