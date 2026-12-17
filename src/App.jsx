import { useEffect, useState } from 'react'
import { listProducts } from './services/catalog/index.js'
import { getCurrentUser } from './services/profile/index.js'
import { loadCart, addToCart, itemCount } from './services/cart/index.js'
import { FREE_SHIPPING_THRESHOLD, money } from './services/pricing/index.js'
import PortGlyph from './design/PortGlyph.jsx'
import Button from './design/Button.jsx'
import ProductGrid from './components/ProductGrid.jsx'
import Cart from './components/Cart.jsx'
import LiveBadge from './components/LiveBadge.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import { resolveTheme, otherTheme, saveTheme, applyTheme } from './theme.js'

const getStorage = () => {
  try {
    return window.localStorage
  } catch {
    return null // storage can throw on access; the theme then lasts for the session only
  }
}

export default function App() {
  const user = getCurrentUser()
  const [cart, setCart] = useState(loadCart)
  const count = itemCount(cart)
  const [theme, setTheme] = useState(() => resolveTheme(getStorage() ?? { getItem: () => null }, window.matchMedia.bind(window)))
  useEffect(() => applyTheme(document.documentElement, theme), [theme])
  const toggleTheme = () => {
    const next = otherTheme(theme)
    setTheme(next)
    const storage = getStorage()
    if (storage) saveTheme(storage, next)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <h1>
            <PortGlyph size={28} />
            Port Shop
          </h1>
          <LiveBadge />
        </div>
        <div className="header-actions">
          <span className="user-chip">
            <span className="avatar" aria-hidden="true">{user.name[0]}</span>
            <span className="user-name">{user.name}</span>
          </span>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <a className="cart-link" href="#cart">
            <Button size="small">
              Cart <span className="counter">{count}</span>
            </Button>
          </a>
        </div>
      </header>
      <p className="promo">
        Free shipping on orders over <strong>{money(FREE_SHIPPING_THRESHOLD)}</strong>
      </p>
      <main className="layout">
        <ProductGrid products={listProducts()} onAdd={(id) => setCart((c) => addToCart(c, id))} />
        <Cart cart={cart} setCart={setCart} />
      </main>
    </div>
  )
}
