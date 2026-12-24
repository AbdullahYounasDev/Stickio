// The war songs, written here as notes, so nobody else holds a copyright on them.
//
// lead:  the tune. Numbers are steps of the scale (0 is the root), "." holds the note,
//        "-" is a rest. Two bars to a line.
// drums: one bar each. B big drum, T tom, S snare, K wooden click, H shaker.

export const SONGS = {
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

// They are played in turn, each fading into the next.
export const PLAYLIST = ["PHALANX", "LAST_STAND", "VICTORY"];
