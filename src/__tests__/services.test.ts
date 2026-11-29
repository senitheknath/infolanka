import { MockContentService } from '@/services/mock/mockContentService';
import { MockSearchService } from '@/services/mock/mockSearchService';

describe('MockContentService', () => {
  const service = new MockContentService();

  it('returns 24 categories and 9 home categories', async () => {
    const all = await service.getCategories();
    const home = await service.getHomeCategories();
    expect(all).toHaveLength(24);
    expect(home).toHaveLength(9);
  });

  it('validates category id and rejects unknown ids', async () => {
    const valid = await service.getCategoryById('identity-civil');
    const invalid = await service.getCategoryById('../etc/passwd');
    expect(valid?.fullTitle).toBe('Identity & Civil Registration');
    expect(invalid).toBeNull();
  });

  it('filters Identity & Civil services by sub-category and returns empty for unknown category', async () => {
    const all = await service.getCategoryServices('identity-civil', 'all');
    const nic = await service.getCategoryServices('identity-civil', 'nic');
    const unknown = await service.getCategoryServices('unknown-id');
    expect(all).toHaveLength(3);
    expect(nic).toHaveLength(1);
    expect(nic[0]?.title).toContain('National Identity Card');
    expect(unknown).toEqual([]);
  });

  it('returns 3 life events and 3 emergency numbers', async () => {
    const lifeEvents = await service.getLifeEvents();
    const emergency = await service.getEmergencyNumbers();
    expect(lifeEvents).toHaveLength(3);
    expect(emergency.map((e) => e.number)).toEqual(['1990', '117', '119']);
  });
});

describe('MockSearchService', () => {
  const service = new MockSearchService();

  it('sanitizes query and returns sample passport results with totalCount 14', async () => {
    const result = await service.search('  <b>renew</b> passport  ');
    expect(result.query).toBe('brenew/b passport');
    expect(result.totalCount).toBe(14);
    expect(result.items).toHaveLength(3);
    expect(result.items.map((item) => item.type)).toEqual(['guide', 'form', 'gazette']);
  });

  it('filters search results by type', async () => {
    const result = await service.search('renew passport', { type: 'gazette' });
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.type).toBe('gazette');
    expect(result.totalCount).toBe(1);
  });

  it('returns empty result for empty query and provides recent/popular searches', async () => {
    const empty = await service.search('   ');
    const recent = await service.getRecentSearches();
    const popular = await service.getPopularSearches();
    expect(empty.items).toEqual([]);
    expect(recent).toHaveLength(3);
    expect(popular).toHaveLength(4);
  });
});
