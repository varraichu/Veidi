import { useParams, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import DragCards from './DragCards'

interface Friend {
  name: string
  note: string
  photos: string[]
}

const FriendPage = () => {
  const { uuid } = useParams<{ uuid: string }>()
  const navigate = useNavigate()
  const [friend, setFriend] = useState<Friend | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!uuid) { setLoading(false); return }
    import(`../friends/${uuid}.ts`)
      .then(m => { setFriend(m.default); setLoading(false) })
      .catch(() => { setFriend(null); setLoading(false) })
  }, [uuid])

  if (loading) return null

  if (!friend) {
    return (
      <section className="min-h-screen w-screen flex flex-col items-center justify-center bg-[#82A9C4] gap-4">
        <p className="text-white text-xl" style={{ fontFamily: "'Georgia', serif" }}>
          Envelope not found 🌙
        </p>
        <button
          onClick={() => navigate('/')}
          className="text-white/70 underline text-sm"
        >
          Go back
        </button>
      </section>
    )
  }

  return <DragCards friend={friend} />
}

export default FriendPage
