import { useEffect, useState } from 'react'
import {
  sortProducts, normalizeSort, DEFAULT_SORT, listCategories, filterByCategory, ALL_CATEGORIES,
} from './services/catalog/index.js'
import { getCurrentUser } from './services/profile/index.js'
import { getProduct } from './services/catalog/index.js'
import { loadCart, addToCart, itemCount } from './services/cart/index.js'
import { FREE_SHIPPING_THRESHOLD, money } from './services/pricing/index.js'
import PortGlyph from './design/PortGlyph.jsx'
import Button from './design/Button.jsx'
import ProductGrid from './components/ProductGrid.jsx'
import Cart from './components/Cart.jsx'
import BuyNowCheckout from './components/BuyNowCheckout.jsx'
import LiveBadge from './components/LiveBadge.jsx'

const readSort = () => normalizeSort(new URLSearchParams(window.location.search).get('sort'))
// The category in `?category=`. Unknown or missing values mean All.
const readCategory = () => {
  const value = new URLSearchParams(window.location.search).get('category')
  return listCategories().includes(value) ? value : ALL_CATEGORIES
}

export default function App() {
  const user = getCurrentUser()
  const [cart, setCart] = useState(loadCart)
  const [promoCodes, setPromoCodes] = useState([])
  const count = itemCount(cart)
  const [buyNowId, setBuyNowId] = useState(null)
  const [sort, setSort] = useState(readSort)

  useEffect(() => {
    const onPop = () => setSort(readSort())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const changeSort = (next) => {
    const value = normalizeSort(next)
    const url = new URL(window.location.href)
    if (value === DEFAULT_SORT) url.searchParams.delete('sort')
    else url.searchParams.set('sort', value)
    window.history.replaceState(null, '', url)
    setSort(value)
  }

  const [category, setCategory] = useState(readCategory)

  useEffect(() => {
    const onPopState = () => setCategory(readCategory())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const selectCategory = (next) => {
    const url = new URL(window.location.href)
    if (next === ALL_CATEGORIES) url.searchParams.delete('category')
    else url.searchParams.set('category', next)
    window.history.replaceState(null, '', url)
    setCategory(next)
  }

  const buyNow = (id) => {
    if (getProduct(id)) setBuyNowId(id)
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
      {buyNowId !== null ? (
        <main className="buy-now-layout">
          <BuyNowCheckout
            productId={buyNowId}
            promoCodes={promoCodes}
            setPromoCodes={setPromoCodes}
            onBack={() => setBuyNowId(null)}
          />
        </main>
      ) : (
      <main className="layout">
        <ProductGrid
          products={sortProducts(filterByCategory(category), sort)}
          categories={[ALL_CATEGORIES, ...listCategories()]}
          category={category}
          onCategory={selectCategory}
          sort={sort}
          onSortChange={changeSort}
          onAdd={(id) => setCart((c) => addToCart(c, id))}
          onBuyNow={buyNow}
        />
        <Cart cart={cart} setCart={setCart} promoCodes={promoCodes} setPromoCodes={setPromoCodes} />
      </main>
      )}
    </div>
  )
}
