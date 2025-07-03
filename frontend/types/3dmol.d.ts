declare module '3dmol' {
  interface ViewerConfig {
    backgroundColor?: string;
    disableZoom?: boolean;
    [key: string]: unknown;
  }

  interface StyleSpec {
    stick?: {
      colorscheme?: string;
      radius?: number;
      [key: string]: unknown;
    };
    sphere?: {
      colorscheme?: string;
      scale?: number;
      opacity?: number;
      [key: string]: unknown;
    };
    [key: string]: unknown;
  }

  interface Model {
    [key: string]: unknown;
  }

  interface Viewer {
    clear(): void;
    addModel(data: string, format: string): Model;
    setStyle(selector: object, style: StyleSpec): void;
    addStyle(selector: object, style: StyleSpec): void;
    zoomTo(): void;
    zoom(factor: number): void;
    render(): void;
    spin(enable: boolean, speed?: number): void;
    [key: string]: unknown;
  }

  function createViewer(element: HTMLElement, config?: ViewerConfig): Viewer;

  const _3Dmol: {
    createViewer: typeof createViewer;
    [key: string]: unknown;
  };

  export = _3Dmol;
  export default _3Dmol;
}
