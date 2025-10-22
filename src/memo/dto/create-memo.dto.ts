import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

// POST /memos で受け取るデータを検証するDTO。
// class-validator でバリデーションルールを定義する。
export class CreateMemoDto {
  // モックサーバのレスポンスを定義
  @ApiProperty({ example: 'タイトル', maxLength: 100 })
  @IsString() // 文字列でなければエラー
  @MaxLength(100) // 最大100文字まで
  title!: string;

  @ApiProperty({ example: '本文', maxLength: 1000 })
  @IsString()
  @IsNotEmpty() // 空文字列もエラー
  @MaxLength(100)
  content: string;
}
