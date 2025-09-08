import { useState } from 'react';
import './index.css';

function App() {
  const [originalURL, setOriginalURL] = useState('');
  const [expiry, setExpiry] = useState('');
  const [keyword, setKeyword] = useState('');
  const [shortURL, setShortURL] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!originalURL) {
      alert('Please enter a URL');
      return;
    }
    const keywordPart = keyword ? keyword : Math.random().toString(36).substring(2, 8);
    const shortLink = window.location.origin + '/' + keywordPart;
    setShortURL(shortLink);
  }

  return (
    <div style={{ maxWidth: '600px', margin: 'auto' }}>
      <h1>URL Shortener</h1>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input 
          type="text" 
          placeholder="Original URL" 
          value={originalURL} 
          onChange={(e) => setOriginalURL(e.target.value)} 
          required 
        />
        <input 
          type="datetime-local" 
          placeholder="Expiry Time" 
          value={expiry}  434   
          onChange={(e) => setExpiry(e.target.value)} 
        />
        <input 
          type="text" 
          placeholder="Keyword (optional)" 
          value={keyword} 
          onChange={(e) => setKeyword(e.target.value)} 
        />
        <button type="submit">Generate Short URL</button>
      </form>
      {shortURL && (
        <div style={{ marginTop: '20px' }}>
          <strong>Short URL:</strong> <a href={shortURL} target="_blank">{shortURL}</a>
          {expiry && <p>Expires on: {expiry}</p>}
        </div>
      )}
    </div>
  );
}

export default App;
