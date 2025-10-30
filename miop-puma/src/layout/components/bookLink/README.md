# bookLink组件功能说明
## 一、业务背景
  为满足puma平台的使用者可以更方便地查阅各个功能模块的操作手册，所以开发了bookLink组件。如图所示：
  ![Alt text](./img/image-1.png)
 ## 二、实现功能
  bookLink组件实现了根据用户点击左边不同的菜单时，右上角的下拉按钮就会立马提供对应的操作指引手册。
  ### 2.1 支持功能
1. 左边菜单和操作指引手册实时响应；
2. 一个菜单支持绑定一个或多个操作手册；
  ## 三、代码逻辑
 ![Alt text](./img/image.png)
  ### 3.1 booklink路由绑定操作手册数组代码说明
 name：操作手册名称<br>
 href：操作手册地址<br>
 在路由中meta对象中添加booklink属性。这里booklink是一个数组，`就可以满足一个路由绑定一个或者多个操作手册`。后续可以灵活的去增加修改删除booklink数组中的对象。修改绑定的操作手册
  ### 3.1 booklink组件代码核心说明 
  ```
watch: { 
    $route(route) { //监听路由对象，当左边菜单点击发生变化时触发路由监听。
      if (route) {
        let bookLinkObject = null
        bookLinkObject = route.matched.find((item) => item.meta.bookLink) //找到当前的路由树，找到有bookLink属性的对象
        if (bookLinkObject !== null && bookLinkObject !== undefined) {
          this.bookLinkLists = bookLinkObject.meta.bookLink // 拿到的booklink数组并赋值给下拉按钮绑定的属性
        }
      }
    },
  },
  ```
