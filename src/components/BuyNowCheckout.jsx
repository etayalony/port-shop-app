import { useState } from 'react'
import {
  lineItems,
  subtotal,
  discount,
  applyPromoCode,
  shipping,
  total,
  money,
} from '../services/pricing/index.js'
import { getDeliveryAddress } from '../services/profile/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

// Checkout for one product at quantity 1. It prices a one-line cart of its own and never touches the real cart.
export default function BuyNowCheckout({ productId, promoCodes, setPromoCodes, onBack }) {
  const [promoInput, setPromoInput] = useState('')
  const [promoError, setPromoError] = useState(null)
  const line = [{ productId, qty: 1 }]
  const [{ product }] = lineItems(line)
  const off = discount(line, promoCodes)
  const address = getDeliveryAddress()

  const onApplyPromo = (e) => {
    e.preventDefault()
    const result = applyPromoCode(promoCodes, promoInput)
    setPromoError(result.error)
    if (result.ok) {
      setPromoCodes(result.codes)
      setPromoInput('')
    }
  }

  return (
    <section className="ds-card buy-now">
      <h2>Buy now</h2>
      <div className="line">
        <span className="line-name">
          <ProductImage product={product} className="thumb" />
          <span>{product.name}</span>
        </span>
        <span>{money(product.price)}</span>
      </div>
      <hr />
      <form className="promo-form" onSubmit={onApplyPromo}>
        <label className="promo-label" htmlFor="buy-now-promo-code">Promo code</label>
        <div className="promo-field">
          <input
            id="buy-now-promo-code"
            className="promo-input"
            type="text"
            autoComplete="off"
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value)}
            aria-invalid={promoError ? 'true' : undefined}
            aria-describedby={promoError ? 'buy-now-promo-error' : undefined}
          />
          <Button type="submit" size="small">Apply</Button>
        </div>
        {promoError && <p className="promo-error" id="buy-now-promo-error" role="alert">{promoError}</p>}
        {promoCodes.length > 0 && <p className="promo-applied">Applied: {promoCodes.join(', ')}</p>}
      </form>
      <hr />
      <div className="row"><span>Subtotal</span><span>{money(subtotal(line))}</span></div>
      {off > 0 && <div className="row discount"><span>Discount</span><span>−{money(off)}</span></div>}
      <div className="row"><span>Shipping</span><span>{money(shipping(line, promoCodes))}</span></div>
      <div className="row total"><span>Total</span><span>{money(total(line, promoCodes))}</span></div>
      {address && <p className="cart-address">{address.name}, {address.city}</p>}
      <Button className="buy-now-back" onClick={onBack}>Back to shop</Button>
    </section>
  )
}
