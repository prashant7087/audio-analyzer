'use client';

import { useState } from 'react';

export default function UploaderPage({ userPhoneNumber }) {
  const [files, setFiles] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFiles(e.dataTransfer.files);
  };

  const handleFiles = (fileList) => {
    const selectedFiles = Array.from(fileList);
    const audioFiles = selectedFiles.filter(file => 
      file.type.startsWith('audio/') || 
      file.name.match(/\.(mp3|wav|ogg|m4a|aac|flac)$/i)
    );
    setFiles(audioFiles);
    setError('');
    setResults([]);
  };

  const handleFileChange = (e) => {
    if (e.target.files) handleFiles(e.target.files);
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleAnalyze = async () => {
    if (files.length === 0) {
      setError('Please select audio files first');
      return;
    }

    setLoading(true);
    setError('');
    setResults([]);

    const formData = new FormData();
    formData.append('phoneNumber', userPhoneNumber);
    files.forEach(file => formData.append('audios', file));

    try {
      const response = await fetch('/api/analyze-batch', {
        method: 'POST',
        body: formData
      });
      const data = await response.json();

      if (data.success) setResults(data.results);
      else setError(data.error || 'Analysis failed');
    } catch (err) {
      setError('Network error. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatFeedback = (feedback) => {
    if (!feedback || typeof feedback !== 'object') return 'No feedback available';
    return Object.entries(feedback)
      .map(([category, items]) =>
        `${category}:\n${Array.isArray(items) ? items.map(i => `• ${i}`).join('\n') : items}`
      )
      .join('\n\n');
  };

  return (
    <div className="uploader-container">
      <style>{`
        .uploader-container {
          font-family: Arial, sans-serif;
          background: linear-gradient(135deg, #1e1b4b, #312e81, #1e1b4b);
          min-height: 100vh;
          padding: 30px;
          color: #fff;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 40px;
        }
        .header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .logo {
          font-size: 36px;
        }
        .user-info {
          display: flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          padding: 6px 12px;
          font-size: 14px;
        }
        .online-dot {
          width: 8px;
          height: 8px;
          background: #22c55e;
          border-radius: 50%;
          margin-right: 8px;
          animation: blink 1.5s infinite;
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        .card {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 16px;
          padding: 30px;
          margin-bottom: 30px;
        }
        .drop-zone {
          border: 2px dashed rgba(255, 255, 255, 0.4);
          border-radius: 12px;
          padding: 50px 20px;
          text-align: center;
          margin-top: 20px;
          cursor: pointer;
          transition: 0.3s;
        }
        .drop-zone.active,
        .drop-zone:hover {
          border-color: #a78bfa;
          background: rgba(167, 139, 250, 0.1);
        }
        .formats {
          margin-top: 8px;
          font-size: 13px;
          color: #c4b5fd;
        }
        .hidden-input { display: none; }
        .files-list { margin-top: 20px; }
        .files-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        .files-list ul {
          list-style: none;
          padding: 0;
          margin: 0;
          max-height: 200px;
          overflow-y: auto;
        }
        .files-list li {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          padding: 10px 12px;
          margin-bottom: 6px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .clear-btn {
          background: none;
          border: none;
          color: #c4b5fd;
          cursor: pointer;
        }
        .clear-btn:hover { text-decoration: underline; }
        .analyze-btn {
          margin-top: 20px;
          width: 100%;
          padding: 12px;
          font-size: 16px;
          background: linear-gradient(90deg, #7c3aed, #2563eb);
          border: none;
          border-radius: 10px;
          color: white;
          font-weight: bold;
          cursor: pointer;
          transition: 0.3s;
        }
        .analyze-btn:hover {
          background: linear-gradient(90deg, #6d28d9, #1d4ed8);
        }
        .analyze-btn:disabled {
          background: gray;
          cursor: not-allowed;
        }
        .error {
          background: rgba(239, 68, 68, 0.2);
          border: 1px solid rgba(239, 68, 68, 0.5);
          padding: 10px;
          border-radius: 8px;
          margin-top: 15px;
          color: #fecaca;
        }
        .results { margin-top: 40px; }
        .results-grid { display: grid; gap: 20px; }
        .result-card {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 14px;
          padding: 20px;
        }
        .result-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }
        .score-box {
          background: linear-gradient(90deg, #8b5cf6, #3b82f6);
          padding: 6px 12px;
          border-radius: 8px;
          font-weight: bold;
        }
        .result-section { margin-top: 10px; }
        .result-box {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          padding: 10px;
          margin-top: 4px;
          font-size: 14px;
          color: #e0e7ff;
          max-height: 100px;
          overflow-y: auto;
        }
      `}</style>

      <header className="header">
        <div className="header-left">
          <div className="logo">🎧</div>
          <div>
            <h1>Audio Analyzer</h1>
            <p>AI-Powered Audio Analysis</p>
          </div>
        </div>
        <div className="user-info">
          <div className="online-dot"></div>
          <span>{userPhoneNumber}</span>
        </div>
      </header>

      <div className="card">
        <h2>Upload Audio Files</h2>
        <div
          className={`drop-zone ${dragActive ? 'active' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => document.getElementById('audio-upload').click()}
        >
          <p><b>Drop your audio files here</b> or click to browse</p>
          <div className="formats">Supported: MP3, WAV, OGG, M4A, AAC, FLAC</div>
          <input
            id="audio-upload"
            type="file"
            accept="audio/*"
            multiple
            onChange={handleFileChange}
            className="hidden-input"
          />
        </div>

        {files.length > 0 && (
          <div className="files-list">
            <div className="files-header">
              <h3>Selected Files ({files.length})</h3>
              <button onClick={() => setFiles([])} className="clear-btn">Clear all</button>
            </div>
            <ul>
              {files.map((file, i) => (
                <li key={i}>
                  <span>{file.name}</span>
                  <span>{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                  <button onClick={(e) => { e.stopPropagation(); removeFile(i); }}>✖</button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={loading || files.length === 0}
          className="analyze-btn"
        >
          {loading ? `Analyzing ${files.length} file${files.length > 1 ? 's' : ''}...` 
          : `Analyze ${files.length} Audio File${files.length > 1 ? 's' : ''}`}
        </button>

        {error && <div className="error">{error}</div>}
      </div>

      {results.length > 0 && (
        <div className="results">
          <h2>Analysis Results</h2>
          <div className="results-grid">
            {results.map((r, i) => (
              <div key={i} className="result-card">
                <div className="result-header">
                  <h3>{r.fileName}</h3>
                  <div className="score-box">{r.finalScore ?? 'N/A'}</div>
                </div>
                {r.error ? (
                  <div className="error">{r.error}</div>
                ) : (
                  <>
                    <div className="result-section">
                      <h4>Transcript</h4>
                      <div className="result-box">
                        {r.transcript || 'No transcript available'}
                      </div>
                    </div>
                    <div className="result-section">
                      <h4>Feedback</h4>
                      <div className="result-box">
                        <pre>{formatFeedback(r.feedback)}</pre>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
