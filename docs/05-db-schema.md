# 数据库表结构设计

## 数据模型总览

### User（用户）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 自增主键 |
| username | String (unique) | 用户名 |
| password | String | 密码（加密存储） |
| email | String (unique) | 邮箱 |
| ageGroup | String | 年龄段：6-12/13-18/18-22/22+ |
| role | String | 角色：user/admin |
| createdAt | DateTime | 注册时间 |

### Post（帖子）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 自增主键 |
| title | String | 标题 |
| content | String | 内容（Markdown） |
| ageGroup | String | 所属年龄段分区 |
| authorId | Int (FK) | 发帖人 |
| createdAt | DateTime | 发布时间 |

### Comment（评论/回复）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 自增主键 |
| content | String | 内容（Markdown） |
| postId | Int (FK) | 所属帖子 |
| authorId | Int (FK) | 评论人 |
| createdAt | DateTime | 评论时间 |

### Resource（资料库条目）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 自增主键 |
| title | String | 标题 |
| type | String | 类型：file/link/wiki |
| content | String? | Wiki 文章内容 |
| url | String? | 外部链接 |
| filePath | String? | 上传文件路径 |
| ageGroup | String | 适用年龄段 |
| authorId | Int (FK) | 上传人 |
| createdAt | DateTime | 创建时间 |

### Notification（通知）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 自增主键 |
| userId | Int (FK) | 接收通知的用户 |
| type | String | 通知类型：reply |
| message | String | 通知内容 |
| relatedPostId | Int? | 相关帖子 |
| isRead | Boolean | 是否已读 |
| createdAt | DateTime | 通知时间 |
