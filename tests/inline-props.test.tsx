import React from "react";
import { act, render, screen } from "@testing-library/react";
import { CakeProvider } from "../src/context";
import { CakeLazy } from "../src/layer";
import type { CakeState } from "../src/types";
import { CakeUpgrade } from "../src/upgrade";
import { CakeWatch, useCakeWatchtower } from "../src/watchtower";

// Effects and lazy components must not depend on the identity of inline props.
// The render guard turns an endless loop into a failure instead of a hang.
const useRenderGuard = () => {
  const renders = React.useRef(0);
  React.useEffect(() => {
    renders.current += 1;
    if (renders.current > 20) {
      throw new Error("render loop");
    }
  });
};

const flush = () => act(async () => undefined);

const renderHost = async (ui: () => React.ReactElement) => {
  const { rerender } = render(ui());
  await flush();
  return async () => {
    rerender(ui());
    await flush();
  };
};

test("inline onChange and config that set parent state do not loop", async () => {
  const seen = jest.fn();
  const App = () => {
    useRenderGuard();
    const [state, setState] = React.useState<CakeState>();
    return (
      <CakeProvider
        config={{ watchtower: { enabled: true, targets: ["hero"] } }}
        onChange={(next) => {
          seen(state?.ready);
          setState(next);
        }}
      >
        <button onClick={() => window.dispatchEvent(new Event("offline"))}>{String(state?.ready)}</button>
      </CakeProvider>
    );
  };

  render(<App />);
  await flush();
  expect(screen.getByRole("button").textContent).toBe("true");
  expect(seen).toHaveBeenCalledTimes(1);

  // The latest closure is the one that gets called.
  act(() => {
    window.dispatchEvent(new Event("offline"));
  });
  expect(seen).toHaveBeenLastCalledWith(true);
});

test("a config with new values is still applied", async () => {
  const onChange = jest.fn();
  const ui = (allowMotionOnLite: boolean) => (
    <CakeProvider config={{ features: { allowMotionOnLite } } as never} onChange={onChange}>
      x
    </CakeProvider>
  );
  const { rerender } = render(ui(false));
  rerender(ui(false));
  expect(onChange).toHaveBeenCalledTimes(1);
  rerender(ui(true));
  expect(onChange).toHaveBeenCalledTimes(2);
});

test("inline watchtower targets do not loop with a parent that reads the watchtower", async () => {
  const App = () => {
    useRenderGuard();
    useCakeWatchtower("hero");
    return (
      <CakeProvider autoDetect={false} config={{ watchtower: { enabled: true, targets: ["hero"] } }}>
        <CakeWatch />
        <p>ok</p>
      </CakeProvider>
    );
  };
  render(<App />);
  await flush();
  expect(screen.getByText("ok")).toBeInTheDocument();
});

describe.each([
  ["CakeUpgrade", CakeUpgrade],
  ["CakeLazy", CakeLazy]
] as const)("%s loader", (_name, Component) => {
  const extra = Component === CakeUpgrade ? { strategy: "immediate" as const } : {};

  test("an inline loader keeps the component mounted and visible across parent renders", async () => {
    const mounts = jest.fn();
    const fallbackShown = jest.fn();
    const Fallback = () => {
      React.useEffect(() => {
        fallbackShown();
      }, []);
      return null;
    };
    const Enhanced = () => {
      React.useEffect(() => {
        mounts();
      }, []);
      return <input data-testid="enhanced" />;
    };
    const rerender = await renderHost(() => (
      <CakeProvider initialTier="rich" autoDetect={false}>
        <Component
          {...extra}
          fallback={<Fallback />}
          loader={() => Promise.resolve({ default: Enhanced })}
        />
      </CakeProvider>
    ));
    const input = screen.getByTestId("enhanced");
    fallbackShown.mockClear();
    await rerender();
    await rerender();
    expect(screen.getByTestId("enhanced")).toBe(input);
    expect(mounts).toHaveBeenCalledTimes(1);
    expect(fallbackShown).not.toHaveBeenCalled();
  });

  test("a loader for another component still swaps it in", async () => {
    let name = "a";
    const components: Record<string, React.ComponentType> = { a: () => <p>a</p>, b: () => <p>b</p> };
    const rerender = await renderHost(() => {
      const picked = components[name];
      return (
        <CakeProvider initialTier="rich" autoDetect={false}>
          <Component {...extra} loader={() => Promise.resolve({ default: picked })} />
        </CakeProvider>
      );
    });
    expect(screen.getByText("a")).toBeInTheDocument();
    name = "b";
    await rerender();
    expect(screen.getByText("b")).toBeInTheDocument();
    expect(screen.queryByText("a")).toBeNull();
  });
});

test("an inline strategy keeps its timer, and nothing loads early", async () => {
  jest.useFakeTimers();
  try {
    const loader = jest.fn(() => Promise.resolve({ default: () => <p>enhanced</p> }));
    const rerender = await renderHost(() => (
      <CakeProvider initialTier="rich" autoDetect={false}>
        <CakeUpgrade strategy={{ type: "timeout", ms: 250 }} loader={() => loader()} />
      </CakeProvider>
    ));
    act(() => {
      jest.advanceTimersByTime(200);
    });
    await rerender();
    expect(loader).not.toHaveBeenCalled();
    act(() => {
      jest.advanceTimersByTime(50);
    });
    await flush();
    expect(screen.getByText("enhanced")).toBeInTheDocument();
  } finally {
    jest.useRealTimers();
  }
});
