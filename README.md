# NestJS-API（LokiJS）

NestJS 学習用プロジェクト。  
LokiJS を使ったファイルベースのモックDBで CRUD API を構築。

## 🧩 構成概要

```
[Controller] → HTTPリクエストを受ける
↓
[Service] → ビジネスロジック（Repository呼び出し）
↓
[Repository] → LokiJSによるデータ操作
↓
[LokiJSファイルDB] → memos.db に永続化
```

## ⚙️ 開発コマンド

```bash
# 依存関係インストール
npm install

# 開発サーバ起動（ホットリロード有）
npm run start:dev

# アクセス
http://localhost:3000

```

## 🧪 API動作確認（curl）

```bash
# 全件取得（GET）
curl -X GET http://localhost:3000/memos

# 新規登録（POST）
curl -X POST http://localhost:3000/memos \
  -H "Content-Type: application/json" \
  -d '{"title":"初メモ","content":"LokiJS動いた！"}'

# ID指定で1件取得（GET /:id）
curl -X GET http://localhost:3000/memos/1761116058267

# 更新（PATCH）
curl -X PATCH http://localhost:3000/memos/1761116058267 \
  -H "Content-Type: application/json" \
  -d '{"content":"内容を更新したよ"}'

# 削除（DELETE）
curl -X DELETE http://localhost:3000/memos/1761116058267

```

### 📘 Swagger（APIドキュメント）

ブラウザで：[http://localhost:3000/docs](http://localhost:3000/docs)

- `memos` タグ → 「Try it out」で直接APIをテスト可能
- 自動生成: `@nestjs/swagger` により `main.ts` で設定済み

## 📁 補足

- モックDB：memos.db はプロジェクト直下に自動生成
- 型定義/DIトークン：src/common/tokens.ts にて定義
