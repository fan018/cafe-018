'use client';
import { useState } from 'react';
import { Search } from 'lucide-react';
import type { MenuItem } from '@prisma/client';
import { Photo } from './photo';
export type Product = Pick<MenuItem, 'id' | 'name' | 'description' | 'image' | 'price' | 'vegetarian' | 'calories' | 'protein' | 'bestseller' | 'available' | 'categoryId'> & { category: { name: string } };

export function ProductCard({ item }: { item: Product }) {
  return <article className="product">
    <div className="product-media"><Photo src={item.image} alt={item.name} sizes="(max-width: 620px) 100vw, (max-width: 960px) 48vw, 30vw" />{item.bestseller && <span className="product-tag">Bestseller</span>}</div>
    <div className="product-info">
      <div className="product-category"><span className={item.vegetarian ? 'diet veg' : 'diet nonveg'} title={item.vegetarian ? 'Vegetarian' : 'Non-vegetarian'}><span /> <span className="sr-only">{item.vegetarian ? 'Vegetarian' : 'Non-vegetarian'}</span></span>{item.category.name}</div>
      <div className="product-name"><h3>{item.name}</h3><span>₹{new Intl.NumberFormat('en-IN').format(item.price)}</span></div>
      <p>{item.description}</p>
      <div className="product-meta">{item.calories !== null && <span>{item.calories} kcal</span>}{item.protein !== null && <span>{item.protein} g protein</span>}{!item.available && <strong>Currently unavailable</strong>}</div>
    </div>
  </article>;
}

export function MenuBrowser({ categories, items, initial }: { categories: { id: string; name: string }[]; items: Product[]; initial?: string }) {
  const [category, setCategory] = useState(categories.some(c => c.id === initial) ? initial : '');
  const [query, setQuery] = useState('');
  const visible = items.filter(item => (!category || item.categoryId === category) &&
    [item.name, item.description, item.category.name].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <div className="menu-controls"><label className="search-field"><Search size={19} /><span className="sr-only">Search menu</span><input type="search" placeholder="Search the menu" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <div className="filter-row" role="group" aria-label="Filter by category">{[{ id: '', name: 'All items' }, ...categories].map(c => <button key={c.id} aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>{c.name}</button>)}</div>
    </div>
    <p className="result-count" aria-live="polite">{visible.length} {visible.length === 1 ? 'item' : 'items'}</p>
    {visible.length ? <div className="product-grid">{visible.map(item => <ProductCard item={item} key={item.id} />)}</div> : <div className="empty">No menu items found. Try another category or search.</div>}
  </>;
}
