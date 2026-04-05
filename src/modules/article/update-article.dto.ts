import { PartialType } from '@nestjs/mapped-types';
import { CreateArticleDto } from './create-article.dto';
import { IsOptional, IsUUID, IsEnum } from 'class-validator';
import { ArticleStatus } from 'src/common/enums/article-status.enum';

export class UpdateArticleDto extends PartialType(CreateArticleDto) {
  @IsOptional()
  @IsEnum(ArticleStatus)
  status?: ArticleStatus;

  @IsOptional()
  @IsUUID('4')
  authorId?: string | null;

  @IsOptional()
  @IsUUID('4')
  categoryId?: string | null;
}