import { useState } from 'react';
import { getCompleteSubstanceData, SubstanceData } from '@/lib/api';

interface DebugSubstanceProps {
  name: string;
}

export default function DebugSubstance({ name }: DebugSubstanceProps) {
  const [clientResult, setClientResult] = useState<SubstanceData | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const testClientSideFetch = async () => {
    setIsLoading(true);
    setClientError(null);
    setClientResult(null);
    
    try {
      console.log('[DEBUG] Starting client-side fetch test...');
      const result = await getCompleteSubstanceData(name);
      console.log('[DEBUG] Client-side fetch successful:', result);
      setClientResult(result);
    } catch (error) {
      console.error('[DEBUG] Client-side fetch failed:', error);
      setClientError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="border p-4 rounded-lg bg-gray-50 mb-4">
      <h3 className="font-bold mb-2">Debug: Client-side Data Fetch</h3>
      <p className="text-sm mb-2">Testing substance: {name}</p>
      
      <button 
        onClick={testClientSideFetch}
        disabled={isLoading}
        className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {isLoading ? 'Testing...' : 'Test Client-side Fetch'}
      </button>
      
      {clientError && (
        <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded">
          <strong>Client Error:</strong> {clientError}
        </div>
      )}
      
      {clientResult && (
        <div className="mt-2 p-2 bg-green-100 border border-green-300 rounded">
          <strong>Client Success:</strong> {clientResult.name} (CID: {clientResult.cid})
        </div>
      )}
    </div>
  );
}
