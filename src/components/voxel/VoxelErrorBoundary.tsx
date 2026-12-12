'use client';

import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onError: () => void;
}

interface State {
  hasError: boolean;
}

/**
 * Contains failures from the 3-D scene (renderer creation inside R3F's layout
 * effect, errors re-thrown from the Canvas's inner boundary, chunk load
 * failures) so they can't unmount the rest of the page.
 */
export class VoxelErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('[VoxelWorld] 3-D scene unavailable, showing static fallback.', error);
    this.props.onError();
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}
