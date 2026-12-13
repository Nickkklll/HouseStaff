import React from 'react'
import Presentation from './Presentation';
import Categories from './Categories';
import Items from './Items';
import { useOutletContext } from 'react-router-dom';

export default function Catalog() {
  const {
    loadCatalog,
    visibleItems,
    hasMoreCatalog,
    isLoadingMore,
    isCatalogLoading,
    onAddToOrder,
    loadMoreCatalog,
    chooseCategory
  } = useOutletContext();

  return (
    <div>
      <Presentation/>
            <Categories chooseCategory={chooseCategory}/>
            <Items loadCatalog={loadCatalog} items={visibleItems} isLoading={isCatalogLoading} onAdd={onAddToOrder}/>
            {hasMoreCatalog && (
              <button type="button" className="action-button catalog-load-more" onClick={loadMoreCatalog} disabled={isLoadingMore}>
                {isLoadingMore ? 'Загрузка...' : 'Показать ещё'}
              </button>
            )}
    </div>
  )
}
