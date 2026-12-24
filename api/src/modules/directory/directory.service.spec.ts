import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Establishment } from './entities/establishment.entity';
import { EstablishmentStatus } from './dto/establishment-list-response.dto';
import { DirectoryService } from './directory.service';

describe('DirectoryService', () => {
  let service: DirectoryService;
  let establishmentRepository: jest.Mocked<
    Pick<Repository<Establishment>, 'findAndCount'>
  >;

  beforeEach(async () => {
    establishmentRepository = {
      findAndCount: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DirectoryService,
        {
          provide: getRepositoryToken(Establishment),
          useValue: establishmentRepository,
        },
      ],
    }).compile();

    service = module.get<DirectoryService>(DirectoryService);
  });

  it('returns a deterministically ordered page with required metadata and archived status', async () => {
    const establishment = {
      id: 'establishment-id',
      name: 'Example establishment',
      description: null,
      category: { name: 'Academic' },
      buildingName: 'Example Building',
      floorLevel: null,
      roomNumber: '101',
      entranceLatitude: 7,
      entranceLongitude: 124,
      isArchived: true,
    } as Establishment;
    const activeEstablishment = {
      ...establishment,
      id: 'active-establishment-id',
      isArchived: false,
    };
    establishmentRepository.findAndCount.mockResolvedValue([
      [establishment, activeEstablishment],
      21,
    ]);

    const result = await service.listEstablishments({ page: 2, pageSize: 10 });

    expect(establishmentRepository.findAndCount).toHaveBeenCalledWith({
      relations: { category: true },
      skip: 10,
      take: 10,
      order: { name: 'ASC', id: 'ASC' },
    });
    expect(result).toEqual({
      statusCode: 200,
      data: [
        {
          id: 'establishment-id',
          name: 'Example establishment',
          category: 'Academic',
          location: {
            buildingName: 'Example Building',
            floorLevel: null,
            roomNumber: '101',
            latitude: 7,
            longitude: 124,
          },
          description: null,
          status: EstablishmentStatus.ARCHIVED,
        },
        {
          id: 'active-establishment-id',
          name: 'Example establishment',
          category: 'Academic',
          location: {
            buildingName: 'Example Building',
            floorLevel: null,
            roomNumber: '101',
            latitude: 7,
            longitude: 124,
          },
          description: null,
          status: EstablishmentStatus.ACTIVE,
        },
      ],
      pagination: {
        page: 2,
        pageSize: 10,
        totalItems: 21,
        totalPages: 3,
      },
    });
  });

  it('returns a successful empty page when no establishments exist', async () => {
    establishmentRepository.findAndCount.mockResolvedValue([[], 0]);

    const result = await service.listEstablishments({ page: 1, pageSize: 20 });

    expect(result).toEqual({
      statusCode: 200,
      data: [],
      pagination: {
        page: 1,
        pageSize: 20,
        totalItems: 0,
        totalPages: 0,
      },
    });
  });
});
