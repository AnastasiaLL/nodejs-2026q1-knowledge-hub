import { 
  Injectable, 
  NotFoundException, 
  BadRequestException,
  Inject,
  forwardRef
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { ArticleStatus } from '../../common/enums/article-status.enum';
import { UserService } from '../user/user.service';
import { Article, ArticleResponse, ArticleFilters } from 'src/common/interfaces/article.interface';
import { CreateArticleDto } from './create-article.dto';
import { UpdateArticleDto } from './update-article.dto';

@Injectable()
export class ArticleService {
  private articles: Article[] = [];

  constructor(
    @Inject(forwardRef(() => UserService))
    private userService: UserService,
  ) {}

  async create(createArticleDto: CreateArticleDto): Promise<ArticleResponse> {
    const { title, content, status = ArticleStatus.DRAFT, authorId = null, categoryId = null, tags = [] } = createArticleDto;

    // Validate author if provided
    if (authorId) {
      try {
        await this.userService.findOne(authorId);
      } catch (error) {
        throw new BadRequestException('Author not found');
      }
    }

    const now = Date.now();
    const article: Article = {
      id: randomUUID(),
      title,
      content,
      status,
      authorId,
      categoryId,
      tags,
      createdAt: now,
      updatedAt: now,
    };

    this.articles.push(article);
    return this.toResponse(article);
  }

  async findAll(filters: ArticleFilters = {}, page: number = 1, limit: number = 10, sortBy: string = 'createdAt', order: 'ASC' | 'DESC' = 'DESC'): Promise<{ data: ArticleResponse[]; total: number; page: number; limit: number }> {
    let filteredArticles = [...this.articles];

    // Apply filters
    if (filters.status) {
      filteredArticles = filteredArticles.filter(article => article.status === filters.status);
    }

    if (filters.categoryId) {
      filteredArticles = filteredArticles.filter(article => article.categoryId === filters.categoryId);
    }

    if (filters.tag) {
      filteredArticles = filteredArticles.filter(article => article.tags.includes(filters.tag!));
    }

    // Apply sorting
    filteredArticles.sort((a, b) => {
      const aValue = a[sortBy as keyof Article];
      const bValue = b[sortBy as keyof Article];
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return order === 'ASC' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      }
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return order === 'ASC' ? aValue - bValue : bValue - aValue;
      }
      
      return 0;
    });

    const total = filteredArticles.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedArticles = filteredArticles.slice(startIndex, endIndex);

    return {
      data: paginatedArticles.map(article => this.toResponse(article)),
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<ArticleResponse> {
    if (!this.isValidUUID(id)) {
      throw new BadRequestException('Invalid article ID');
    }

    const article = this.articles.find(article => article.id === id);
    if (!article) {
      throw new NotFoundException('Article not found');
    }

    return this.toResponse(article);
  }

  async update(id: string, updateArticleDto: UpdateArticleDto): Promise<ArticleResponse> {
    if (!this.isValidUUID(id)) {
      throw new BadRequestException('Invalid article ID');
    }

    const index = this.articles.findIndex(article => article.id === id);
    if (index === -1) {
      throw new NotFoundException('Article not found');
    }

    const article = this.articles[index];
    
    // Validate author if being updated
    if (updateArticleDto.authorId) {
      try {
        await this.userService.findOne(updateArticleDto.authorId);
      } catch (error) {
        throw new BadRequestException('Author not found');
      }
    }

    const updatedArticle: Article = {
      ...article,
      ...updateArticleDto,
      tags: updateArticleDto.tags || article.tags,
      updatedAt: Date.now(),
    };

    this.articles[index] = updatedArticle;
    return this.toResponse(updatedArticle);
  }

  async delete(id: string): Promise<void> {
    if (!this.isValidUUID(id)) {
      throw new BadRequestException('Invalid article ID');
    }

    const index = this.articles.findIndex(article => article.id === id);
    if (index === -1) {
      throw new NotFoundException('Article not found');
    }

    this.articles.splice(index, 1);
  }

  async nullifyAuthorId(authorId: string): Promise<void> {
    for (const article of this.articles) {
      if (article.authorId === authorId) {
        article.authorId = null;
        article.updatedAt = Date.now();
      }
    }
  }

  async nullifyCategoryId(categoryId: string): Promise<void> {
    for (const article of this.articles) {
      if (article.categoryId === categoryId) {
        article.categoryId = null;
        article.updatedAt = Date.now();
      }
    }
  }

  async getArticlesByAuthorId(authorId: string): Promise<Article[]> {
    return this.articles.filter(article => article.authorId === authorId);
  }

  async getArticlesByCategoryId(categoryId: string): Promise<Article[]> {
    return this.articles.filter(article => article.categoryId === categoryId);
  }

  private toResponse(article: Article): ArticleResponse {
    return {
      id: article.id,
      title: article.title,
      content: article.content,
      status: article.status,
      authorId: article.authorId,
      categoryId: article.categoryId,
      tags: article.tags,
      createdAt: article.createdAt,
      updatedAt: article.updatedAt,
    };
  }

  private isValidUUID(id: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
  }

  getInternalArticles(): Article[] {
    return this.articles;
  }
}