import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { MemoModule } from '../src/memo/memo.module';
import { MEMO_REPOSITORY } from '../src/common/tokens';
import type { Memo } from '../src/memo/memo.types';
import type { MemoRepository } from '../src/memo/memo.repository';
import type { Server } from 'http';

// E2Eテスト。HTTP経由で /memos を叩く。永続DB(Loki)のかわりにInMemory実装でテスト。

// テスト専用ストア
class InMemoryMemoRepository implements MemoRepository {
  private store: Memo[] = [];
  private id = 1;

  create(data: Omit<Memo, 'id' | 'createdAt' | 'updatedAt'>): Promise<Memo> {
    const now = new Date();
    const m: Memo = { id: this.id++, createdAt: now, updatedAt: now, ...data };
    this.store.push(m);
    return Promise.resolve(m);
  }

  findAll(): Promise<Memo[]> {
    return Promise.resolve(
      [...this.store].sort((a, b) => +b.createdAt - +a.createdAt)
    );
  }

  findById(id: number): Promise<Memo | null> {
    return Promise.resolve(this.store.find((m) => m.id === id) ?? null);
  }

  update(
    id: number,
    data: Partial<Omit<Memo, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<Memo | null> {
    const m = this.store.find((x) => x.id === id);
    if (!m) return Promise.resolve(null);
    Object.assign(m, data, { updatedAt: new Date() });
    return Promise.resolve(m);
  }

  delete(id: number): Promise<boolean> {
    const idx = this.store.findIndex((x) => x.id === id);
    if (idx < 0) return Promise.resolve(false);
    this.store.splice(idx, 1);
    return Promise.resolve(true);
  }
}

describe('Memo E2E', () => {
  let app: INestApplication;

  // テストセットアップ
  beforeAll(async () => {
    // MemoModule をそのまま読み込みつつ、リポジトリ実装だけ差し替え
    const modRef = await Test.createTestingModule({
      imports: [MemoModule],
    })
      // RepositoryをInMemoryに差し替え（Lokiのファイル依存を避ける）
      .overrideProvider(MEMO_REPOSITORY)
      .useClass(InMemoryMemoRepository)
      .compile();

    app = modRef.createNestApplication();
    // 本番と同じValidationPipeを適用
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      })
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // APIのレスポンス用にJSON版の型を用意（Date→string）
  type MemoJson = {
    id: number;
    title: string;
    content: string;
    createdAt: string;
    updatedAt: string;
  };

  // メモ作成できるか
  it('POST /memos → 201', async () => {
    const res = await request(app.getHttpServer() as unknown as Server)
      .post('/memos')
      .send({ title: 't', content: 'c' })
      .expect(201);

    // any警告対策
    const body = res.body as MemoJson;

    expect(body.title).toBe('t');
    // idがundefinedでないこと
    expect(body.id).toBeDefined();
  });

  // 一覧取得できるか
  it('GET /memos → 200', async () => {
    const res = await request(app.getHttpServer() as unknown as Server)
      .get('/memos')
      .expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    const body = res.body as MemoJson[];
    // 1件以上あればOK
    expect(body.length).toBeGreaterThanOrEqual(1);
  });

  // 個別取得できるか。存在しない時は404になるか
  it('GET /memos/:id → 200 or 404', async () => {
    // メモ作成（201）
    const created = await request(app.getHttpServer() as unknown as Server)
      .post('/memos')
      .send({ title: 'x', content: 'y' })
      .expect(201);

    // 作成したidでGET → 200
    await request(app.getHttpServer() as unknown as Server)
      .get(`/memos/${(created.body as MemoJson).id}`)
      .expect(200);
    // 適当なid:99999でGET → 404
    await request(app.getHttpServer() as unknown as Server)
      .get('/memos/99999')
      .expect(404);
  });

  // 部分更新できるか
  it('PATCH /memos/:id → 200', async () => {
    // メモ作成（201）
    const created = await request(app.getHttpServer() as unknown as Server)
      .post('/memos')
      .send({ title: 'before', content: 'before' })
      .expect(201);

    // 部分更新
    const res = await request(app.getHttpServer() as unknown as Server)
      .patch(`/memos/${(created.body as MemoJson).id}`)
      .send({ content: 'after' })
      .expect(200);

    // 返ってきたbodyのcontentが'after'になってること
    expect((res.body as MemoJson).content).toBe('after');
  });

  // 削除できるか。削除後に同じIDでメモを取得した場合に404を返すか
  it('DELETE /memos/:id → 200 → GET /memos/:id → 404', async () => {
    // メモ作成（201）
    const created = await request(app.getHttpServer() as unknown as Server)
      .post('/memos')
      .send({ title: 'del', content: 'del' })
      .expect(201);
    const body = created.body as MemoJson;

    // DELETE（200）
    await request(app.getHttpServer() as unknown as Server)
      .delete(`/memos/${body.id}`)
      .expect(200);

    // 同じメモidでGET → 404
    await request(app.getHttpServer() as unknown as Server)
      .get(`/memos/${body.id}`)
      .expect(404);
  });
});
