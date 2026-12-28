import { money } from '../services/pricing/index.js'
import { SORT_OPTIONS, productCountLabel } from '../services/catalog/index.js'
import Button from '../design/Button.jsx'
import Label from '../design/Label.jsx'
import ProductImage from './ProductImage.jsx'

// One hue per category. Hues come from the design system's categorical palette.
const CATEGORY_HUE = {
  Bags: 'purple',
  Drinkware: 'turquoise',
  Audio: 'ocean-blue',
  Home: 'orange',
  Stationery: 'yellow',
  Apparel: 'pink',
  Fitness: 'green',
  Tech: 'blue',
  Accessories: 'brown',
}

export default function ProductGrid({ products, categories, category, onCategory, sort, onSortChange, onAdd, onBuyNow }) {
  return (
    <section>
      <div className="section-head">
        <h2>Products</h2>
        <p>{productCountLabel(products.length, category)}</p>
      </div>
      <div className="chips" role="group" aria-label="Filter by category">
        {categories.map((c) => (
          <Button
            key={c}
            size="small"
            variant={c === category ? 'contained' : 'outlined'}
            aria-pressed={c === category}
            onClick={() => onCategory(c)}
          >
            {c}
          </Button>
        ))}
      </div>
      <div className="sort-bar">
        <label htmlFor="sort-select">Sort by</label>
        <select id="sort-select" className="sort-select" value={sort} onChange={(e) => onSortChange(e.target.value)}>
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>
      <div className="grid">
        {products.map((p) => {
          const hue = CATEGORY_HUE[p.category] ?? 'grey'
          return (
            <article className="ds-card card" key={p.id}>
              <ProductImage product={p} />
              <div className="card-body">
                <Label hue={hue}>{p.category}</Label>
                <h3 title={p.name}>{p.name}</h3>
                <p className="price">{money(p.price)}</p>
              </div>
              <div className="card-actions">
                <Button variant="contained" onClick={() => onAdd(p.id)}>
                  Add to cart
                </Button>
                <Button onClick={() => onBuyNow(p.id)}>
                  Buy now
                </Button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
