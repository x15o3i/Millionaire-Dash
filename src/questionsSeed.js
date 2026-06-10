const questionsSeed = [
  // Easy Questions (1 to 5)
  {
    id: 1,
    text: "Which planet is known as the Red Planet?",
    options: ["Earth", "Mars", "Jupiter", "Venus"],
    correctOption: "Mars",
    difficulty: "Easy",
    category: "Science",
    points: 100
  },
  {
    id: 2,
    text: "Who painted the Mona Lisa?",
    options: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Claude Monet"],
    correctOption: "Leonardo da Vinci",
    difficulty: "Easy",
    category: "Art",
    points: 200
  },
  {
    id: 3,
    text: "What is the capital city of France?",
    options: ["London", "Rome", "Berlin", "Paris"],
    correctOption: "Paris",
    difficulty: "Easy",
    category: "Geography",
    points: 300
  },
  {
    id: 4,
    text: "How many legs does a spider have?",
    options: ["Six", "Eight", "Ten", "Twelve"],
    correctOption: "Eight",
    difficulty: "Easy",
    category: "Science",
    points: 500
  },
  {
    id: 5,
    text: "What is the primary language spoken in Brazil?",
    options: ["Spanish", "English", "Portuguese", "French"],
    correctOption: "Portuguese",
    difficulty: "Easy",
    category: "Geography",
    points: 1000
  },

  // Medium Questions (6 to 10)
  {
    id: 6,
    text: "Which element has the chemical symbol 'O'?",
    options: ["Gold", "Oxygen", "Osmium", "Silver"],
    correctOption: "Oxygen",
    difficulty: "Medium",
    category: "Science",
    points: 2000
  },
  {
    id: 7,
    text: "Who wrote the play 'Romeo and Juliet'?",
    options: ["William Shakespeare", "Charles Dickens", "Mark Twain", "Jane Austen"],
    correctOption: "William Shakespeare",
    difficulty: "Medium",
    category: "Literature",
    points: 4000
  },
  {
    id: 8,
    text: "Which country gifted the Statue of Liberty to the United States?",
    options: ["United Kingdom", "France", "Germany", "Canada"],
    correctOption: "France",
    difficulty: "Medium",
    category: "History",
    points: 8000
  },
  {
    id: 9,
    text: "What is the largest ocean on Earth?",
    options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
    correctOption: "Pacific Ocean",
    difficulty: "Medium",
    category: "Geography",
    points: 16000
  },
  {
    id: 10,
    text: "In what year did the Titanic sink?",
    options: ["1912", "1905", "1920", "1898"],
    correctOption: "1912",
    difficulty: "Medium",
    category: "History",
    points: 32000
  },

  // Hard Questions (11 to 15)
  {
    id: 11,
    text: "What is the chemical formula for table salt?",
    options: ["H2O", "CO2", "NaCl", "HCl"],
    correctOption: "NaCl",
    difficulty: "Hard",
    category: "Science",
    points: 64000
  },
  {
    id: 12,
    text: "Who is credited with inventing the World Wide Web?",
    options: ["Bill Gates", "Tim Berners-Lee", "Steve Jobs", "Alan Turing"],
    correctOption: "Tim Berners-Lee",
    difficulty: "Hard",
    category: "Technology",
    points: 125000
  },
  {
    id: 13,
    text: "What is the capital of Australia?",
    options: ["Sydney", "Melbourne", "Brisbane", "Canberra"],
    correctOption: "Canberra",
    difficulty: "Hard",
    category: "Geography",
    points: 250000
  },
  {
    id: 14,
    text: "Which physicist developed the general theory of relativity?",
    options: ["Isaac Newton", "Albert Einstein", "Marie Curie", "Stephen Hawking"],
    correctOption: "Albert Einstein",
    difficulty: "Hard",
    category: "Science",
    points: 500000
  },
  {
    id: 15,
    text: "Which is the smallest country in the world by land area?",
    options: ["Monaco", "San Marino", "Vatican City", "Liechtenstein"],
    correctOption: "Vatican City",
    difficulty: "Hard",
    category: "Geography",
    points: 1000000
  }
];

export default questionsSeed;
