import type { Collection } from 'lokijs';
import Loki from 'lokijs';
import { Memo } from './memo.types';

// LokiJSを使った簡易DB層。
// Repositoryインターフェース。Service層はこれ経由でDBを扱う。
// （※テスト向けの設定)「this: void」は対象の関数がthisを使わないことを宣言
export interface MemoRepository {
  create(
    this: void,
    data: Omit<Memo, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Memo>;
  findAll(this: void): Promise<Memo[]>;
  findById(this: void, id: number): Promise<Memo | null>;
  update(
    this: void,
    id: number,
    data: Partial<Omit<Memo, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<Memo | null>;
  delete(this: void, id: number): Promise<boolean>;
}

// LokiJS実装。ファイルに自動保存する設定（memos.db）
export class LokiMemoRepository implements MemoRepository {
  private db: Loki;
  private memos: Collection<Memo>;

  constructor() {
    // データベースを初期化
    // autosaveをONにして、データが1秒ごとに自動保存される。
    this.db = new Loki('memo.db', {
      autoload: true, // 起動時にロード
      autosave: true, // 自動保存ON
      autosaveInterval: 1000, // 1秒ごとに保存
    });

    // 既存コレクションがあれば使う。なければ作成。
    const found = this.db.getCollection<Memo>('memos');
    this.memos =
      found ?? this.db.addCollection<Memo>('memo', { indices: ['id'] });
  }

  /**
   * 一意なID生成
   * @returns ID
   */
  private genId(): number {
    return Date.now();
  }

  /**
   * メモ新規登録
   * @param data メモデータ
   * @returns 登録したメモ
   */
  create(data: Omit<Memo, 'id' | 'createdAt' | 'updatedAt'>): Promise<Memo> {
    const now = new Date();
    // DBに保存するデータを生成
    const memo: Memo = {
      id: this.genId(),
      createdAt: now,
      updatedAt: now,
      ...data,
    };
    // LokiJSのコレクションに挿入（メモリ上に保存）
    this.memos.insert(memo);
    // autosaveを有効にしているが、念のため補助的に保存
    this.db.saveDatabase();

    // 非同期インターフェースと合わせるため Promise.resolve で包む
    return Promise.resolve(memo);
  }

  /**
   * メモ一覧を取得（新しい順）
   * @returns 全メモ一覧データ
   */
  findAll(): Promise<Memo[]> {
    // createdAt の降順で並べ替え
    const list = this.memos.chain().simplesort('createdAt', true).data();

    return Promise.resolve(list);
  }

  /**
   * 指定IDのメモを取得
   * @param id メモID
   * @returns 見つかったメモ or null
   */
  findById(id: number): Promise<Memo | null> {
    const found = this.memos.findOne({ id }) ?? null;

    return Promise.resolve(found);
  }

  /**
   * メモを更新
   * @param id メモID
   * @param data メモの更新内容
   * @returns 更新後のメモ or null
   */
  update(
    id: number,
    data: Partial<Omit<Memo, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<Memo | null> {
    // 該当するメモを取得
    const memo = this.memos.findOne({ id });
    if (!memo) return Promise.resolve(null);
    // 更新内容をマージし、更新日時を上書き
    Object.assign(memo, data, { updatedAt: new Date() });
    // LokiJSコレクションを更新
    this.memos.update(memo);
    // ディスクにも保存
    this.db.saveDatabase();

    return Promise.resolve(memo);
  }

  /**
   * メモを削除
   * @param id メモID
   * @returns 削除成功ならtrue、存在しなければfalse
   */
  delete(id: number): Promise<boolean> {
    const memo = this.memos.findOne({ id });
    if (!memo) return Promise.resolve(false);
    // 該当メモを削除
    this.memos.remove(memo);
    // ファイルに保存
    this.db.saveDatabase();

    return Promise.resolve(true);
  }
}
