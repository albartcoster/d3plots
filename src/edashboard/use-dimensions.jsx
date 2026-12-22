import { useEffect, useLayoutEffect, useState } from "react";

export const useDimensions = (targetRef) => {

  const getDimensions = () => {
    return {
      width: targetRef.current ? targetRef.current.offsetWidth : 0,
      height: targetRef.current ? targetRef.current.offsetHeight : 0
    };
  };

  const [dimensions, setDimensions] = useState(getDimensions);

  const handleResize = () => {
    setDimensions(getDimensions());
  };

  useEffect(() => {
    if (!targetRef.current || typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
    const observer = new ResizeObserver(handleResize);
    observer.observe(targetRef.current);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    handleResize();
  }, []);

  return dimensions;
}