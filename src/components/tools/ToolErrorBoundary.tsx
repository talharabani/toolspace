"use client";

import React from "react";
import { Alert, Button } from "@/components/ui/Primitives";

interface State {
  hasError: boolean;
}

export class ToolErrorBoundary extends React.Component<
  { children: React.ReactNode; toolName: string },
  State
> {
  constructor(props: { children: React.ReactNode; toolName: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <Alert variant="error" title={`${this.props.toolName} encountered an error`}>
          <p>
            Something went wrong while running this tool. Other tools on Toolspace
            are unaffected.
          </p>
          <div className="mt-3">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => this.setState({ hasError: false })}
            >
              Reset tool
            </Button>
          </div>
        </Alert>
      );
    }

    return this.props.children;
  }
}
