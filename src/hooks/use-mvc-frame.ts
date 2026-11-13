import { useEffect, type RefObject } from "react";

export function useMvcFrameHeight(contentRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const content = contentRef.current;
    if (window.parent === window || !content) return;

    const targetOrigin = import.meta.env.VITE_MVC_ORIGIN || window.location.origin;
    const originalMinHeight = content.style.minHeight;
    const originalBoxSizing = content.style.boxSizing;
    let animationFrame = 0;
    let lastHeight = -1;
    let active = true;

    const sendHeight = () => {
      if (!active) return;
      window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(() => {
        if (!active) return;
        // Measure only the page, never the iframe viewport or portalled modals.
        const height = Math.ceil(content.getBoundingClientRect().height);
        if (height <= 0 || height === lastHeight) return;
        lastHeight = height;
        window.parent.postMessage(
          { source: "a2000-react", type: "A2000_REACT_CONTENT_HEIGHT", height },
          targetOrigin,
        );
      });
    };

    const receiveMinimumHeight = (event: MessageEvent) => {
      if (
        event.origin !== targetOrigin ||
        event.source !== window.parent ||
        event.data?.type !== "A2000_MVC_MIN_CONTENT_HEIGHT"
      )
        return;
      const height = event.data.height;
      if (typeof height !== "number" || !Number.isFinite(height) || height < 0) return;
      // The parent derives this floor from its viewport/sidebar, not our height.
      content.style.boxSizing = "border-box";
      content.style.minHeight = Math.ceil(height) + "px";
      sendHeight();
    };

    const resizeObserver = new ResizeObserver(sendHeight);
    resizeObserver.observe(content);
    window.addEventListener("message", receiveMinimumHeight);
    window.addEventListener("resize", sendHeight);
    window.parent.postMessage({ type: "A2000_REACT_HEIGHT_READY" }, targetOrigin);
    document.fonts?.ready.then(sendHeight);
    sendHeight();

    return () => {
      active = false;
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      window.removeEventListener("message", receiveMinimumHeight);
      window.removeEventListener("resize", sendHeight);
      content.style.minHeight = originalMinHeight;
      content.style.boxSizing = originalBoxSizing;
    };
  }, [contentRef]);
}

export function useMvcFontSize() {
  useEffect(() => {
    if (window.parent === window) return;

    const expectedParentOrigin = import.meta.env.VITE_MVC_ORIGIN || window.location.origin;

    const receiveFontSize = (event: MessageEvent) => {
      if (
        event.origin !== expectedParentOrigin ||
        event.source !== window.parent ||
        event.data?.type !== "A2000_FONT_SIZE"
      )
        return;

      const fontSize = event.data.fontSize;

      if (typeof fontSize !== "string" || !/^(13|14|15|16|17|18)px$/.test(fontSize)) return;

      document.documentElement.style.setProperty("--global-font-size", fontSize);

      document.documentElement.style.fontSize = fontSize;
    };

    window.addEventListener("message", receiveFontSize);

    window.parent.postMessage({ type: "A2000_REACT_READY" }, expectedParentOrigin);

    return () => window.removeEventListener("message", receiveFontSize);
  }, []);
}
