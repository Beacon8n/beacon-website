// The 10 worksheet questions. Edit here only; app.js renders whatever is in this list.
// type "choice" advances on one tap. type "text" waits for Enter / OK.
// No risk-tolerance questions on purpose: allocation is driven by goals, timeline and cash needs.
window.ADVISOR = { first: "Luke", full: "Luke Riesing", firm: "Terrill Financial Group" };

window.QUESTIONS = [
  {
    id: "stage", section: "About you", type: "choice",
    q: "What stage of life are you in?",
    why: "Your age sets the starting timeline for every dollar we plan.",
    options: ["Under 35", "35 to 49", "50 to 59", "60 to 69", "70 or older"]
  },
  {
    id: "household", section: "About you", type: "choice",
    q: "Who depends on you financially?",
    why: "The more people your money supports, the more cushion we build in.",
    options: ["Just me", "Me and a spouse or partner", "Spouse or partner and kids at home",
              "Kids and aging parents", "Someone else"]
  },
  {
    id: "income", section: "About you", type: "choice",
    q: "Which best describes your income today?",
    why: "Steady pay can refill short-term needs. Variable income means a bigger cash reserve.",
    options: ["Steady salary", "Salary plus bonus or commission", "Self-employed or it varies",
              "Retired, with a pension or Social Security", "Retired, living off savings"]
  },
  {
    id: "cash", section: "Your money", type: "choice",
    q: "If your income stopped, how many months could your cash cover?",
    why: "Your emergency reserve comes first. Only money beyond it gets invested for the long run.",
    options: ["Less than 1 month", "1 to 3 months", "3 to 6 months", "6 to 12 months", "More than a year"]
  },
  {
    id: "assets", section: "Your money", type: "choice",
    q: "Roughly how much do you have saved and invested, not counting your home?",
    why: "A range is plenty. We'll go over exact numbers together, never on this form.",
    options: ["Under $100K", "$100K to $250K", "$250K to $1M", "$1M to $3M", "More than $3M",
              "I'd rather discuss in person"]
  },
  {
    id: "where", section: "Your money", type: "choice",
    q: "Where does most of that money sit today?",
    why: "Each account type is taxed differently, which decides what belongs where.",
    options: ["Workplace plan (401k, 403b) or IRA", "Roth IRA", "Regular brokerage account",
              "Bank savings or CDs", "Annuities or life insurance", "Real estate or a business"]
  },
  {
    id: "debt", section: "Your money", type: "choice",
    q: "What's the biggest debt you're carrying?",
    why: "High-interest debt often gets paid down before new money gets invested.",
    options: ["No debt", "Just the mortgage", "Student loans", "Car loan", "Credit cards", "Business loan"]
  },
  {
    id: "draw", section: "Your timeline", type: "choice",
    q: "When do you expect to start living off these savings?",
    why: "This is the biggest factor in how your money gets split between now, soon and later.",
    options: ["I already am", "Within 3 years", "In 3 to 10 years", "In 10 to 20 years", "More than 20 years away"]
  },
  {
    id: "bigspend", section: "Your timeline", type: "choice",
    q: "Is a large expense coming in the next 5 years?",
    why: "Money you'll need soon should be kept safe, not riding the market.",
    options: ["Buying or remodeling a home", "College or education", "A wedding or helping family",
              "Health or long-term care", "Starting or buying a business", "Nothing big planned"]
  },
  {
    id: "dream", section: "What it's for", type: "text",
    q: "If money were no worry, how would you spend the next 10 years?",
    why: "This is the one that matters most. It turns numbers into goals worth planning for.",
    placeholder: "Travel, time with grandkids, a lake house, retiring early, giving back..."
  }
];
