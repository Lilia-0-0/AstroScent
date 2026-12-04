import { useState, useEffect } from 'react'
import type { NavState } from './types'
import Home from './pages/Home'
import ChangeSignPage from './pages/ChangeSign'
import PlanetPage from './pages/Planet'
import ProductPage from './pages/Product'
import ResultsPage from './pages/Results'
import AllPlanetsPage from './pages/AllPlanets'
import AboutPage from './pages/About'
import ContactPage from './pages/Contact'
import AIAssistant from './components/AIAssistant'
import LoginPage from './pages/Login'
import CartPage from './pages/Cart'
import FavoritesPage from './pages/Favorites'

const getInitialState = (): NavState => {
  const path = window.location.pathname
  if (path === '/planet') return { page: 'planet', planet: 'Venus' }
  if (path.startsWith('/product/')) {
    const id = path.split('/')[2]
    return { page: 'product', productId: id }
  }
  if (path === '/results') return { page: 'results' }
  if (path === '/cart') return { page: 'cart' }
  if (path === '/favorites') return { page: 'favorites' }
  if (path === '/login') return { page: 'login' }
  if (path === '/changeSign') return { page: 'changeSign' }
  return { page: 'home' }
}

export default function App() {
  const [state, setState] = useState<NavState>(getInitialState())

const navigate = (page: NavState['page'], params?: Partial<Omit<NavState, 'page'>>) => {
  setState({ page, ...params })
  
  let path = '/'
  if (page === 'home') path = '/'
  else if (page === 'planet') path = '/planet'
  else if (page === 'product') path = `/product/${params?.productId || '1'}`
  else path = `/${page}`
  
  window.history.pushState({ page, ...params }, '', path)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

  // Обрабатываем кнопку "Назад" в браузере
  useEffect(() => {
    const handlePopState = () => {
      setState(getInitialState())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  if (state.page === 'planet') return <PlanetPage planet={state.planet ?? 'Venus'} navigate={navigate} />
  if (state.page === 'changeSign') return <ChangeSignPage navigate={navigate} />
  if (state.page === 'product') return <ProductPage productId={state.productId ?? '1'} navigate={navigate} />
  if (state.page === 'results') return <ResultsPage navigate={navigate} />
  if (state.page === 'allPlanets') return <AllPlanetsPage navigate={navigate} />
  if (state.page === 'about') return <AboutPage navigate={navigate} />
  if (state.page === 'contact') return <ContactPage navigate={navigate} />
  if (state.page === 'login') return <LoginPage navigate={navigate} />
  if (state.page === 'cart') return <CartPage navigate={navigate} />
  if (state.page === 'favorites') return <FavoritesPage navigate={navigate} />

  return (
    <>
      <Home navigate={navigate} />
      <AIAssistant />
    </>
  )
}