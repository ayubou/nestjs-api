import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

// PATCH /memos/:id で受け取るデータ。
// 更新は部分的になることが多いので @IsOptional() を付ける。
export class UpdateMemoDto {
  @ApiPropertyOptional({ example: '新しいタイトル', maxLength: 100 })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  title?: string;

  @ApiPropertyOptional({ example: '本文を更新', maxLength: 1000 })
  @IsString()
  @IsOptional()
  @MaxLength(1000)
  content?: string;
}
