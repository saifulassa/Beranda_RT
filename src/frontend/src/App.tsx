import { useEffect, useState } from 'react'

function App() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetch('/api')
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData({ error: 'API not available' }))
  }, [])

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-4 text-gray-800">Beranda RT</h1>
        {data ? (
          <pre className="text-sm text-gray-600">{JSON.stringify(data, null, 2)}</pre>
        ) : (
          <p className="text-gray-500">Loading...</p>
        )}
      </div>
    </div>
  )
}

export default App
