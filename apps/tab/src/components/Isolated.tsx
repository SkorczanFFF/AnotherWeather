import { Component, type ReactNode } from "react";

interface IsolatedProps {
  children: ReactNode;
  /** Shown instead once something under it has failed; nothing by default. */
  fallback?: ReactNode;
}

/** A part of the page whose failure takes nothing else with it, above all the search. The error goes to the console. */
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
