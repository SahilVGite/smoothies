import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router'
import { ScrollTrigger } from './lib/gsap'
import { startSmoothScroll } from './lib/scroll'
import { BootContext } from './context/cart'
import CartProvider from './context/CartProvider'
import Footer from './components/Footer'
import Header from './components/Header'
import { CartDrawer, Cursor, SearchOverlay, Toast } from './components/Overlays'
import Preloader from './components/Preloader'
import { TransitionProvider } from './components/Transition'
import Checkout from './pages/Checkout'
import Drinks from './pages/Drinks'
import Home from './pages/Home'
import Menu from './pages/Menu'
import NotFound from './pages/NotFound'
import Product from './pages/Product'
import Story from './pages/Story'

const titles = { '/': 'Home', '/drinks': 'Our Drinks', '/menu': 'Menu', '/story': 'Our Story', '/checkout': 'Your order' }

function Site() {
  const { pathname } = useLocation()
  const [search, setSearch] = useState(false)
  const [closeSearch] = useState(() => () => setSearch(false))

  useEffect(() => {
    setSearch(false)
    document.title = `smoothies · ${titles[pathname] ?? 'Blended to order'}`
  }, [pathname])

  return (
    <>
      <Header onSearch={() => setSearch(true)} />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/drinks" element={<Drinks />} />
          <Route path="/drinks/:id" element={<Product />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/story" element={<Story />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {/* remounted per page so its scroll animation is measured after the new content */}
      <Footer key={pathname} />
      <CartDrawer />
      <SearchOverlay open={search} onClose={closeSearch} />
      <Toast />
      <Cursor />
    </>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)
  const [booted, setBooted] = useState(false)

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    ScrollTrigger.clearScrollMemory('manual')
    return startSmoothScroll()
  }, [])

  useEffect(() => {
    if (!booted) return
    const t = setTimeout(() => ScrollTrigger.refresh(), 300)
    return () => clearTimeout(t)
  }, [booted])

  return (
    <BrowserRouter>
      <div data-app-bg className="app-bg" aria-hidden="true" />
      {ready && (
        <BootContext.Provider value={booted}>
          <CartProvider>
            <TransitionProvider>
              <Site />
            </TransitionProvider>
          </CartProvider>
        </BootContext.Provider>
      )}
      <Preloader onReady={() => setReady(true)} onDone={() => setBooted(true)} />
    </BrowserRouter>
  )
}
