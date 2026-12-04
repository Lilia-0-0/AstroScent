import { useState } from 'react'
import type { NavigateFn } from '../types'
import StarField from '../components/StarField'

export default function LoginPage({ navigate }: { navigate: NavigateFn }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    // Используем относительные пути, чтобы nginx перенаправил запрос на бэкенд
    const url = isRegister ? '/api/register' : '/api/login'
    
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error || 'Ошибка')
      
      if (!isRegister) {
        localStorage.setItem('token', data.token)
        localStorage.setItem('userId', data.user.id)
        navigate('home')
      } else {
        alert('Registration successful! Now log in.')
        setIsRegister(false)
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center" style={{ background: '#0B0C15' }}>
      <StarField />
      <div className="relative z-10 w-full max-w-md p-8 rounded-2xl" style={{ background: '#1A1B2E', border: '1px solid rgba(212,175,55,0.2)' }}>
        <h1 className="font-display text-2xl text-center mb-6" style={{ color: '#D4AF37' }}>
          {isRegister ? 'Registration' : 'Log in to Celestia'}
        </h1>
        
        {error && <div className="text-red-500 text-sm mb-4 text-center">{error}</div>}
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 rounded-lg bg-transparent border"
            style={{ borderColor: 'rgba(255,255,255,0.1)', color: '#F5F5F7' }}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 rounded-lg bg-transparent border"
            style={{ borderColor: 'rgba(255,255,255,0.1)', color: '#F5F5F7' }}
            required
          />
          <button type="submit" className="w-full py-3 font-display text-xs tracking-widest uppercase font-semibold" style={{ background: '#D4AF37', color: '#0B0C15' }}>
            {isRegister ? 'Sign up' : 'Log in'}
          </button>
        </form>
        
        <button onClick={() => setIsRegister(!isRegister)} className="w-full text-center text-sm mt-4" style={{ color: '#888' }}>
          {isRegister ? 'Already have an account? Log in' : 'No account? Sign up'}
        </button>
      </div>
    </div>
  )
}