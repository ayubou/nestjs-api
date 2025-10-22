import { Test } from '@nestjs/testing';
import { MemoService } from '../memo.service';
import { MEMO_REPOSITORY } from '../../common/tokens';
import type { MemoRepository } from '../memo.repository';

// MemoServiceのユニットテスト。Repositoryはモック化して依存を切る。
describe('MemoService', () => {
  let service: MemoService;
  let repo: jest.Mocked<MemoRepository>;

  beforeEach(async () => {
    // Repositoryのモックを用意
    const repoMock: jest.Mocked<MemoRepository> = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    // NestJSのテストモジュールを構築
    const moduleRef = await Test.createTestingModule({
      providers: [
        MemoService,
        { provide: MEMO_REPOSITORY, useValue: repoMock },
      ],
    }).compile();

    service = moduleRef.get(MemoService);
    repo = moduleRef.get(MEMO_REPOSITORY);
  });

  // テストケースの開始。名前は「create: 正しく作成できる」。
  it('create: 正しく作成できる', async () => {
    // repo.create() の戻り値を設定
    repo.create.mockResolvedValue({
      id: 1,
      title: 't',
      content: 'c',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const res = await service.create({ title: 't', content: 'c' });
    // repo.createが引数（{ title: 't', content: 'c' }）で呼ばれたかを確認
    expect(repo.create).toHaveBeenCalledWith({ title: 't', content: 'c' });
    // サービスから返ってきた結果 res の title が 't' であることを確認
    expect(res.title).toBe('t');
  });

  it('findOne: メモが無い時は404 (NotFoundException)', async () => {
    // repo.findById（モック関数）の戻り値をセット
    repo.findById.mockResolvedValue(null);
    // テスト対象：service.findOne(999) を呼び出し、Promise が例外を投げるか確認
    await expect(service.findOne(999)).rejects.toThrow('Memo not found');
  });

  it('update: 更新できる', async () => {
    const now = new Date();
    // repo.update()（モック関数）の戻り値をセット
    repo.update.mockResolvedValue({
      id: 1,
      title: 't',
      content: 'u',
      createdAt: now,
      updatedAt: now,
    });
    const res = await service.update(1, { content: 'u' });
    // repo.updateが、引数 (1, { content: 'u' }) で呼ばれたかを確認
    expect(repo.update).toHaveBeenCalledWith(1, { content: 'u' });
    // service.update()の戻り値res.contentフィールドが'u'であることを確認
    expect(res.content).toBe('u');
  });

  it('remove: 削除で存在しない時は404', async () => {
    // 削除対象が見つからない場合（false）
    repo.delete.mockResolvedValue(false);
    // Memo not foundエラーでreject想定
    await expect(service.remove(1)).rejects.toThrow('Memo not found');
  });
});
