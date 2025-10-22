import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MemoModule } from './memo/memo.module';

// アプリ全体のモジュール構成を定義
@Module({
  imports: [MemoModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
