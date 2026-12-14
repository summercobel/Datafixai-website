# 物料大师 DataFix 官网

DataFix 工业物料数据清洗平台的中文官网，包含三维物料展示、清洗示例、解决方案、数据安全、定价和常见问题。前端使用 HTML、CSS 和原生 JavaScript。

## 本地预览

在仓库根目录启动静态服务器，然后打开 [本地页面](http://localhost:8080/)。

```sh
python -m http.server 8080 --directory public
```

## 部署与离线打包

将 `public/` 设为静态站点的根目录即可部署。页面无需安装前端依赖或执行构建命令。

如需生成可离线打开的单文件版本，请安装 Python 3 和 Node.js，在仓库根目录运行以下命令。

```sh
python bundle.py
```

脚本会校验套餐信息和本地资源，并生成 `release/DataFix-Web.zip`。解压后打开 `DataFix.html`，即可离线查看演示、切换物料并下载示例。微信二维码、登录、订阅、隐私政策与服务条款需要联网。

## 现站对接

- 仅替换营销页面。保留 /fix/ 下的原有应用、接口、会话、支付与原有服务器设置。
- 旧入口 /features 和 /pricing 通过对应目录的 index.html 转到 /#features 和 /#pricing。服务器应支持目录索引，也可将这两个路径直接重定向至对应锚点。
- 登录、免费试用与套餐订阅沿用 https://datafixai.com/fix/login 和 https://datafixai.com/fix/profile 。套餐由用户在原有系统内选择和购买。
- 企业版咨询展示现有官方电话、邮箱与微信二维码。二维码引用 https://datafixai.com/code.jpg ，上线时请保留该资源。
- 演示为浏览器本地示例，未调用清洗 API，不收集客户文件。实际清洗在现有系统中进行。
- 对外替换前请核实品牌标志和平台公布的性能口径，检查原有登录、订阅、备案、微信咨询及服务协议入口。原站套餐价格、配额、支持内容和计费规则保持不变。

## 内容与素材

- public/index.html 保存页面文案、定价表、联系信息及原有业务链接。
- public/style.css 管理布局、字体、颜色与移动端显示。
- public/app.js 保存三种物料示例及页面交互，public/art.js 负责首屏颗粒动效。
- 页面中的数字和英文优先使用 Arial，未安装时使用系统无衬线字体。中文按设备使用苹方、微软雅黑或思源黑体等字体。
- public/assets 保存原官网的透明 PNG 标志、浏览器图标和三张定制的金属物料渲染图。
- studio 目录为可选的 Blender 4.3 模型生成源文件。可在该目录使用下列命令生成透明 PNG，再按需转为同名 WebP。渲染脚本默认使用 Linux 上的 Liberation Sans 字体，在其他系统可通过环境变量 DATAFIX_FONT 指定本机字体路径。

```sh
blender -b -P studio.py -- bearing 1560 168
blender -b -P studio.py -- bolt 1280 128
blender -b -P studio.py -- gear 1280 128
```

请在 `public/` 目录下维护网站源文件。更新后可重新运行打包脚本生成离线版本。
