<div align="center">
<img width="200" src="https://gitee.com/chu1204505056/image/raw/master/logo/vab.svg" alt="VAB"/>
<h1>PUMA NEXT</h1>
</div>

## 🔈 关于 PUMA-next
- 是一个微前端项目，基于shop-vite为主应用、ass跑项目为子应用
- 无界官网：https://wujie-micro.github.io/doc/
- 官方说明文档
-  https://vue-admin-beautiful.com/shop-vite-book/
  密码 zxwkfc 回车

## 🔈 开发步骤建议

### 预备环境

- nginx配置 项目需要通过nginx反向代理实现允许允许跨域
- nodejs 18.x+

### 安装nginx
> 建议使用Homebrew安装nginx，相关了解 https://brew.sh/
```bash
# 安装nginx
brew install nginx

# 修改配置文件，参考nginx.conf配置信息
vi /opt/homebrew/etc/nginx/nginx.conf

# 检查配置是否正确
nginx -t

# 启动nginx
nginx
```

### nginx.conf
> 「proxy_pass」此项配置就是你的ASSP访问链接，可以任意端口，本地服务，其他照旧，多个子应用，多分配置即可
```nginx configuration
server {
    	listen 8088;
      server_name abc.oppein.com

    	location / {
         proxy_pass http://abc.oppein.com:8080;

        	# 配置跨域支持
        	add_header 'Access-Control-Allow-Origin' '*';
        	add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS';
        	add_header 'Access-Control-Allow-Headers' 'Origin, X-Requested-With, Content-Type, Accept, Authorization';

        	# 处理预检请求
        	if ($request_method = 'OPTIONS') {
            		add_header 'Access-Control-Allow-Origin' '*';
            		add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS';
            		add_header 'Access-Control-Allow-Headers' 'Origin, X-Requested-With, Content-Type, Accept, Authorization';
            		add_header 'Access-Control-Max-Age' 1728000;
            		add_header 'Content-Type' 'text/plain charset=UTF-8';
            		add_header 'Content-Length' 0;
            		return 204;
        	}
      	}
    }

```
