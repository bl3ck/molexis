'use client';

import { useEffect, useRef, useState } from 'react';
import cubaneData from '@/lib/data/cubane-3d.json';

interface DynamicCubane3DProps {
  className?: string;
}

// Type for 3Dmol module
interface Viewer {
  clear(): void;
  addModel(data: string, format: string): unknown;
  setStyle(selector: object, style: object): void;
  addStyle(selector: object, style: object): void;
  zoomTo(): void;
  zoom(factor: number): void;
  render(): void;
  spin(enable: boolean, speed?: number): void;
}

interface ThreeDMol {
  createViewer(element: HTMLElement, config?: object): Viewer;
}

export default function DynamicCubane3D({ className }: DynamicCubane3DProps) {
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const viewerObj = useRef<Viewer | null>(null);
  const [sdfData, setSdfData] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [$3Dmol, set3Dmol] = useState<ThreeDMol | null>(null);

  // Dynamically import 3Dmol only on client
  useEffect(() => {
    let isMounted = true;
    import('3dmol').then((mod) => {
      if (isMounted) set3Dmol(mod.default || mod);
    });
    return () => { isMounted = false; };
  }, []);

  // Load 3D structure data from static JSON
  useEffect(() => {
    try {
      setIsLoading(true);
      setError('');

      if (cubaneData.sdf) {
        setSdfData(cubaneData.sdf);
      } else {
        throw new Error('No SDF data found in cubane data');
      }
    } catch (err) {
      console.error('Error loading cubane 3D structure:', err);
      setError(err instanceof Error ? err.message : 'Failed to load 3D structure');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initialize 3D viewer when both 3Dmol and SDF data are available
  useEffect(() => {
    if (!$3Dmol || !viewerRef.current || !sdfData) return;

    const config = { 
      backgroundColor: '#000',
      disableZoom: false
    };
    
    const viewer = $3Dmol.createViewer(viewerRef.current, config);
    viewerObj.current = viewer;

    viewer.clear();
    viewer.addModel(sdfData, 'sdf');

    // Apply attractive styling
    viewer.setStyle({}, { 
      stick: { 
        colorscheme: 'Jmol',
        radius: 0.15
      }
    });

    // Add a subtle sphere representation for better visibility
    viewer.addStyle({}, { 
      sphere: { 
        colorscheme: 'Jmol',
        scale: 0.25,
        opacity: 0.8
      }
    });

    viewer.zoomTo();
    viewer.zoom(1.9);
    viewer.render();

    // Enable gentle rotation
    viewer.spin(true, 0.5);

    // Cleanup
    return () => {
      if (viewerObj.current) {
        viewerObj.current.clear();
      }
    };
  }, [$3Dmol, sdfData]);

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center bg-card rounded-2xl ${className || 'w-full h-[400px]'}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-mblue mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Loading 3D structure...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex items-center justify-center bg-card rounded-2xl ${className || 'w-full h-[400px]'}`}>
        <div className="text-center text-red-500">
          <p className="text-sm">Failed to load 3D structure</p>
          <p className="text-xs text-muted-foreground mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative bg-card rounded-2xl overflow-hidden ${className || 'w-full h-[400px]'}`}>
      <div ref={viewerRef} className="w-full h-full" />
      <div className="absolute bottom-4 left-4 right-4 text-center">
        <h3 className="text-base font-semibold bg-background/80 backdrop-blur-sm rounded-lg px-3 py-1 inline-block">
          Cubane (C₈H₈)
        </h3>
      </div>
    </div>
  );
}
