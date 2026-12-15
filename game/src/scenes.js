// Scene catalogue for Double Take. Each scene is painted from data by paint.js;
// the right-hand panel repaints the same scene with a set of difference ids
// switched on, so every difference is a real rendered change (a colour, a
// missing object, a moved detail), never a hidden overlay.
// Coordinates are in the 640x480 picture space both panels share.

export const W = 640;
export const H = 480;

export const SCENES = [
  {
    id: 'lane',
    name: 'Lantern Lane Market',
    tag: 'Scene 1 · Warm-up',
    seconds: 150,
    blurb: 'A sunny market street. Seven things quietly changed between the two pictures.',
    diffs: [
      { id: 'awning', x: 102, y: 245, r: 50, label: 'The bakery awning changed colour' },
      { id: 'lantern', x: 456, y: 112, r: 34, label: 'A paper lantern vanished from the string' },
      { id: 'cat', x: 512, y: 402, r: 40, label: 'The cat turned ginger' },
      { id: 'clock', x: 320, y: 108, r: 36, label: 'The tower clock tells a different time' },
      { id: 'balloons', x: 574, y: 168, r: 40, label: 'One balloon changed colour' },
      { id: 'apples', x: 212, y: 358, r: 42, label: 'The apple pile lost its green apples' },
      { id: 'wreath', x: 452, y: 300, r: 36, label: 'The wreath left the tea-shop door' },
    ],
  },
  {
    id: 'harbor',
    name: 'Harbor at Dawn',
    tag: 'Scene 2 · Getting trickier',
    seconds: 165,
    blurb: 'Boats, buoys and one very tall lighthouse. Eight differences hide in the harbour.',
    diffs: [
      { id: 'lighthouse', x: 108, y: 228, r: 44, label: 'A lighthouse stripe changed colour' },
      { id: 'sail', x: 352, y: 244, r: 46, label: 'The big sail gained a stripe' },
      { id: 'flag', x: 492, y: 149, r: 38, label: 'The harbour flag flipped colour' },
      { id: 'buoy', x: 96, y: 412, r: 40, label: 'A buoy went missing' },
      { id: 'gull', x: 206, y: 112, r: 38, label: 'One gull flew away' },
      { id: 'crates', x: 543, y: 358, r: 46, label: 'A fish crate changed colour' },
      { id: 'window', x: 108, y: 126, r: 36, label: 'The lamp-room light went out' },
      { id: 'boat', x: 198, y: 362, r: 46, label: 'The little rowboat changed colour' },
    ],
  },
  {
    id: 'bookshop',
    name: 'The Cozy Bookshop',
    tag: 'Scene 3 · Detail hunt',
    seconds: 180,
    blurb: 'Shelves of books, a sleeping cat and nine small betrayals of detail.',
    diffs: [
      { id: 'book', x: 140, y: 192, r: 42, label: 'One book spine changed colour' },
      { id: 'lamp', x: 540, y: 212, r: 44, label: 'The lamp shade changed colour' },
      { id: 'clock', x: 330, y: 92, r: 38, label: 'The wall clock moved on' },
      { id: 'plant', x: 84, y: 318, r: 44, label: 'A flower appeared on the plant' },
      { id: 'teapot', x: 452, y: 352, r: 40, label: 'The teapot lost its stripes' },
      { id: 'picture', x: 488, y: 100, r: 44, label: 'The painting lost its moon' },
      { id: 'cat', x: 286, y: 414, r: 44, label: 'The rug cat opened its eyes' },
      { id: 'cushion', x: 151, y: 358, r: 42, label: 'The armchair cushion changed colour' },
      { id: 'globe', x: 560, y: 330, r: 40, label: 'The globe turned a different ocean' },
    ],
  },
  {
    id: 'festival',
    name: 'Night Festival Garden',
    tag: 'Scene 4 · Expert eyes',
    seconds: 195,
    blurb: 'String lights, stalls and an owl. Ten differences in the dark — good luck.',
    diffs: [
      { id: 'moon', x: 556, y: 74, r: 42, label: 'The moon gained a crater shadow' },
      { id: 'owl', x: 96, y: 176, r: 40, label: 'The owl closed one eye' },
      { id: 'tent', x: 196, y: 300, r: 54, label: 'A tent stripe changed colour' },
      { id: 'wheel', x: 411, y: 292, r: 44, label: 'One wheel cabin changed colour' },
      { id: 'lights', x: 320, y: 179, r: 42, label: 'A string-light bulb went out' },
      { id: 'balloon', x: 548, y: 300, r: 44, label: 'The balloon bunch lost a balloon' },
      { id: 'sign', x: 330, y: 360, r: 44, label: 'The stall sign changed its star' },
      { id: 'firefly', x: 176, y: 412, r: 56, label: 'A cluster of fireflies moved' },
      { id: 'cat', x: 452, y: 424, r: 40, label: 'The festival cat lost its bow' },
      { id: 'star', x: 238, y: 66, r: 38, label: 'The brightest star vanished' },
    ],
  },
];
