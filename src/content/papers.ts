// The papers featured on /publications, with their exact Google Scholar records. The page and its structured data
// both read this list. It is a selection, not the complete bibliography.
export interface Paper {
  year: string;
  type: "Journal article" | "Conference paper" | "Preprint";
  title: string;
  venue: string;
  summary: string;
  relevance: string;
  url: string;
}

export const PAPERS: Paper[] = [
  {
    year: "2020",
    type: "Journal article",
    title: "Lio-a personal robot assistant for human-robot interaction and care applications",
    venue: "IEEE Robotics and Automation Letters",
    summary: "Describes Lio, a personal robot assistant that combines a mobile base, a robot arm and sensing for interaction with people in care settings.",
    relevance: "Useful when judging assistive and service robots: safety around people, autonomy and acceptance matter as much as the demo.",
    url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=KeZ1-AwAAAAJ&citation_for_view=KeZ1-AwAAAAJ:WF5omc3nYNoC",
  },
  {
    year: "2017",
    type: "Preprint",
    title: "3D vision guided robotic charging station for electric and plug-in hybrid vehicles",
    venue: "arXiv:1703.05381",
    summary: "A robotic charging station that uses 3D vision to locate a vehicle's charging port and plug in the connector automatically.",
    relevance: "A compact example of perception-guided manipulation under real-world variation, a recurring question when assessing automation claims.",
    url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=KeZ1-AwAAAAJ&citation_for_view=KeZ1-AwAAAAJ:IjCSPb-OGe4C",
  },
  {
    year: "2016",
    type: "Conference paper",
    title: "Automatic calibration of a robot manipulator and multi 3d camera system",
    venue: "IEEE/SICE International Symposium on System Integration",
    summary: "A method to calibrate a robot arm and several 3D cameras automatically, so they share one coordinate frame without manual measurement.",
    relevance: "Calibration is a hidden cost in multi-sensor robot cells; automating it affects deployment time and maintenance.",
    url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=KeZ1-AwAAAAJ&citation_for_view=KeZ1-AwAAAAJ:qjMakFHDy7sC",
  },
];
