# Workstation

个人工作台，使用 React、TypeScript 和 Vite。页面入口在 `src/app/App.tsx`，UIUX Lab 仅作为外部链接打开。

## 本地运行

使用 `.node-version` 和 `package.json` 指定的 Node.js 与 pnpm 版本。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

默认访问 [本地工作台](http://localhost:5173/Workstation/)。可通过 `VITE_APP_TITLE` 设置浏览器标签页标题。

## 检查与构建

```sh
pnpm lint
pnpm format:check
pnpm build
```

构建包含 TypeScript 检查，产物位于 `dist/`。GitHub Pages 使用 `/Workstation/` 作为站点路径。
