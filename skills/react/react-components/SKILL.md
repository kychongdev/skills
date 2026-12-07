---
name: react-components
description: Conventions for writing React function components with TypeScript. Use when creating, refactoring, or reviewing React components.
---

# React components

## Structure

- Function components only; no class components.
- One exported component per file. The file name matches the component (`UserCard.tsx`).
- Type props with an explicit `type Props = { ... }` and destructure them in the signature.
- Keep components small: when one grows past ~150 lines or mixes data fetching with layout, split it.

## State and effects

- Derive values during render instead of copying props into state.
- Reach for `useEffect` only to sync with something outside React (subscriptions, DOM APIs, timers). Do not use it to compute derived data or respond to events.
- Put event logic in event handlers, not in effects.
- Lift state only as high as the nearest common parent that needs it.

## Rendering

- Give list items a stable `key` from the data, never the array index when the list can reorder.
- Memoize (`useMemo`, `useCallback`, `memo`) only when a measured render cost or a referential-equality dependency calls for it.

## Example

```tsx
type Props = {
  name: string;
  onSelect: (name: string) => void;
};

export function UserCard({ name, onSelect }: Props) {
  return (
    <button type="button" onClick={() => onSelect(name)}>
      {name}
    </button>
  );
}
```
