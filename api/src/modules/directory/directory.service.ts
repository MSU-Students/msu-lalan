import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Establishment } from './entities/establishment.entity';
import { EstablishmentListQueryDto } from './dto/establishment-list-query.dto';
import {
  EstablishmentListItemDto,
  EstablishmentListResponseDto,
  EstablishmentStatus,
} from './dto/establishment-list-response.dto';

@Injectable()
export class DirectoryService {
  constructor(
    @InjectRepository(Establishment)
    private readonly establishmentRepository: Repository<Establishment>,
  ) {}

  async listEstablishments(
    query: EstablishmentListQueryDto,
  ): Promise<EstablishmentListResponseDto> {
    const { page, pageSize } = query;
    const [establishments, totalItems] = await this.establishmentRepository.findAndCount({
      relations: { category: true },
      skip: (page - 1) * pageSize,
      take: pageSize,
      order: { name: 'ASC', id: 'ASC' },
    });

    return {
      statusCode: 200,
      data: establishments.map((establishment) => this.toListItem(establishment)),
      pagination: {
        page,
        pageSize,
        totalItems,
        totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / pageSize),
      },
    };
  }

  private toListItem(establishment: Establishment): EstablishmentListItemDto {
    return {
      id: establishment.id,
      name: establishment.name,
      category: establishment.category.name,
      location: {
        buildingName: establishment.buildingName ?? null,
        floorLevel: establishment.floorLevel ?? null,
        roomNumber: establishment.roomNumber ?? null,
        latitude: establishment.entranceLatitude,
        longitude: establishment.entranceLongitude,
      },
      description: establishment.description ?? null,
      status: establishment.isArchived
        ? EstablishmentStatus.ARCHIVED
        : EstablishmentStatus.ACTIVE,
    };
  }
}
