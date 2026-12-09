import {
  createContext,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
} from "react";

const Leaving = createContext<(() => void) | null>(null);

/**
 * `{open && <Dialog />}` inside it leaves with motion: the last children stay on the page, told by `useLeaving`
 * they are on their way out, until their exit animation ends. Opened again before that, they turn back.
 */
export const Presence = ({ children }: { children: ReactNode }): ReactNode => {
  const kept = useRef<ReactNode>(null);
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const gone = useCallback(() => {
    kept.current = null;
    rerender();
  }, []);
  if (children) kept.current = children;
  return <Leaving.Provider value={children ? null : gone}>{children || kept.current}</Leaving.Provider>;
};

/**
 * Inside `Presence`: whether this is leaving. Once `ref`'s own animations (its exit transition) end, it goes;
 * with none running (reduced motion) at once.
 */
export const useLeaving = (ref: RefObject<Element | null>): boolean => {
  const gone = useContext(Leaving);
  useEffect(() => {
    if (!gone) return;
    let live = true;
    const running = ref.current?.getAnimations() ?? [];
    // Settled, not fulfilled: a transition cut short (a glow as the pointer leaves) must not keep it forever.
    // Opened again meanwhile, `gone` only drops the kept copy.
    void Promise.allSettled(running.map((a) => a.finished)).then(() => live && gone());
    return () => {
      live = false;
    };
  }, [gone, ref]);
  return gone !== null;
};

/** Children whose exit is another element's motion (a drawer sliding away): they stay until it ends. */
export const LeavingWith = ({
  target,
  children,
}: {
  target: RefObject<Element | null>;
  children: ReactNode;
}): ReactNode => {
  useLeaving(target);
  return children;
};
