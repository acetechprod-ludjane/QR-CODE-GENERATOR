import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import './App.css';

// Debounce hook for optimizing API calls
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// QR Code cache hook for performance optimization
function useQRCodeCache() {
  const cacheRef = useRef(new Map());
  const maxCacheSize = 50; // Limit cache size to prevent memory issues

  const getCachedQRCode = useCallback((key) => {
    return cacheRef.current.get(key);
  }, []);

  const setCachedQRCode = useCallback((key, value) => {
    // Implement LRU cache logic
    if (cacheRef.current.size >= maxCacheSize) {
      const firstKey = cacheRef.current.keys().next().value;
      cacheRef.current.delete(firstKey);
    }
    cacheRef.current.set(key, value);
  }, [maxCacheSize]);

  return { getCachedQRCode, setCachedQRCode };
}

function App() {
  const [temp, setTemp] = useState("");
  const [word, setWord] = useState("");
  const [size, setSize] = useState(400);
  const [bgColor, setBgColor] = useState("ffffff");
  
  // Debounce the word, size, and bgColor to reduce API calls
  const debouncedWord = useDebounce(word, 300);
  const debouncedSize = useDebounce(size, 200);
  const debouncedBgColor = useDebounce(bgColor, 200);

  // QR Code caching
  const { getCachedQRCode, setCachedQRCode } = useQRCodeCache();

  // Memoize the QR code URL to prevent unnecessary recalculations
  const qrCode = useMemo(() => {
    if (!debouncedWord.trim()) return "";
    
    const cacheKey = `${debouncedWord}-${debouncedSize}-${debouncedBgColor}`;
    const cachedUrl = getCachedQRCode(cacheKey);
    
    if (cachedUrl) {
      return cachedUrl;
    }
    
    const newUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(debouncedWord)}&size=${debouncedSize}x${debouncedSize}&bgcolor=${debouncedBgColor}`;
    setCachedQRCode(cacheKey, newUrl);
    
    return newUrl;
  }, [debouncedWord, debouncedSize, debouncedBgColor, getCachedQRCode, setCachedQRCode]);

  // Memoized handlers to prevent unnecessary re-renders
  const handleInputChange = useCallback((e) => {
    setTemp(e.target.value);
  }, []);

  const handleClick = useCallback(() => {
    setWord(temp);
  }, [temp]);

  const handleColorChange = useCallback((e) => {
    setBgColor(e.target.value.substring(1));
  }, []);

  const handleSizeChange = useCallback((e) => {
    setSize(e.target.value);
  }, []);

  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter') {
      handleClick();
    }
  }, [handleClick]);

  // Preload QR code image for better UX
  const preloadImage = useCallback((src) => {
    if (src) {
      const img = new Image();
      img.src = src;
    }
  }, []);

  useEffect(() => {
    if (qrCode) {
      preloadImage(qrCode);
    }
  }, [qrCode, preloadImage]);

  return (
    <div className="App">
      <h1>QR Code Generator</h1>
      <div className="input-box">
        <div className="gen">
          <input 
            type="text" 
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            value={temp}
            placeholder="Enter text to encode" 
            aria-label="Text to encode in QR code"
          />
          <button 
            className="button" 
            onClick={handleClick}
            disabled={!temp.trim()}
            aria-label="Generate QR code"
          >
            Generate
          </button>
        </div>
        <div className="extra">
          <h5>Background Color:</h5>
          <input 
            type="color" 
            onChange={handleColorChange}
            value={`#${bgColor}`}
            aria-label="QR code background color"
          />
          <h5>Dimension:</h5>
          <input 
            type="range" 
            min="200" 
            max="600"
            value={size} 
            onChange={handleSizeChange}
            aria-label="QR code size"
          />
          <span>{size}px</span>
        </div>
      </div>
      <div className="output-box">
        {qrCode && (
          <>
            <img 
              src={qrCode} 
              alt={`QR code for: ${debouncedWord}`}
              loading="lazy"
              onError={(e) => {
                e.target.style.display = 'none';
                console.error('Failed to load QR code');
              }}
            />
            <a 
              href={qrCode} 
              download={`QRCode-${debouncedWord.slice(0, 20)}.png`}
              aria-label="Download QR code"
            >
              <button type="button">Download</button>
            </a>
          </>
        )}
        {!qrCode && word && (
          <div>Loading QR code...</div>
        )}
      </div>
    </div>
  );
}

export default App;