export const demoQuizzes = [
  {
    id: "qz-101",
    title: "Database Management Systems — Unit 1",
    subject: "Database Management Systems",
    faculty: "Prof. Ananya Rao",
    date: "Today, 10:30 AM",
    duration: 20,
    questions: 10,
    marks: 20,
    status: "Available",
    description: "Relational models, keys, schemas and fundamentals.",
    items: [
      { id: "1", type: "mcq", text: "Which key uniquely identifies a record in a table?", options: ["Foreign key", "Primary key", "Candidate attribute", "Composite attribute"], answer: 1 },
      { id: "2", type: "tf", text: "A foreign key can reference a primary key in another table.", options: ["True", "False"], answer: 0 },
      { id: "3", type: "mcq", text: "Which of these is a database management system?", options: ["React", "MongoDB", "CSS", "Figma"], answer: 1 },
      { id: "4", type: "descriptive", text: "Explain the difference between a primary key and a candidate key.", options: [], answer: null }
    ]
  },
  {
    id: "qz-102",
    title: "Operating Systems — Process Management",
    subject: "Operating Systems",
    faculty: "Dr. K. Mehta",
    date: "Tomorrow, 11:00 AM",
    duration: 30,
    questions: 15,
    marks: 30,
    status: "Upcoming",
    description: "Processes, threads, scheduling and context switching.",
    items: []
  },
  {
    id: "qz-103",
    title: "Computer Networks — Quick Assessment",
    subject: "Computer Networks",
    faculty: "Prof. S. Iyer",
    date: "Completed",
    duration: 15,
    questions: 8,
    marks: 16,
    status: "Completed",
    description: "OSI model, TCP/IP and network fundamentals.",
    items: []
  }
];
