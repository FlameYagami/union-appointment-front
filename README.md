
<h4 align="center">基于SpringBoot+Vue3前后端分离的Java快速开发框架</h4>

## 平台简介

* 本仓库为前端技术栈 [Vue3](https://v3.cn.vuejs.org) + [Element Plus](https://element-plus.org/zh-CN) + [Vite](https://cn.vitejs.dev) 版本。

## 前端运行

```bash
# 安装依赖
npm install

# 启动服务
npm run dev

# 构建测试环境 npm run build:stage
# 构建生产环境 npm run build:prod
# 前端访问地址 http://localhost:8333
```
### 路由模块

 路由名称名称规则:  

- 路由文件路径的大驼峰写法 

- 每个路由文件都需要使用 

  ```js
  defineOptions({name: '路由名称'})
  ```

- index文件 在后面加上 Page 加以区分

> 示例:  
>
> *src\views\system\dict\index.vue*  =>>  **SystemDictPage**
>
> *src\views\system\dict\data.vue*  =>>  **SystemDictData**
