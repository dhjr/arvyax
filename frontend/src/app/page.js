'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

const USER_ID = '123';

export default function JournalDashboard() {
  const [entries, setEntries] = useState([]);
  const [text, setText] = useState('');
  const [ambience, setAmbience] = useState('forest');
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState(null);
  const [apiBase, setApiBase] = useState('http://127.0.0.1:5005/api/journal');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const host = window.location.hostname;
      if (host === 'localhost' || host === '127.0.0.1') {
        setApiBase(`http://127.0.0.1:5005/api/journal`);
      } else {
        // Use environment variable if available, otherwise fallback
        const envUrl = process.env.NEXT_PUBLIC_API_URL;
        setApiBase(envUrl || `https://arvyax-assignment-1mma.onrender.com/api/journal`);
      }
    }
  }, []);

  useEffect(() => {
    if (apiBase) {
      fetchEntries();
      fetchInsights();
    }
  }, [apiBase]);

  const fetchEntries = async () => {
    try {
      const res = await axios.get(`${apiBase}/${USER_ID}`);
      setEntries(res.data);
    } catch (err) {
      console.error('Error fetching entries', err);
    }
  };

  const fetchInsights = async () => {
    try {
      const res = await axios.get(`${apiBase}/insights/${USER_ID}`);
      setInsights(res.data);
    } catch (err) {
      console.error('Error fetching insights', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    try {
      await axios.post(apiBase, {
        userId: USER_ID,
        ambience,
        text
      });
      setText('');
      fetchEntries();
      fetchInsights();
    } catch (err) {
      console.error('Submission error:', err);
      alert('Error: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header style={{ marginBottom: '3rem', borderBottom: '1px solid #eee', paddingBottom: '1rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Journal System</h1>
        {insights && (
          <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#666' }}>
            {insights.totalEntries} entries recorded • Most used: {insights.mostUsedAmbience}
          </div>
        )}
      </header>

      <main>
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>New Entry</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              {['forest', 'ocean', 'mountain'].map((amb) => (
                <button
                  key={amb}
                  type="button"
                  onClick={() => setAmbience(amb)}
                  className="btn"
                  style={{
                    backgroundColor: ambience === amb ? '#111' : '#fff',
                    color: ambience === amb ? '#fff' : '#111',
                    border: '1px solid #111',
                    textTransform: 'capitalize'
                  }}
                >
                  {amb}
                </button>
              ))}
            </div>
            
            <textarea
              className="input"
              style={{ minHeight: '120px' }}
              placeholder="Write your journal entry..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />

            <button 
              disabled={loading}
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              {loading ? 'Analyzing...' : 'Save Entry'}
            </button>
          </form>
        </div>

        {insights && (
          <div className="card" style={{ background: '#fff' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Insights</h2>
            <div style={{ display: 'flex', gap: '2rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#666', fontWeight: '600', textTransform: 'uppercase' }}>Top Emotion</div>
                <div style={{ fontSize: '1.25rem', fontWeight: '700', textTransform: 'capitalize' }}>{insights.topEmotion}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#666', fontWeight: '600', textTransform: 'uppercase' }}>Recent Stats</div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                  {insights.recentKeywords?.map(k => (
                    <span key={k} style={{ fontSize: '0.75rem', background: '#eee', padding: '2px 8px', borderRadius: '4px' }}>{k}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div style={{ marginTop: '3rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>History</h2>
          {entries.map((entry) => (
            <div key={entry._id} className="card" style={{ background: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className={`badge badge-${entry.ambience}`}>{entry.ambience}</span>
                <span style={{ fontSize: '0.75rem', color: '#999' }}>{new Date(entry.createdAt).toLocaleDateString()}</span>
              </div>
              <p style={{ margin: '0.75rem 0' }}>{entry.text}</p>
              {entry.analysis && (
                <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '0.75rem', fontSize: '0.875rem' }}>
                  <strong>{entry.analysis.emotion}</strong>: {entry.analysis.summary}
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
