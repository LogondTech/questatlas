export interface Story {
  id: string;
  puzzle?: { question: string; answer: number; solution: string };
  addedAt: string;
  genres: string[];
  category: string;
  year?: number;
  title: string;
  genre: string;
  minutes: number;
  summary: string;
  cast: string;
  mechanic: string;
  scenes: string[];
  source?: string;
  sideQuest?: {
    goal: string;
    investigation?: {
      clue: string;
      options: string[];
      answer: number;
    };
    action: string;
    challenge?: { answer: number; solution: string };
    discovery: string;
    consequences: string[];
  };
  tasks: string[];
  dialogue: string;
  choices: { action: string; ending: string }[];
  license: string;
}
