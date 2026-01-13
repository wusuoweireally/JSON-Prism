# JSON Lens

一个基于 Vue 3 + Vite 的 JSON 可视化工具，支持源码高亮、交互树视图与节点图谱展示。

## 功能特性

- **输入与校验**：支持 JSON 字符串与 JS 对象字面量，提示解析错误行列。
- **源码视图**：语法高亮 + 行号展示，便于对照与阅读。
- **交互树视图**：可展开/折叠，显示类型与缩进参考线。
- **节点图谱**：基于 ECharts Tree，支持缩放与拖拽。
- **布局体验**：左右分栏，可拖拽调整宽度。

## 技术栈

- Vue 3 + Vite
- Sass (SCSS)
- Highlight.js
- ECharts

## 环境要求

- 已安装 Node.js（建议使用 LTS 版本）
- npm 或 yarn
- 现代浏览器（Chrome/Firefox/Edge/Safari）

## 本地运行

```bash
npm install
npm run dev
```

启动后访问终端提示的本地地址（默认 `http://localhost:5173`）。

## 构建与预览

```bash
npm run build
npm run preview
```

## 常用脚本

| 脚本命令               | 功能说明                       |
| ---------------------- | ------------------------------ |
| `npm run dev`          | 启动开发服务器（热更新）       |
| `npm run build`        | 构建生产版本（输出到 `dist/`） |
| `npm run preview`      | 本地预览生产构建结果           |
| `npm run lint`         | 执行 ESLint + Stylelint        |
| `npm run lint:js`      | ESLint 检查（JS/Vue）          |
| `npm run lint:style`   | Stylelint 检查（Vue/CSS/SCSS） |
| `npm run format`       | Prettier 自动格式化            |
| `npm run format:check` | Prettier 格式检查              |

## 项目结构

```
.
├── index.html
├── src
│   ├── App.vue
│   ├── main.js
│   ├── assets
│   │   └── main.scss
│   └── components
│       └── JsonNode.vue
├── vite.config.js
└── postcss.config.js
```

## 注意事项

- **安全提示**：为支持非标准 JSON，解析逻辑使用了 `new Function()`，仅建议在本地或可信环境中使用。
- **性能提示**：大型 JSON 数据会影响渲染性能，图谱视图更适合中小规模数据。
- **兼容性**：项目依赖现代浏览器对 ES6、Flex/Grid 的支持。
