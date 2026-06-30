# API 接口规范

## 基础信息
- 基础路径：/api
- 数据格式：JSON
- 认证方式：JWT Bearer Token
- 状态码：200（成功）、201（创建成功）、400（参数错误）、401（未认证）、403（无权限）、404（未找到）、500（服务器错误）

## 用户接口

### POST /api/auth/register
注册新用户
`json
{ "username": "string", "password": "string", "email": "string", "ageGroup": "6-12|13-18|18-22|22+" }
`

### POST /api/auth/login
用户登录
`json
{ "username": "string", "password": "string" }
`
返回 JWT Token。

### GET /api/user/profile
获取当前用户信息（需认证）

## 帖子接口

### GET /api/posts?ageGroup=xx&page=1&limit=20
获取帖子列表，可按年龄段筛选、分页。

### POST /api/posts
创建新帖子（需认证）
`json
{ "title": "string", "content": "string", "ageGroup": "string" }
`

### GET /api/posts/:id
获取帖子详情。

### POST /api/posts/:id/comments
回复帖子（需认证）
`json
{ "content": "string" }
`

## 资料库接口

### GET /api/resources?ageGroup=xx&type=file|link|wiki
获取资料列表。

### POST /api/resources
创建资料条目（需认证）。

### POST /api/resources/upload
上传文件（需认证）。

## 通知接口

### GET /api/notifications
获取当前用户通知列表（需认证）。

### PUT /api/notifications/:id/read
标记通知为已读。

## 管理接口

### DELETE /api/admin/posts/:id
删除帖子（需管理员权限）。

### PUT /api/admin/users/:id/ban
封禁用户（需管理员权限）。
