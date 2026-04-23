# vibetime

基于 `Vite + React 19 + TypeScript` 的前端仪表盘项目，路由使用 `TanStack Router`。

## 技术栈

- React 19
- TypeScript（strict）
- TanStack Router（code-based routes）
- ESLint 9（flat config + typescript-eslint）
- Prettier
- Vitest + Testing Library

## 路由

- `/` 总览
- `/sessions` 会话
- `/models` 模型
- `/cost` 成本
- `/settings` 设置

## 本地开发

```bash
bun install
bun run dev
```

## 质量脚本

```bash
bun run lint
bun run typecheck
bun run test
bun run format:check
bun run check
```

## 构建

```bash
bun run build
bun run preview
```
