export interface CategoryGuideContent {
  title: string;
  intro: string;
  criteria: [string, string, string];
  question: string;
  answer: string;
  related: string[];
  source?: { label: string; url: string };
}
