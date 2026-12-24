import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { EstablishmentListQueryDto } from './dto/establishment-list-query.dto';
import { EstablishmentListResponseDto } from './dto/establishment-list-response.dto';
import { DirectoryService } from './directory.service';

@ApiTags('Directory')
@Controller('directory')
export class DirectoryController {
  constructor(private readonly directoryService: DirectoryService) {}

  @Get('establishments')
  @ApiOperation({ summary: 'List establishments with pagination' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    example: 1,
    description: 'One-based page number; must be an integer greater than or equal to 1',
  })
  @ApiQuery({
    name: 'pageSize',
    required: false,
    type: Number,
    example: 20,
    description: 'Results per page; must be an integer from 1 to 100',
  })
  @ApiOkResponse({
    type: EstablishmentListResponseDto,
    description: 'A page of establishments, including an empty page when there are no results',
  })
  listEstablishments(
    @Query() query: EstablishmentListQueryDto,
  ): Promise<EstablishmentListResponseDto> {
    return this.directoryService.listEstablishments(query);
  }
}
