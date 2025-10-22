import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CreateMemoDto } from './dto/create-memo.dto';
import { UpdateMemoDto } from './dto/update-memo.dto';
import { MemoService } from './memo.service';

// HTTPリクエストを受け取る層。
// Service層に処理を委譲して、レスポンスを返す。
// Swagger用デコレータを使ってAPIドキュメントを自動生成できる。

@ApiTags('memos') // Swagger上で"memos"カテゴリとして表示される
@Controller('memos') // APIのベースパス（例：/memos）
export class MemoController {
  constructor(private readonly memoService: MemoService) {}

  /**
   * メモ作成
   * POST /memos
   * @param dto リクエストボディ（タイトル・本文）
   */
  @Post()
  create(@Body() dto: CreateMemoDto) {
    // ValidationPipe により dto の型・バリデーションが自動適用される
    return this.memoService.create(dto);
  }

  /**
   * メモ一覧取得
   * GET /memos
   */
  @Get()
  // ApiOkResponseは「このエンドポイントは正常に成功したとき（HTTP 200 OK）、
  // どんなレスポンスを返すのか」を Swagger ドキュメントに伝えるためのアノテーション。
  @ApiOkResponse({ description: 'List all memos' })
  findAll() {
    return this.memoService.findAll();
  }

  /**
   * 単一メモ取得
   * GET /memos/:id
   * @param id メモID（URLパラメータ）
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    // ParseIntPipeで文字列→数値に変換、エラー時は400 Bad Request
    return this.memoService.findOne(id);
  }

  /**
   * メモ更新
   * PATCH /memos/:id
   * @param id メモID
   * @param dto 更新内容（タイトル・本文）
   */
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMemoDto) {
    return this.memoService.update(id, dto);
  }

  /**
   * メモ削除
   * DELETE /memos/:id
   * @param id メモID
   */
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.memoService.remove(id);
  }
}
