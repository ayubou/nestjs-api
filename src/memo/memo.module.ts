import { Module } from '@nestjs/common';
import { MEMO_REPOSITORY } from '../common/tokens';
import { MemoController } from './memo.controller';
import { MemoService } from './memo.service';
import { LokiMemoRepository } from './memo.repository';

// NestJSのモジュール（機能単位のまとまり）。
// このファイルで Controller・Service・Repository の依存関係をまとめて登録する。

@Module({
  // HTTPエンドポイントを提供するコントローラ
  controllers: [MemoController],

  // DIコンテナに登録するプロバイダ（Service・Repositoryなど）
  providers: [
    MemoService, // ビジネスロジック層

    // MEMO_REPOSITORY というトークンが要求されたら
    // LokiMemoRepository のインスタンスを渡す
    {
      provide: MEMO_REPOSITORY,
      useClass: LokiMemoRepository,
    },
  ],
})
export class MemoModule {}
