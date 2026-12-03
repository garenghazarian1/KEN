import { afterEach, describe, expect, it, vi } from "vitest";
import { onServicesOpen, requestServicesOpen, takeServicesOpen } from "./servicesMenuOpen";

afterEach(() => {
  takeServicesOpen();
});

describe("services menu open request", () => {
  it("keeps a tap made before the menu mounts, once", () => {
    requestServicesOpen();
    expect(takeServicesOpen()).toBe(true);
    expect(takeServicesOpen()).toBe(false);
  });

  it("opens a menu that is already mounted, and leaves nothing pending", () => {
    const open = vi.fn();
    const stop = onServicesOpen(open);
    requestServicesOpen();
    expect(open).toHaveBeenCalledTimes(1);
    expect(takeServicesOpen()).toBe(false);
    stop();
  });

  it("waits for the next menu again after the old one unmounts", () => {
    const open = vi.fn();
    const stop = onServicesOpen(open);
    stop();
    requestServicesOpen();
    expect(open).not.toHaveBeenCalled();
    expect(takeServicesOpen()).toBe(true);
  });
});
