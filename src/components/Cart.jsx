import { useState } from 'react'
import { setQty, canAddMore, MAX_QTY_PER_PRODUCT } from '../services/cart/index.js'
import {
  lineItems,
  subtotal,
  discount,
  applyPromoCode,
  shipping,
  total,
  money,
  freeShippingProgress,
  FREE_SHIPPING_THRESHOLD,
} from '../services/pricing/index.js'
import { getDeliveryAddress } from '../services/profile/index.js'
import Button from '../design/Button.jsx'
import ProgressBar from '../design/ProgressBar.jsx'
import ProductImage from './ProductImage.jsx'

export default function Cart({ cart, setCart, promoCodes, setPromoCodes }) {
  const [promoInput, setPromoInput] = useState('')
  const [promoError, setPromoError] = useState(null)
  const items = lineItems(cart)
  const { remaining, percent, unlocked } = freeShippingProgress(cart)
  const off = discount(cart, promoCodes)

  const onApplyPromo = (e) => {
    e.preventDefault()
    const result = applyPromoCode(promoCodes, promoInput)
    setPromoError(result.error)
    if (result.ok) {
      setPromoCodes(result.codes)
      setPromoInput('')
    }
  }
  const address = getDeliveryAddress()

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
      <form className="promo-form" onSubmit={onApplyPromo}>
        <label className="promo-label" htmlFor="promo-code">Promo code</label>
        <div className="promo-field">
          <input
            id="promo-code"
            className="promo-input"
            type="text"
            autoComplete="off"
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value)}
            aria-invalid={promoError ? 'true' : undefined}
            aria-describedby={promoError ? 'promo-error' : undefined}
          />
          <Button type="submit" size="small">Apply</Button>
        </div>
        {promoError && <p className="promo-error" id="promo-error" role="alert">{promoError}</p>}
        {promoCodes.length > 0 && <p className="promo-applied">Applied: {promoCodes.join(', ')}</p>}
      </form>
      <hr />
      <div className="row"><span>Subtotal</span><span>{money(subtotal(cart))}</span></div>
      {off > 0 && <div className="row discount"><span>Discount</span><span>−{money(off)}</span></div>}
      <div className="row"><span>Shipping</span><span>{money(shipping(cart, promoCodes))}</span></div>
      <div className="row total"><span>Total</span><span>{money(total(cart, promoCodes))}</span></div>
      {items.length > 0 && address && (
        <p className="cart-address">{address.name}, {address.city}</p>
      )}
    </aside>
  )
}
