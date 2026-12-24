import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { EstablishmentListQueryDto } from './establishment-list-query.dto';

describe('EstablishmentListQueryDto', () => {
  it('provides defaults and transforms valid query values to integers', async () => {
    const defaults = plainToInstance(EstablishmentListQueryDto, {});
    const query = plainToInstance(EstablishmentListQueryDto, {
      page: '2',
      pageSize: '50',
    });

    expect(defaults).toMatchObject({ page: 1, pageSize: 20 });
    expect(query).toMatchObject({ page: 2, pageSize: 50 });
    await expect(validate(query)).resolves.toHaveLength(0);
  });

  it.each([
    { page: '0' },
    { page: '1.5' },
    { pageSize: '0' },
    { pageSize: '101' },
    { pageSize: 'not-a-number' },
  ])('rejects invalid pagination values: %o', async (input) => {
    const query = plainToInstance(EstablishmentListQueryDto, input);

    await expect(validate(query)).resolves.not.toHaveLength(0);
  });
});
