import React, { Component, ErrorInfo, ReactNode } from "react";
import { posthog } from "@/lib/posthog";
import ServerError from "@/pages/server-error";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    posthog?.captureException(error, {
      $exception_boundary: errorInfo.componentStack,
    });

    if (process.env.NODE_ENV !== "production") {
      console.error("ErrorBoundary caught an uncaught exception:", error, errorInfo);
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: undefined });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return <ServerError error={this.state.error} resetError={this.handleReset} />;
    }
    return this.props.children;
  }
}
