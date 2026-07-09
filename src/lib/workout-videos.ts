/**
 * @fileOverview Internal mapping of exercise names to demonstration videos.
 */

const VIDEO_MAP: Record<string, string> = {
  'bench press': 'https://www.youtube.com/watch?v=vcBig73ojpE',
  'incline dumbbell press': 'https://www.youtube.com/watch?v=8iPEnn-ltC8',
  'squat': 'https://www.youtube.com/watch?v=MVMnk0HiTMg',
  'deadlift': 'https://www.youtube.com/watch?v=ytGaGIn3SjE',
  'shoulder press': 'https://www.youtube.com/watch?v=Wqq43dKW1TU',
  'lat pulldown': 'https://www.youtube.com/watch?v=lueEJGjTuPQ',
  'bicep curl': 'https://www.youtube.com/watch?v=ykJmrZ5v0Oo',
  'tricep pushdown': 'https://www.youtube.com/watch?v=2-LAMcpzHLU',
  'leg press': 'https://www.youtube.com/watch?v=IZxyjW7MPJQ',
  'plank': 'https://www.youtube.com/watch?v=pSHjTRCQxIw',
  'push up': 'https://www.youtube.com/watch?v=IODxDxX7oi4',
  'pull up': 'https://www.youtube.com/watch?v=eGo4IYlbE5g',
  'row': 'https://www.youtube.com/watch?v=GZbfZ033f74',
  'lunge': 'https://www.youtube.com/watch?v=QOVaHwm-Q6U',
  'overhead press': 'https://www.youtube.com/watch?v=Wqq43dKW1TU',
  'dips': 'https://www.youtube.com/watch?v=2z8JmcrW-As'
};

/**
 * Returns a demo video URL for a given exercise name.
 * Performs a case-insensitive, normalized, smart partial match.
 * 
 * @param name The name of the exercise.
 * @returns The YouTube URL if a match is found, otherwise undefined.
 */
export function getDemoVideo(name: string): string | undefined {
  if (!name) return undefined;
  
  // 1. Normalize name: lowercase, trim, remove symbols
  const normalized = name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/gi, ''); // Remove punctuation
  
  // 2. Exact Match Check
  if (VIDEO_MAP[normalized]) {
    console.log("Exact match found for:", name, VIDEO_MAP[normalized]);
    return VIDEO_MAP[normalized];
  }
  
  // 3. Smart Partial Match: Check if the input contains a keyword OR if a keyword contains the input
  const match = Object.entries(VIDEO_MAP).find(([key]) => {
    return normalized.includes(key) || key.includes(normalized);
  });
  
  if (match) {
    console.log("Smart partial match found for:", name, "-> Matched with:", match[0], match[1]);
    return match[1];
  }
  
  console.log("No demo match found for:", name);
  return undefined;
}
