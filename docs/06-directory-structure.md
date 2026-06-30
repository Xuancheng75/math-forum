# 目录结构与职责

D:\modelwork\
├── README.md              # 项目说明文档
├── dev-logs\              # 开发日志目录（按日期命名）
│   └── YYYY-MM-DD.md
├── docs\                  # 项目标准文档
│   ├── 01-requirements.md
│   ├── 02-tech-stack.md
│   ├── 03-design-guide.md
│   ├── 04-api-spec.md
│   ├── 05-db-schema.md
│   ├── 06-directory-structure.md
│   └── 07-dev-steps.md
├── client\                # React 前端项目
│   ├── public\            # 静态资源
│   ├── src\
│   │   ├── components\    # 共用组件（Header, Footer, Card, Editor 等）
│   │   ├── pages\         # 页面组件
│   │   │   ├── Home\           # 首页
│   │   │   ├── Login\          # 登录页
│   │   │   ├── Register\       # 注册页
│   │   │   ├── Zone\           # 分区帖子列表
│   │   │   ├── PostDetail\     # 帖子详情
│   │   │   ├── CreatePost\     # 发帖页
│   │   │   ├── Resources\      # 资料库
│   │   │   ├── Notifications\  # 通知
│   │   │   └── Admin\          # 管理后台
│   │   ├── contexts\     # React Context（AuthContext 等）
│   │   ├── utils\        # 工具函数
│   │   └── styles\       # 全局样式
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── server\                # Node.js 后端项目
│   ├── src\
│   │   ├── index.js       # 入口文件
│   │   ├── routes\        # 路由定义
│   │   │   ├── auth.js
│   │   │   ├── posts.js
│   │   │   ├── comments.js
│   │   │   ├── resources.js
│   │   │   ├── notifications.js
│   │   │   └── admin.js
│   │   ├── controllers\   # 控制器逻辑
│   │   ├── middleware\     # 中间件（auth.js, admin.js）
│   │   └── utils\         # 工具函数
│   ├── prisma\
│   │   └── schema.prisma  # 数据模型
│   ├── package.json
│   └── .env               # 环境变量
└── uploads\               # 用户上传文件存储
