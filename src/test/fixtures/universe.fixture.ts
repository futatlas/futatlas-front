import { faker } from '@faker-js/faker';
import type {
  PaginatedResponse,
  PaginationMeta,
  UniverseDetailResponse,
  UniverseResponse,
} from '@futatlas/libs/contracts';

export function makeUniverse(overrides: Partial<UniverseResponse> = {}): UniverseResponse {
  const name = overrides.name ?? `${faker.location.continent()} Football League`;
  const slug =
    overrides.slug ??
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  const timestamp = faker.date.recent().toISOString();

  return {
    id: faker.string.uuid(),
    name,
    slug,
    description: faker.lorem.sentence(),
    kind: 'FANTASY',
    status: 'PUBLISHED',
    schemaVersion: '1.0.0',
    dataVersion: 1,
    baseStartYear: 2026,
    defaultCalendarType: 'SPLIT_YEAR',
    isPublicRead: true,
    ownerId: faker.string.uuid(),
    createdAt: timestamp,
    updatedAt: timestamp,
    ...overrides,
  };
}

export function makeUniverseDetail(
  overrides: Partial<UniverseDetailResponse> = {},
): UniverseDetailResponse {
  const { counts, ...universeOverrides } = overrides;
  return {
    ...makeUniverse(universeOverrides),
    counts: {
      organizations: 0,
      stadiums: 0,
      clubs: 0,
      ...counts,
    },
  };
}

export function makePaginatedUniverses(
  data: UniverseResponse[],
  metaOverrides: Partial<PaginationMeta> = {},
): PaginatedResponse<UniverseResponse> {
  const pageSize = metaOverrides.pageSize ?? 20;
  const totalItems = metaOverrides.totalItems ?? data.length;
  const totalPages =
    metaOverrides.totalPages ?? (totalItems === 0 ? 0 : Math.ceil(totalItems / pageSize));

  return {
    data,
    meta: {
      page: 1,
      pageSize,
      totalItems,
      totalPages,
      ...metaOverrides,
    },
  };
}
