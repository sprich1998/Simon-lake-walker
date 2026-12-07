"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";

const Playground = dynamic(() => import("./playground"), { ssr: false });

export class PlaygroundLoader extends Component<Record<string, never>, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render(): ReactNode {
    if (this.state.failed) {
      return (
        <p role="status" className="absolute inset-x-6 top-1/2 text-center">
          The scene could not start.
        </p>
      );
    }
    return <Playground />;
  }
}
