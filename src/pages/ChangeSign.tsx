import { useState } from 'react'
import type { NavigateFn } from '../types'
import StarField from '../components/StarField'

const ZODIAC_SIGNS = [
  'Aries ♈', 'Taurus ♉', 'Gemini ♊', 'Cancer ♋', 'Leo ♌', 'Virgo ♍',
  'Libra ♎', 'Scorpio ♏', 'Sagittarius ♐', 'Capricorn ♑', 'Aquarius ♒', 'Pisces ♓'
]

export default function ChangeSignPage({ navigate }: { navigate: NavigateFn }) {
  const [selected, setSelected] = useState('')

  const handleSave = () => {
    if (!selected) return alert('Выберите знак зодиака')
    localStorage.setItem('userSign', selected)
    alert(`Ваш знак зодиака изменён на ${selected}`)
    navigate('results')
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center" style={{ background: '#0B0C15' }}>
      <StarField />
      <div className="relative z-10 w-full max-w-2xl p-8 rounded-2xl" style={{ background: '#1A1B2E', border: '1px solid rgba(212,175,55,0.2)' }}>
        <h1 className="font-display text-2xl text-center mb-6" style={{ color: '#D4AF37' }}>Выберите свой знак зодиака</h1>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          {ZODIAC_SIGNS.map(sign => (
            <button
              key={sign}
              onClick={() => setSelected(sign)}
              className="p-3 rounded-lg transition-all"
              style={{
                background: selected === sign ? 'rgba(212,175,55,0.2)' : 'transparent',
                border: selected === sign ? '1px solid #D4AF37' : '1px solid rgba(255,255,255,0.1)',
                color: selected === sign ? '#D4AF37' : '#888',
              }}
            >
              {sign}
            </button>
          ))}
        </div>
        <button onClick={handleSave} className="w-full py-3 font-display text-xs tracking-widest uppercase font-semibold" style={{ background: '#D4AF37', color: '#0B0C15' }}>
          Сохранить
        </button>
      </div>
    </div>
  )
}