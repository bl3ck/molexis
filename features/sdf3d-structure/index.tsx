'use client';

import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';

const ALL_STYLES = [
    { name: 'stick', label: 'Stick' },
    { name: 'sphere', label: 'Sphere' },
    { name: 'line', label: 'Line' },
];

export default function Sdf3dStructure({ sdfData }: { sdfData: string }) {
    const viewerRef = useRef<HTMLDivElement | null>(null);
    const viewerObj = useRef<any>(null);
    const modelObj = useRef<any>(null);
    const [style, setStyle] = useState<string>('stick');
    const [$3Dmol, set3Dmol] = useState<any>(null);

    // Dynamically import 3Dmol only on client
    useEffect(() => {
        let isMounted = true;
        import('3dmol').then((mod) => {
            if (isMounted) set3Dmol(mod.default || mod);
        });
        return () => { isMounted = false; };
    }, []);

    useEffect(() => {
        if (!$3Dmol || !viewerRef.current || !sdfData) return;

        const config = { 
            backgroundColor: '#0a0a0a',
            disableZoom: true
         };
        const viewer = $3Dmol.createViewer(viewerRef.current, config);
        viewerObj.current = viewer;

        viewer.clear();
        const model = viewer.addModel(sdfData, 'sdf');
        modelObj.current = model;

        applyStyle(viewer, style);
        console.log('3Dmol viewer initialized with SDF data', viewer);
    }, [$3Dmol, sdfData]);

    useEffect(() => {
        if (viewerObj.current && modelObj.current) {
            viewerObj.current.setStyle({}, {}); // Clear previous
            applyStyle(viewerObj.current, style);
        }
    }, [style]);

    const applyStyle = (viewer: any, style: string) => {
        const color = '#01356b'; // custom highlight color

        switch (style) {
            case 'stick':
                viewer.setStyle({}, { stick: { colorscheme: 'Jmol' } });
                break;
            case 'sphere':
                viewer.setStyle({}, { sphere: { scale: 0.3, colorscheme: 'Jmol' } });
                break;
            case 'line':
                viewer.setStyle({}, { line: { colorscheme: 'Jmol' } });
                break;
            case 'cartoon':
                viewer.setStyle({}, { cartoon: { color: color } }); // cartoon supports color directly
                break;
            default:
                viewer.setStyle({}, { stick: {} });
        }

        // Highlight atoms by property
        viewer.setStyle({ elem: 'O' }, {
            stick: { color, radius: 0.2 },
            sphere: { color, scale: 0.2 }
        });
        
        viewer.resize(); // Recalculate size
        viewer.zoomTo();
        viewer.zoom(2);
        viewer.render();

        viewer.spin(true); // Enable spin
    };

    return (
        <>
            <div className="shadow-sm rounded-3xl">
                <div className="relative overflow-hidden">
                    <div ref={viewerRef} style={{ width: '100%', height: '350px', backgroundColor: 'transparent' }} />
                </div>
            </div>
            <div className="p-4 bg-background max-w-md mx-auto gap-1 flex text-center justify-center flex-wrap">
                {ALL_STYLES.map((style) => (
                    <Badge className='text-xs cursor-pointer' onClick={() => setStyle(style.name)} key={style.name}>{style.label}</Badge>
                ))}
            </div>
        </>
    );
}
