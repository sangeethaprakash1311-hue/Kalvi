/* ==========================================================================
   KALVI - Knowledge Book Data
   ==========================================================================
   HOW TO ADD A NEW NOTE:
   1. Scroll to the end of the KNOWLEDGE_ENTRIES list below (just before the closing `];`).
   2. Copy one existing note block `{ ... },` and paste it as a new item.
   3. Change `id` to a new unique name (for example: "my-note-01").
   4. Set `isSample: false` for your own real learning notes.
   5. Fill in `title`, `category` (must match one of KNOWLEDGE_CATEGORIES),
      `description`, `details` (an array of paragraphs), `date` (optional, e.g. "2026-12-05"),
      and `tags`.
   6. Save the file and refresh your browser!
   ========================================================================== */

const KNOWLEDGE_CATEGORIES = [
  "Programming Notes",
  "HTML / CSS",
  "JavaScript",
  "Python",
  "Data Analytics",
  "Economics",
  "Research and Statistics",
  "Technology Discoveries",
  "Experiments and Projects"
];

const KNOWLEDGE_ENTRIES = [
  /* 1. Programming Notes */
  {
    id: "prog-01",
    title: "What Is an Algorithm? Thinking Step by Step",
    category: "Programming Notes",
    description: "A simple introduction to algorithms as clear, step-by-step instructions for solving a problem.",
    details: [
      "An algorithm is simply a finite list of clear steps used to complete a task or solve a problem—very much like following a recipe when cooking.",
      "Before writing any code, breaking a task into small inputs, clear steps, and an expected output makes programming much less intimidating.",
      "Practice idea: Write down the steps to calculate the average of five numbers on paper before translating those steps into code."
    ],
    date: "",
    tags: ["algorithms", "logic", "problem-solving", "beginner"],
    isSample: true
  },
  {
    id: "prog-02",
    title: "Variables and Data Types Explained Simply",
    category: "Programming Notes",
    description: "Understanding how programs store text, numbers, and true/false values in named containers.",
    details: [
      "A variable is like a labelled box where a program stores a piece of information so it can reuse or update it later.",
      "Common basic data types include strings (text like \"Karaikal\"), numbers (like 68 or 2023), and booleans (true or false).",
      "Choosing clear, descriptive variable names helps both you and others understand your code weeks later."
    ],
    date: "",
    tags: ["variables", "data-types", "fundamentals"],
    isSample: true
  },

  /* 2. HTML / CSS */
  {
    id: "html-css-01",
    title: "Semantic HTML: Why Meaning Matters",
    category: "HTML / CSS",
    description: "Using meaningful tags like header, nav, main, section, and footer instead of plain div elements.",
    details: [
      "Semantic HTML tags describe the role of content on a page—for example, <nav> for navigation menus, <main> for primary content, and <footer> for page endings.",
      "Screen readers, search engines, and browsers rely on semantic tags to understand the structure of a webpage accurately.",
      "Using semantic HTML also makes your files much easier to read and maintain as your project grows."
    ],
    date: "",
    tags: ["html", "semantic-html", "accessibility", "web-basics"],
    isSample: true
  },
  {
    id: "html-css-02",
    title: "CSS Flexbox vs Grid: When to Use Each",
    category: "HTML / CSS",
    description: "A beginner comparison between one-dimensional Flexbox layouts and two-dimensional CSS Grid layouts.",
    details: [
      "Flexbox is ideal for arranging items in a single row or a single column—such as navigation links, button groups, or centering a hero block.",
      "CSS Grid shines when you need both rows and columns at the same time—such as a responsive gallery of cards.",
      "Both tools work together naturally inside the same page and automatically adapt to mobile screens."
    ],
    date: "",
    tags: ["css", "flexbox", "grid", "responsive-design"],
    isSample: true
  },

  /* 3. JavaScript */
  {
    id: "js-01",
    title: "Understanding the DOM (Document Object Model)",
    category: "JavaScript",
    description: "How JavaScript reads and updates elements on a live webpage using document selectors.",
    details: [
      "When a browser loads an HTML file, it builds a live tree of all elements called the DOM (Document Object Model).",
      "JavaScript can find elements using document.getElementById() or document.querySelector() and update their text, classes, or visibility.",
      "In KALVI, the Knowledge Book cards, search box, and detail popup are all powered by updating the DOM dynamically."
    ],
    date: "",
    tags: ["javascript", "dom", "interactivity", "browser"],
    isSample: true
  },
  {
    id: "js-02",
    title: "Array Methods: filter() and map() for Beginners",
    category: "JavaScript",
    description: "Two essential JavaScript array methods used to search lists and turn data into HTML cards.",
    details: [
      "The .filter() method creates a new list containing only the items that pass a condition—perfect for filtering notes by category or search keyword.",
      "The .map() method transforms each item in a list into something new, such as turning each note object into a clean HTML card.",
      "Neither method modifies the original array, which keeps your data safe and predictable."
    ],
    date: "",
    tags: ["javascript", "arrays", "filter", "map"],
    isSample: true
  },

  /* 4. Python */
  {
    id: "py-01",
    title: "Why Python Is Popular for Beginners and Data Work",
    category: "Python",
    description: "An overview of Python's clean syntax and why it is widely used in data analysis and automation.",
    details: [
      "Python is designed to read almost like plain English, making it one of the friendliest languages for beginners.",
      "In data work, Python helps automate repetitive spreadsheet tasks, clean messy tables, and summarize large datasets.",
      "Learning Python basics—lists, dictionaries, loops, and functions—builds a strong foundation for future data analytics."
    ],
    date: "",
    tags: ["python", "syntax", "automation", "beginner"],
    isSample: true
  },
  {
    id: "py-02",
    title: "Python Dictionaries: Storing Structured Records",
    category: "Python",
    description: "Using key-value pairs in Python to represent structured information like survey records.",
    details: [
      "A dictionary in Python stores data in key: value pairs, such as {\"district\": \"Karaikal\", \"year\": 2023}.",
      "Unlike lists that use numbered positions (0, 1, 2), dictionaries let you look up values using clear, meaningful field names.",
      "This makes dictionaries very useful when working with JSON files, survey responses, and tabular records."
    ],
    date: "",
    tags: ["python", "dictionaries", "data-structures"],
    isSample: true
  },

  /* 5. Data Analytics */
  {
    id: "da-01",
    title: "Data Cleaning Basics: Why Clean Data Comes First",
    category: "Data Analytics",
    description: "Checking for missing values, duplicate rows, and inconsistent formats before analyzing data.",
    details: [
      "Even the best chart or formula can mislead if the underlying data has typos, blank cells, or duplicate entries.",
      "Common first checks in Excel or any analytics tool include trimming extra spaces, standardizing date formats, and verifying totals.",
      "Good data handling habits learned during data entry directly improve the quality of data analysis."
    ],
    date: "",
    tags: ["data-cleaning", "excel", "data-quality", "analytics"],
    isSample: true
  },
  {
    id: "da-02",
    title: "Pivot Tables in Excel for Quick Summaries",
    category: "Data Analytics",
    description: "Summarizing rows of records by category, region, or time period without complex formulas.",
    details: [
      "A Pivot Table lets you drag and drop columns to group, count, sum, or average large tables in seconds.",
      "For example, you can quickly compare totals across districts or categories without writing nested formulas.",
      "Always keep a clean header row with no merged cells before creating a Pivot Table."
    ],
    date: "",
    tags: ["excel", "pivot-tables", "reporting", "summary"],
    isSample: true
  },

  /* 6. Economics */
  {
    id: "econ-01",
    title: "Microeconomics vs Macroeconomics at a Glance",
    category: "Economics",
    description: "Comparing individual market choices with economy-wide indicators like inflation and GDP.",
    details: [
      "Microeconomics studies how households, consumers, and individual businesses make decisions about prices, demand, and supply.",
      "Macroeconomics looks at the broader economy—national income (GDP), employment, inflation, and government fiscal or monetary policy.",
      "Understanding both perspectives helps connect everyday local observations with larger economic trends."
    ],
    date: "",
    tags: ["economics", "microeconomics", "macroeconomics"],
    isSample: true
  },
  {
    id: "econ-02",
    title: "Understanding Inflation and Purchasing Power",
    category: "Economics",
    description: "How a sustained rise in general prices affects what a fixed amount of money can buy.",
    details: [
      "Inflation measures the rate at which the overall price level of goods and services rises over time.",
      "When prices rise faster than incomes, purchasing power falls—meaning the same amount of money buys fewer goods.",
      "Price indices such as the Consumer Price Index (CPI) help economists and policymakers track changes in living costs."
    ],
    date: "",
    tags: ["economics", "inflation", "cpi", "purchasing-power"],
    isSample: true
  },

  /* 7. Research and Statistics */
  {
    id: "rs-01",
    title: "Mean, Median, and Mode: Choosing the Right Average",
    category: "Research and Statistics",
    description: "Why extreme values affect the mean and when the median gives a clearer picture.",
    details: [
      "The mean adds all values and divides by the count, which is useful when data is balanced without extreme outliers.",
      "The median is the middle value when numbers are sorted—it stays steady even when a few values are unusually high or low, such as in income surveys.",
      "The mode identifies the most frequent value or category, which is especially helpful for non-numeric survey responses."
    ],
    date: "",
    tags: ["statistics", "mean", "median", "mode", "surveys"],
    isSample: true
  },
  {
    id: "rs-02",
    title: "Primary vs Secondary Data in Research",
    category: "Research and Statistics",
    description: "Distinguishing original field survey data from existing published government or institutional records.",
    details: [
      "Primary data is collected firsthand for a specific study—through questionnaires, interviews, or field surveys.",
      "Secondary data uses information already compiled by others, such as official census reports, government departments, or research journals.",
      "Strong research clearly documents the source, collection period, and limitations of whichever data type is used."
    ],
    date: "",
    tags: ["research", "primary-data", "secondary-data", "methodology"],
    isSample: true
  },

  /* 8. Technology Discoveries */
  {
    id: "tech-01",
    title: "How Static Websites Work on the Modern Web",
    category: "Technology Discoveries",
    description: "Why plain HTML, CSS, and JavaScript files load fast and can be hosted reliably without a backend.",
    details: [
      "A static website consists of ready-to-serve HTML, CSS, and JavaScript files sent directly from a server to your browser.",
      "Because there is no database query on every page load, static sites are fast, secure, and simple for beginners to maintain.",
      "KALVI uses a static architecture so every note and section can be edited directly in clean text files."
    ],
    date: "",
    tags: ["web", "static-sites", "hosting", "performance"],
    isSample: true
  },
  {
    id: "tech-02",
    title: "What Is Version Control (Git) in Plain Words?",
    category: "Technology Discoveries",
    description: "Understanding Git as a safe time machine that tracks every saved change in a project.",
    details: [
      "Version control records snapshots ('commits') of your project folder over time, along with a short note explaining what changed.",
      "If a new edit breaks something, Git helps you inspect what changed and return to a working version safely.",
      "Platforms like GitHub store a backup copy of your project history online."
    ],
    date: "",
    tags: ["git", "version-control", "github", "workflow"],
    isSample: true
  },

  /* 9. Experiments and Projects */
  {
    id: "exp-01",
    title: "Experiment: Building a Digital Knowledge Book UI",
    category: "Experiments and Projects",
    description: "Designing a searchable, filterable note card grid using separate data and presentation files.",
    details: [
      "Separating data (knowledge-data.js) from layout (index.html) and behavior (portfolio.js) keeps a project easy to grow.",
      "Instead of copying and pasting HTML cards by hand for every new note, JavaScript reads the list of notes and builds the cards automatically.",
      "This pattern is a great stepping stone toward larger interactive web tools."
    ],
    date: "",
    tags: ["experiment", "kalvi", "ui", "javascript"],
    isSample: true
  },
  {
    id: "exp-02",
    title: "Idea Log: Simple Survey Summary Checklist",
    category: "Experiments and Projects",
    description: "A structured checklist template for reviewing small survey datasets before creating charts.",
    details: [
      "Before summarizing any survey dataset, check four essentials: total respondent count, missing answers, consistent category labels, and clear units.",
      "Writing a short checklist before opening Excel or Python saves time and prevents avoidable reporting mistakes.",
      "Future experiments will turn small checklists like this into practical data-analytics mini-projects."
    ],
    date: "",
    tags: ["experiment", "checklist", "survey", "data-handling"],
    isSample: true
  }
];
