'use client';

import { useState } from 'react';

interface ApiResult {
  format: string;
  service: string;
  version: string;
  timestamp: string;
  structure: string;
  input?: Record<string, unknown>;
}

export default function Test3DStructure() {
  const [smiles, setSmiles] = useState('CCO');
  const [result, setResult] = useState<ApiResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTest = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/get-3d-structure', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          smiles,
          format: 'sdf'
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Test RDKit 3D Structure Generation</h1>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            SMILES or Molecule Name:
          </label>
          <input
            type="text"
            value={smiles}
            onChange={(e) => setSmiles(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded"
            placeholder="Enter SMILES (e.g., CCO) or name (e.g., caffeine)"
          />
        </div>

        <button
          onClick={handleTest}
          disabled={loading}
          className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
        >
          {loading ? 'Generating...' : 'Generate 3D Structure'}
        </button>

        {error && (
          <div className="p-4 bg-red-100 border border-red-400 rounded">
            <strong>Error:</strong> {error}
          </div>
        )}

        {result && (
          <div className="space-y-4">
            <div className="p-4 bg-green-100 border border-green-400 rounded">
              <strong>Success!</strong> Generated 3D structure using RDKit
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold mb-2">Input Information:</h3>
                <pre className="text-sm bg-gray-100 p-2 rounded overflow-auto">
                  {JSON.stringify(result.input, null, 2)}
                </pre>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Response Metadata:</h3>
                <div className="text-sm bg-gray-100 p-2 rounded">
                  <p><strong>Format:</strong> {result.format}</p>
                  <p><strong>Service:</strong> {result.service}</p>
                  <p><strong>Version:</strong> {result.version}</p>
                  <p><strong>Generated:</strong> {new Date(result.timestamp).toLocaleString()}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">3D SDF Structure:</h3>
              <textarea
                value={result.structure}
                readOnly
                className="w-full h-64 p-2 border border-gray-300 rounded font-mono text-xs"
                placeholder="SDF structure will appear here..."
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
