import { setQty, canAddMore, MAX_QTY_PER_PRODUCT } from '../services/cart/index.js'
import {
  lineItems,
  subtotal,
  shipping,
  total,
  money,
  freeShippingProgress,
  FREE_SHIPPING_THRESHOLD,
} from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProgressBar from '../design/ProgressBar.jsx'
import ProductImage from './ProductImage.jsx'

export default function Cart({ cart, setCart }) {
  const items = lineItems(cart)
  const { remaining, percent, unlocked } = freeShippingProgress(cart)

  return (
    <aside className="ds-card cart" id="cart">
      <h2>Your cart</h2>
      {items.length === 0 && <p className="cart-empty">Your cart is empty.</p>}
      {items.map(({ product, qty, total: lineTotal }) => {
        const atLimit = !canAddMore(cart, product.id)
        return (
        <div className="line-group" key={product.id}>
        <div className="line">
          <span className="line-name">
            <ProductImage product={product} className="thumb" />
            <span>{product.name}</span>
          </span>
          <span className="qty">
            <Button size="small" iconOnly aria-label={`Remove one ${product.name}`} onClick={() => setCart(setQty(cart, product.id, qty - 1))}>
              −
            </Button>
            {qty}
            <Button size="small" iconOnly disabled={atLimit} aria-describedby={atLimit ? `limit-${product.id}` : undefined} aria-label={`Add one ${product.name}`} onClick={() => setCart(setQty(cart, product.id, qty + 1))}>
              +
            </Button>
          </span>
          <span>{money(lineTotal)}</span>
        </div>
        {atLimit && (
          <p className="qty-limit" id={`limit-${product.id}`}>
            Maximum {MAX_QTY_PER_PRODUCT} per product
          </p>
        )}
        </div>
        )
      })}
      {items.length > 0 && (
        <div className={`shipping-tracker${unlocked ? ' unlocked' : ''}`}>
          <p className="shipping-tracker-text">
            {unlocked ? 'Free shipping unlocked' : `You're ${money(remaining)} away from free shipping`}
          </p>
          <ProgressBar
            percent={percent}
            done={unlocked}
            label="Progress towards free shipping"
            max={FREE_SHIPPING_THRESHOLD}
            now={Math.min(subtotal(cart), FREE_SHIPPING_THRESHOLD)}
          />
        </div>
      )}
      <hr />
      <div className="row"><span>Subtotal</span><span>{money(subtotal(cart))}</span></div>
      <div className="row"><span>Shipping</span><span>{money(shipping(cart))}</span></div>
      <div className="row total"><span>Total</span><span>{money(total(cart))}</span></div>
    </aside>
  )
}
