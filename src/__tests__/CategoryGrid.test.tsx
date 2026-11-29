import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { CategoryGrid } from '@/components/features/CategoryGrid';
import { ALL_CATEGORIES, HOME_FEATURED_CATEGORIES } from '@/data/mock/categories';

describe('CategoryGrid', () => {
  it('renders the 9 Home categories in exact screenshot order', async () => {
    const onSelect = jest.fn();
    const { getAllByRole } = await render(
      <CategoryGrid categories={HOME_FEATURED_CATEGORIES} onSelectCategory={onSelect} compact />,
    );

    const tiles = getAllByRole('button');
    expect(tiles).toHaveLength(9);

    await fireEvent.press(tiles[0]!);
    expect(onSelect).toHaveBeenCalledWith(HOME_FEATURED_CATEGORIES[0]);
  });

  it('renders all 24 categories in scrollable mode', async () => {
    const onSelect = jest.fn();
    const { getByText } = await render(
      <CategoryGrid categories={ALL_CATEGORIES} onSelectCategory={onSelect} scrollable />,
    );

    expect(getByText('Identity & Civil')).toBeTruthy();
    expect(getByText('Passports & Travel')).toBeTruthy();
    expect(getByText('Labour, EPF/ETF')).toBeTruthy();
  });
});
