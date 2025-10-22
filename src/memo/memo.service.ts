import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { MEMO_REPOSITORY } from '../common/tokens'; // DIトークン
import { CreateMemoDto } from './dto/create-memo.dto';
import { UpdateMemoDto } from './dto/update-memo.dto';
import { Memo } from './memo.types';
import type { MemoRepository } from './memo.repository';

// Controller から呼ばれて、Repository を通してデータ操作を行う。

@Injectable() // DIコンテナに登録されるクラス
export class MemoService {
  // Repository層を依存注入（Loki, Prismaなど実装を切り替え可能）
  constructor(@Inject(MEMO_REPOSITORY) private readonly repo: MemoRepository) {}

  /**
   * メモを新規作成
   * @param dto タイトルと本文
   * @returns 作成されたメモ
   */
  create(dto: CreateMemoDto): Promise<Memo> {
    // Repositoryのcreate()を呼び出し、DBに保存
    return this.repo.create({ title: dto.title, content: dto.content });
  }

  /**
   * 全メモを取得
   * @returns メモ一覧
   */
  findAll(): Promise<Memo[]> {
    return this.repo.findAll();
  }

  /**
   * 指定IDのメモを取得
   * @param id メモID
   * @throws NotFoundException メモが存在しない場合
   */
  async findOne(id: number): Promise<Memo> {
    const memo = await this.repo.findById(id);
    if (!memo) throw new NotFoundException('Memo not found'); // NestJSが404を返す
    return memo;
  }

  /**
   * メモを更新
   * @param id メモID
   * @param dto 更新内容
   * @returns 更新後のメモ
   */
  async update(id: number, dto: UpdateMemoDto): Promise<Memo> {
    const memo = await this.repo.update(id, dto);
    if (!memo) throw new NotFoundException('Memo not found');
    return memo;
  }

  /**
   * メモを削除
   * @param id メモID
   * @throws NotFoundException 存在しない場合
   */
  async remove(id: number): Promise<void> {
    const ok = await this.repo.delete(id);
    if (!ok) throw new NotFoundException('Memo not found');
  }
}
