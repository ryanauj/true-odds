/**
 * Main App component
 */

import { useState, useEffect } from 'react';
import { Slate, Analysis } from './types/models';
import { ViewConfig } from './types/filters';
import { useAnalysisWorker } from './hooks/useAnalysisWorker';
import SlateEditor from './components/SlateEditor';
import AnalysisView from './components/AnalysisView';

const API_URL = 'http://localhost:3001/api';

function App() {
  const [slates, setSlates] = useState<Slate[]>([]);
  const [currentSlate, setCurrentSlate] = useState<Slate | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<ViewConfig>({
    filter: null,
    sort: [{ field: 'probability', direction: 'desc' }],
    pagination: { page: 1, page_size: 20 }
  });

  const { analyzeSlate } = useAnalysisWorker();

  // Load slates on mount
  useEffect(() => {
    fetch(`${API_URL}/slates?user_id=user-1`)
      .then(res => res.json())
      .then(data => {
        setSlates(data);
        if (data.length > 0) {
          setCurrentSlate(data[0]);
        }
      })
      .catch(err => console.error('Error loading slates:', err));
  }, []);

  // Analyze slate when it changes or view changes
  useEffect(() => {
    if (!currentSlate) return;

    setLoading(true);
    analyzeSlate(currentSlate, view, (response) => {
      setAnalysis(response.analysis);
      setLoading(false);
    });
  }, [currentSlate, view, analyzeSlate]);

  const handleSlateUpdate = async (updatedSlate: Slate) => {
    try {
      const res = await fetch(`${API_URL}/slates/${updatedSlate.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedSlate)
      });
      const saved = await res.json();
      setCurrentSlate(saved);
      setSlates(slates.map(s => s.id === saved.id ? saved : s));
    } catch (err) {
      console.error('Error updating slate:', err);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
      <h1>True Odds App</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <label>
          Select Slate:{' '}
          <select
            value={currentSlate?.id || ''}
            onChange={(e) => {
              const slate = slates.find(s => s.id === e.target.value);
              if (slate) setCurrentSlate(slate);
            }}
          >
            {slates.map(slate => (
              <option key={slate.id} value={slate.id}>
                {slate.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {currentSlate && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px' }}>
          <div>
            <SlateEditor
              slate={currentSlate}
              onUpdate={handleSlateUpdate}
            />
          </div>
          
          <div>
            {loading && <p>Analyzing...</p>}
            {analysis && !loading && (
              <AnalysisView
                analysis={analysis}
                view={view}
                onViewChange={setView}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
