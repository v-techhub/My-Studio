// Lightweight, editorial geometric orbital studio-assembly Lottie JSON
// Bundled locally so it loads in 0ms with zero external CDN latency.
export const STUDIO_LOADER_LOTTIE = {
  v: "5.9.0",
  fr: 60,
  ip: 0,
  op: 120,
  w: 200,
  h: 200,
  nm: "MYStudio Editorial Assembly",
  ddd: 0,
  assets: [],
  layers: [
    // Outer rotating architectural ring
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "OuterRing",
      sr: 1,
      ks: {
        o: { a: 0, k: 45 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [0], e: [360] },
            { t: 120, s: [360] },
          ],
        },
        p: { a: 0, k: [100, 100, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: "el",
          p: { a: 0, k: [0, 0] },
          s: { a: 0, k: [148, 148] },
          nm: "Ellipse",
        },
        {
          ty: "st",
          c: { a: 0, k: [0.231, 0.51, 0.965, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 2 },
          lc: 2,
          lj: 1,
          d: [
            { n: "d", nm: "dash", v: { a: 0, k: 8 } },
            { n: "g", nm: "gap", v: { a: 0, k: 10 } },
          ],
          nm: "Stroke",
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
    },
    // Orbiting blue satellite dot
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "Satellite",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [0], e: [360] },
            { t: 120, s: [360] },
          ],
        },
        p: { a: 0, k: [100, 100, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        {
          ty: "el",
          p: { a: 0, k: [0, -74] },
          s: { a: 0, k: [12, 12] },
          nm: "Dot",
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.231, 0.51, 0.965, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill",
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
    },
    // Inner counter-rotating rounded square frame
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: "InnerFrame",
      sr: 1,
      ks: {
        o: { a: 0, k: 85 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [45], e: [-135] },
            { t: 120, s: [-135] },
          ],
        },
        p: { a: 0, k: [100, 100, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [92, 92, 100], e: [106, 106, 100] },
            { t: 60, s: [106, 106, 100], e: [92, 92, 100] },
            { t: 120, s: [92, 92, 100] },
          ],
        },
      },
      shapes: [
        {
          ty: "rc",
          p: { a: 0, k: [0, 0] },
          s: { a: 0, k: [82, 82] },
          r: { a: 0, k: 22 },
          nm: "RoundedRect",
        },
        {
          ty: "st",
          c: { a: 0, k: [0.631, 0.631, 0.667, 1] },
          o: { a: 0, k: 50 },
          w: { a: 0, k: 2 },
          lc: 2,
          lj: 2,
          nm: "Stroke",
        },
      ],
      ip: 0,
      op: 120,
      st: 0,
    },
  ],
};
