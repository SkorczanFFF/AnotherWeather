import { Component, type ReactNode } from "react";

interface IsolatedProps {
  children: ReactNode;
  fallback?: ReactNode;
}

/** A part of the page whose failure takes nothing else with it, above all the search. */
export class Isolated extends Component<IsolatedProps, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error("Part of the page failed:", error);
  }
  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}
