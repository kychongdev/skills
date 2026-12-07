---
name: react-testing
description: Test React components with React Testing Library. Use when writing or fixing tests for React components or hooks.
---

# React testing

## Principles

- Test behavior the user can see, not implementation details (no reading state, no shallow rendering).
- Query in this order of preference: `getByRole` → `getByLabelText` → `getByText` → `getByTestId` (last resort).
- Use `userEvent` (not `fireEvent`) to simulate interaction, and `await` its calls.
- Use `findBy*` for content that appears asynchronously; avoid manual `waitFor` around `getBy*` when `findBy*` works.
- Mock at the network boundary (e.g. MSW), not by mocking your own modules.

## Example

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UserCard } from "./UserCard";

test("calls onSelect with the name when clicked", async () => {
  const onSelect = vi.fn();
  render(<UserCard name="Ada" onSelect={onSelect} />);

  await userEvent.click(screen.getByRole("button", { name: "Ada" }));

  expect(onSelect).toHaveBeenCalledWith("Ada");
});
```
