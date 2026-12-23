export interface Story {
  id: string;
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
  tasks: string[];
  dialogue: string;
  choices: { action: string; ending: string }[];
  license: string;
}
