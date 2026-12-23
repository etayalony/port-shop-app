import { money } from '../services/pricing/index.js'
import { isLowStock } from '../services/catalog/index.js'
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

export default function ProductGrid({ products, onAdd }) {
  return (
    <section>
      <div className="section-head">
        <h2>Products</h2>
        <p>{products.length} items</p>
      </div>
      <div className="grid">
        {products.map((p) => {
          const hue = CATEGORY_HUE[p.category] ?? 'grey'
          return (
            <article className="ds-card card" key={p.id}>
              <ProductImage product={p} />
              <div className="card-body">
                <div className="card-labels">
                  <Label hue={hue}>{p.category}</Label>
                  {isLowStock(p) && <Label hue="red">Low stock</Label>}
                </div>
                <h3 title={p.name}>{p.name}</h3>
                <p className="price">{money(p.price)}</p>
              </div>
              <Button variant="contained" onClick={() => onAdd(p.id)}>
                Add to cart
              </Button>
            </article>
          )
        })}
      </div>
    </section>
  )
}
