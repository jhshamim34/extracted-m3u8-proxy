import React, { useState } from 'react';
import ReactPlayer from 'react-player';

export default function App() {
  const [url, setUrl] = useState('');
  const [proxyUrl, setProxyUrl] = useState('');

  const handlePlay = () => {
    if (url) {
      setProxyUrl(`/api/proxy?url=${encodeURIComponent(url)}`);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold tracking-tight">HLS Stream Proxy Player</h1>
        
        <div className="flex gap-4">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter HLS (.m3u8) URL"
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={handlePlay}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Play Stream
          </button>
        </div>

        <div className="aspect-video bg-black rounded-xl overflow-hidden border border-zinc-800 shadow-2xl">
          {proxyUrl ? (
            <ReactPlayer
              src={proxyUrl}
              width="100%"
              height="100%"
              controls
              playing
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-500">
              Enter a stream URL to begin playback
            </div>
          )}
        </div>
        
        <div className="bg-zinc-900 rounded-lg p-6 border border-zinc-800 text-sm text-zinc-400">
          <h2 className="text-zinc-200 font-semibold mb-2">How it works</h2>
          <p>
            The proxy server fetches the stream using the provided URL, injecting the required 
            <code className="text-indigo-400 mx-1">Referer: https://streamindia.co.in/</code> and 
            <code className="text-indigo-400 mx-1">User-Agent</code> headers to bypass restrictions. 
            It then pipes the response back to this player with CORS headers enabled.
          </p>
        </div>
      </div>
    </div>
  );
}
