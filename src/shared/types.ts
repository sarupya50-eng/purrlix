export interface PurrlixBridge {
  window: {
    minimize(): void;
    toggleMaximize(): void;
    close(): void;
    isMaximized(): Promise<boolean>;
  };
}

declare global {
  interface Window {
    purrlix?: PurrlixBridge;
  }
}
