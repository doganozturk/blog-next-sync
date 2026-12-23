import { describe, expect, it, mock, beforeEach } from "bun:test";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeSwitcherClient } from "@/components/theme-switcher/theme-switcher-client";
import { dynamicComponentLoaders } from "../setup";

const mockSetTheme = mock(() => {});
let mockTheme = "system";

await mock.module("next-themes", () => ({
  useTheme: () => ({
    theme: mockTheme,
    setTheme: mockSetTheme,
  }),
}));

describe("ThemeSwitcherClient", () => {
  beforeEach(() => {
    mockSetTheme.mockClear();
    mockTheme = "system";
  });

  it("keeps the icon decorative for each named theme", () => {
    const { rerender } = render(<ThemeSwitcherClient />);
    for (const theme of ["system", "light", "dark"]) {
      mockTheme = theme;
      rerender(<ThemeSwitcherClient />);
      const button = screen.getByRole("button", { name: new RegExp(`^Theme: ${theme}\\.`) });
      const icon = button.querySelector("svg");
      expect(icon).toHaveAttribute("aria-hidden", "true");
    }
  });

  it("switches from system to light", () => {
    render(<ThemeSwitcherClient />);

    const switcher = screen.getByRole("button", {
      name: "Theme: system. Switch to light",
    });
    fireEvent.click(switcher);

    expect(mockSetTheme).toHaveBeenCalledWith("light");
  });

  it("switches from light to dark", () => {
    mockTheme = "light";
    render(<ThemeSwitcherClient />);

    const switcher = screen.getByRole("button", {
      name: "Theme: light. Switch to dark",
    });
    fireEvent.click(switcher);

    expect(mockSetTheme).toHaveBeenCalledWith("dark");
  });

  it("switches from dark to system", () => {
    mockTheme = "dark";
    render(<ThemeSwitcherClient />);

    const switcher = screen.getByRole("button", {
      name: "Theme: dark. Switch to system",
    });
    fireEvent.click(switcher);

    expect(mockSetTheme).toHaveBeenCalledWith("system");
  });
});

describe("ThemeSwitcher", () => {
  it("renders placeholder loading markup when SSR is disabled", async () => {
    const { ThemeSwitcher } = await import(
      "@/components/theme-switcher/theme-switcher"
    );
    const { container } = render(<ThemeSwitcher />);
    const placeholder = container.querySelector("span");

    expect(placeholder).toBeInTheDocument();
    expect(placeholder?.textContent).toBe("\u00a0");
  });

  it("loads a client that can switch the theme", async () => {
    mockSetTheme.mockClear();
    mockTheme = "system";
    const { ThemeSwitcher } = await import(
      "@/components/theme-switcher/theme-switcher"
    );
    const { rerender } = render(<ThemeSwitcher />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    const loadClient = dynamicComponentLoaders.get(ThemeSwitcher);
    if (!loadClient) throw new Error("The dynamic client loader is unavailable");
    const Client = await loadClient();
    rerender(<Client />);

    const button = screen.getByRole("button", {
      name: "Theme: system. Switch to light",
    });
    expect(screen.getByRole("button").querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(button);
    expect(mockSetTheme).toHaveBeenCalledWith("light");
  });
});
