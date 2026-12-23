// A song for each age, written here as notes, so nobody else holds a copyright on them.
//
// lead:  the tune. Numbers are steps of the scale (0 is the root), "." holds the note,
//        "-" is a rest. Two bars to a line.
// drums: one bar each. B big drum, T tom, S snare, K wooden click, H shaker.

export const SONGS = {
  SPARTA: { // a proud march with horns
    bpm: 96, root: 50, scale: [0, 2, 3, 5, 7, 9, 10], voice: "horn", bass: [0, 0, -2, 0],
    drums: ["B..SB.SSB.B.S.SS", "B..SB.SSB.B.SSSS"],
    lead: ["0 . 0 . 4 . . . 3 . 4 . 7 . . . 6 . . . 4 . 3 . 4 . . . . . - -", "7 . 7 . 8 . 7 . 6 . . . 4 . . . 3 . 4 . 3 . 1 . 0 . . . . . - -"],
  },
  NINJA: { // quick and quiet: plucked strings over wood clicks
    bpm: 104, root: 52, scale: [0, 1, 5, 7, 10], voice: "pluck", bass: [0, -1, 0, 1],
    drums: ["B..K..B.B.KK..K.", "B..K..B.B.KKTTTT"],
    lead: ["5 - 7 - 8 . - 7 5 - - - 3 . . - 5 - 7 - 10 . - 8 7 . . . - - - -", "10 8 7 - 5 - 3 - 5 . . . - - - - 3 - 5 - 6 - 5 3 0 . . . - - - -"],
  },
  ARABIA: { // a winding reed over hand drums
    bpm: 104, root: 50, scale: [0, 1, 4, 5, 7, 8, 10], voice: "reed", bass: [0, 0, 1, 0],
    drums: ["B.KKB.K.B.KKB.KK", "B.KKB.K.B.B.TTKK"],
    lead: ["4 . 5 4 3 . 2 . 3 . 4 . . . - - 7 . 8 7 6 . 5 . 4 . . . . . - -", "2 3 4 . 3 2 1 . 2 . . . 0 . - - 4 5 6 . 5 4 3 2 1 . 2 1 0 . . ."],
  },
  ZOMBIES: { // a heartbeat and a broken music box
    bpm: 76, root: 47, scale: [0, 1, 3, 6, 7, 8, 11], voice: "bell", bass: [0, -1, 0, -2],
    drums: ["B.B...T.B.B...T.", "B.B...T.B.B.TTTT"],
    lead: ["7 . . . 9 . . . 10 . . . 7 . . . 8 . . . . . . . - - - - - - - -", "11 . . . 10 . . . 9 . . . . . 6 . 7 . . . . . . . - - - - - - - -"],
  },
  VIKINGS: { // a slow chant and huge drums
    bpm: 86, root: 45, scale: [0, 3, 5, 7, 10], voice: "choir", bass: [0, -2, -1, 0],
    drums: ["B..B..B.B..BT.T.", "B..B..B.B.TTTTTT"],
    lead: ["5 . . . . . 6 . 7 . . . 6 . 5 . 8 . . . . . 7 . 5 . . . . . . .", "7 . . . 8 . . . 10 . . . . . 8 . 7 . 6 . 5 . . . 5 . . . - - - -"],
  },
  KNIGHTS: { // a castle lute
    bpm: 96, root: 53, scale: [0, 2, 4, 5, 7, 9, 10], voice: "lute", bass: [0, -3, -2, 0],
    drums: ["B...S.B.B.B.S...", "B...S.B.B.B.S.SS"],
    lead: ["0 . 2 . 4 . . 2 5 . 4 . 2 . . . 3 . 4 . 5 . 7 . 4 . . . . . - -", "7 . 6 . 5 . 4 . 5 . . 4 2 . . . 3 . 2 . 1 . 2 . 0 . . . . . - -"],
  },
  SAMURAI: { // a koto and the taiko
    bpm: 82, root: 50, scale: [0, 1, 5, 7, 8], voice: "koto", bass: [0, 0, -2, -1],
    drums: ["B.....BTB...TT..", "B..B..BTB.TTTTTT"],
    lead: ["5 . . 6 7 . . . 9 . 8 . 7 . . . 5 . . . 3 . 4 . 5 . . . - - - -", "10 . . 9 7 . 8 . 7 . . . - - - - 4 . 3 . 1 . 3 . 0 . . . . . - -"],
  },
  PIRATES: { // a rolling sea jig, six beats to the bar
    bpm: 112, root: 52, scale: [0, 2, 3, 5, 7, 9, 10], voice: "squeeze", bass: [0, -1, 3, 0],
    drums: ["B..T..B.BT.T", "B..T..B.TTTT"],
    lead: ["0 . 2 4 . 4 4 . 5 4 . 2 3 . 1 3 . 1 2 . 0 - - -", "4 . 4 7 . 7 6 . 5 4 . 2 5 . 4 3 . 1 0 . . - - -"],
  },
  PHALANX: { // the advance: reed pipes (the aulos) keep the ranks in step
    bpm: 108, root: 50, scale: [0, 1, 3, 5, 7, 8, 10], voice: "reed", bass: [0, 0, -2, -1],
    drums: ["B.SSB.S.B.SSB.S.", "B.SSB.S.B.B.SSSS"],
    lead: ["0 . 2 . 3 . 4 . 4 . 3 2 3 . . . 4 . 5 . 6 . 7 . 4 . . . . . - -", "7 . 6 5 4 . 5 . 3 . 4 3 2 . . . 1 . 2 . 3 . 2 1 0 . . . . . - -"],
  },
  LAST_STAND: { // slow and heavy: low voices and great drums
    bpm: 80, root: 43, scale: [0, 2, 3, 5, 7, 8, 10], voice: "choir", bass: [0, -2, -4, -1],
    drums: ["B.....B.B...T.T.", "B.....B.B.TTTTTT"],
    lead: ["7 . . . . . . . 9 . . . 8 . 7 . 11 . . . . . 10 . 9 . . . . . . .", "7 . . . 8 . . . 9 . . . 11 . 9 . 8 . . . 6 . . . 7 . . . . . . ."],
  },
  VICTORY: { // bright horns for the home-coming
    bpm: 100, root: 48, scale: [0, 2, 4, 5, 7, 9, 10], voice: "horn", bass: [0, 3, -2, 4],
    drums: ["B...S.B.B.B.S.S.", "B...S.B.B.SSSSSS"],
    lead: ["4 . 4 4 7 . . . 7 . 8 . 9 . . . 8 . 7 . 6 . 8 . 7 . . . . . - -", "9 . 9 9 11 . . . 9 . 8 . 7 . . . 4 . 6 . 7 . 8 . 7 . . . . . - -"],
  },
};

// Ages with more than one song play them in turn, each fading into the next.
export const PLAYLISTS = { SPARTA: ["SPARTA", "PHALANX", "LAST_STAND", "VICTORY"] };
