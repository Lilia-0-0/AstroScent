import { useEffect, useState } from 'react'
import type { NavigateFn } from '../types'
import StarField from '../components/StarField'

export default function CartPage({ navigate }: { navigate: NavigateFn }) {
  const [items, setItems] = useState<any[]>([])
  const userId = localStorage.getItem('userId')

  const fetchCart = () => {
    if (!userId) return
    fetch(`/api/cart/${userId}`)
      .then(res => res.json())
      .then(data => setItems(data))
      .catch(err => console.error('Error loading cart:', err))
  }

  // Загружаем при открытии страницы
  useEffect(() => {
    fetchCart()
  }, [userId])

  // Автообновление каждые 2 секунды (чтобы видеть новые товары)
  useEffect(() => {
    const interval = setInterval(fetchCart, 2000)
    return () => clearInterval(interval)
  }, [userId])

  const removeFromCart = async (perfumeId: number) => {
    if (!userId) return
    await fetch(`/api/cart/${userId}/${perfumeId}`, { method: 'DELETE' })
    fetchCart()
  }

  const buyItems = () => {
    if (items.length === 0) return alert('The cart is empty')
    alert('Order placed! Thanks for your purchase! 🎉')
    items.forEach(item => removeFromCart(item.perfume_id))
  }

  if (!userId) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0B0C15' }}>
        <p style={{ color: '#888' }}>Please log in to your account.</p>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen px-8 py-20" style={{ background: '#0B0C15' }}>
      <StarField />
      <div className="relative z-10 max-w-4xl mx-auto">
        <h1 className="font-display text-3xl mb-8" style={{ color: '#D4AF37' }}>Your cart</h1>
        {items.length === 0 ? (
          <p style={{ color: '#888' }}>The basket is empty.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-4 rounded-xl" style={{ background: '#1A1B2E' }}>
                <img
                  src={`/assets/${item.image_url}`}
                  alt={item.name}
                  className="w-16 h-16 object-cover rounded"
                  onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/64?text=No+Image' }}
                />
                <div className="flex-1">
                  <div className="font-display" style={{ color: '#F5F5F7' }}>{item.name}</div>
                  <div style={{ color: '#D4AF37' }}>{item.price} ₽</div>
                  <div className="text-xs" style={{ color: '#888' }}>Quantity: {item.quantity}</div>
                </div>
                <button
                  onClick={() => removeFromCart(item.perfume_id)}
                  className="px-3 py-1 text-xs uppercase rounded"
                  style={{ border: '1px solid #E05040', color: '#E05040' }}
                >
                  Delete
                </button>
              </div>
            ))}
            <button
              onClick={buyItems}
              className="mt-6 w-full py-4 font-display text-xs tracking-widest uppercase font-semibold"
              style={{ background: '#D4AF37', color: '#0B0C15' }}
            >
              🛒 Buy everything
            </button>
          </div>
        )}
        <button onClick={() => navigate('home')} className="mt-8 text-sm" style={{ color: '#888' }}>← Back to home</button>
      </div>
    </div>
  )
}