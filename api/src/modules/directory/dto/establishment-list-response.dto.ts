import { ApiProperty } from '@nestjs/swagger';

export enum EstablishmentStatus {
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
}

export class EstablishmentLocationDto {
  @ApiProperty({ nullable: true })
  buildingName: string | null;

  @ApiProperty({ nullable: true })
  floorLevel: string | null;

  @ApiProperty({ nullable: true })
  roomNumber: string | null;

  @ApiProperty()
  latitude: number;

  @ApiProperty()
  longitude: number;
}

export class EstablishmentListItemDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ description: 'Name of the establishment category' })
  category: string;

  @ApiProperty({ type: EstablishmentLocationDto })
  location: EstablishmentLocationDto;

  @ApiProperty({ nullable: true })
  description: string | null;

  @ApiProperty({ enum: EstablishmentStatus, enumName: 'EstablishmentStatus' })
  status: EstablishmentStatus;
}

export class EstablishmentPaginationDto {
  @ApiProperty({ minimum: 1 })
  page: number;

  @ApiProperty({ minimum: 1, maximum: 100 })
  pageSize: number;

  @ApiProperty({ minimum: 0 })
  totalItems: number;

  @ApiProperty({ minimum: 0 })
  totalPages: number;
}

export class EstablishmentListResponseDto {
  @ApiProperty({ example: 200 })
  statusCode: number;

  @ApiProperty({ type: [EstablishmentListItemDto] })
  data: EstablishmentListItemDto[];

  @ApiProperty({ type: EstablishmentPaginationDto })
  pagination: EstablishmentPaginationDto;
}
