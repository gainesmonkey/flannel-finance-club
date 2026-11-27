// Daily Flannel Money Challenge (deterministic by calendar date + portal)
// and Clubhouse Banana Coin Locker cosmetic titles & flannel badges.

export const DAILY_CHALLENGES = {
  kids: [
    {
      host: "Montey",
      question: "A shiny game app says 'Free for 3 days, then $8 every month forever.' What should you do before tapping Start?",
      options: [
        { text: "Tap Start fast so you do not miss out.", ok: false, tip: "Wait! Sneaky trials turn into real bills after 3 days." },
        { text: "Ask a parent first and check if it auto-renews every month.", ok: true, tip: "Bingo! Montey salutes your Coin Patrol instincts." },
        { text: "Sign up three times for triple prizes.", ok: false, tip: "That means triple monthly charges draining your jar!" }
      ]
    },
    {
      host: "Mina",
      question: "You earn $10 walking your neighbor's dog. You want a $4 snack now and a $24 board game later. How should you split it?",
      options: [
        { text: "Spend all $10 on snacks today.", ok: false, tip: "Tasty for 5 minutes, but your board game jar stays empty." },
        { text: "Put $4 in Spend, $5 in Save, and $1 in Give.", ok: true, tip: "Classic 3-Jar balance! Fun today AND progress toward your goal." },
        { text: "Hide the $10 under a couch cushion and forget it.", ok: false, tip: "Give every dollar a clear jar so it works for you." }
      ]
    },
    {
      host: "Ollie",
      question: "Ollie plants 2 magic banana seeds this spring. Every year each tree grows a brand-new tree. Why does starting early matter?",
      options: [
        { text: "Because the new trees also grow their own trees over time.", ok: true, tip: "Yes! That is the secret of compound growth in action." },
        { text: "Because banana trees only like Tuesdays.", ok: false, tip: "Funny guess, but it is extra seasons of growth that multiply your grove." },
        { text: "Starting late actually makes more trees.", ok: false, tip: "More time always gives your grove more seasons to multiply." }
      ]
    },
    {
      host: "Chico",
      question: "Your hot cocoa stand earns $18 from neighbors, and your cocoa mix and cups cost $6. What is your real profit?",
      options: [
        { text: "$24", ok: false, tip: "Oops! You subtract supply costs, not add them." },
        { text: "$18", ok: false, tip: "$18 is revenue. Remember to pay for your cups and mix first!" },
        { text: "$12", ok: true, tip: "Nailed it! $18 earned minus $6 in supplies equals $12 real profit." }
      ]
    },
    {
      host: "Syd",
      question: "You spot a giant glittery slime bucket at the store for $15. You did not plan to buy it. What is Syd's Shiny-Thing Shield move?",
      options: [
        { text: "Wait 3 days. If you still truly want it, check your Spend Jar.", ok: true, tip: "Shield activated! Most impulse cravings fade after 72 hours." },
        { text: "Grab two buckets before they disappear.", ok: false, tip: "Watch out! Store hype loves making you rush." },
        { text: "Empty your Save Jar right at the register.", ok: false, tip: "Protect your Save Jar for goals you actually planned." }
      ]
    },
    {
      host: "Gabe",
      question: "You want a $36 Lego set. You earn $6 each week from extra weekend chores. How many weeks until you can buy it in cash?",
      options: [
        { text: "3 weeks", ok: false, tip: "3 weeks x $6 is $18, halfway there!" },
        { text: "6 weeks", ok: true, tip: "Spot on! 6 weeks x $6 equals $36 with zero debt." },
        { text: "10 weeks", ok: false, tip: "6 x 6 gets you there in 6 weeks flat." }
      ]
    },
    {
      host: "Montey",
      question: "Which of these is a ONE-TIME buy instead of a sneaky monthly subscription?",
      options: [
        { text: "A $14 soccer ball you pay for once at the sports shop.", ok: true, tip: "Correct! Pay once, play all year with zero recurring bills." },
        { text: "A $9.99/month Mystery Sticker Club.", ok: false, tip: "That one charges you every single month until canceled." },
        { text: "A $4.99/week VIP Pet Hat Pass.", ok: false, tip: "Weekly passes add up to over $250 a year!" }
      ]
    },
    {
      host: "Mina",
      question: "Your school is raising money for shelter puppies. Which of Mina's three jars is built for moments like this?",
      options: [
        { text: "The Give Jar", ok: true, tip: "Yes! Planning ahead makes generosity easy and joyful." },
        { text: "Borrowing from your little sibling", ok: false, tip: "Your Give Jar keeps you ready without owing anyone." },
        { text: "Ignoring your jars completely", ok: false, tip: "Jars are your superpower for calm decisions." }
      ]
    }
  ],
  teens: [
    {
      host: "Montey",
      question: "You forgot to cancel a $12.99/mo photo-editing app and a $7.99/mo gaming pass. How much vanishes over 5 years (60 months)?",
      options: [
        { text: "$252", ok: false, tip: "That is roughly one year, not five!" },
        { text: "$1,259", ok: true, tip: "Bullseye! ($12.99 + $7.99) x 60 = $1,258.80 rescued by two clicks." },
        { text: "$420", ok: false, tip: "Multiply $20.98 by 60 months. Tiny leaks drain big cash." }
      ]
    },
    {
      host: "Mina",
      question: "Using the 50/30/20 rule on a $400 net paycheck, how much goes to Needs, Wants, and Future (Savings/Investing)?",
      options: [
        { text: "$200 Needs / $120 Wants / $80 Future", ok: true, tip: "Clean math! 50% = $200, 30% = $120, 20% = $80." },
        { text: "$100 Needs / $250 Wants / $50 Future", ok: false, tip: "That puts over 62% into Wants and squeezes essentials." },
        { text: "$300 Needs / $80 Wants / $20 Future", ok: false, tip: "Only 5% to Future slows down your safety net." }
      ]
    },
    {
      host: "Ollie",
      question: "At an 8% average annual return, roughly how many years does it take for invested money to double (Rule of 72)?",
      options: [
        { text: "About 9 years", ok: true, tip: "Rule of 72 pro! 72 divided by 8 = 9 years per double." },
        { text: "About 25 years", ok: false, tip: "Try 72 divided by the growth rate (8)." },
        { text: "About 2 years", ok: false, tip: "If someone promises doubles every 2 years, run the other way." }
      ]
    },
    {
      host: "Chico",
      question: "You charge $25 per car wash. Supplies cost $4 per wash and your startup bucket kit cost $42. How many washes just to break even?",
      options: [
        { text: "2 washes", ok: true, tip: "Sharp! Each wash nets $21 profit ($25 - $4), so 2 washes cover the $42 kit." },
        { text: "6 washes", ok: false, tip: "Each wash contributes $21 toward covering the $42 kit." },
        { text: "10 washes", ok: false, tip: "You break even way faster: $42 / ($25 - $4) = 2 washes." }
      ]
    },
    {
      host: "Syd",
      question: "A retail store offers '15% off today if you open our 29% APR store card!' If you carry a balance for a year, who wins?",
      options: [
        { text: "The card issuer, because 29% interest wipes out the 15% discount.", ok: true, tip: "Exactly! Syd swings straight past retail card traps." },
        { text: "You always win because 15% off is free money.", ok: false, tip: "Not if 29% APR interest eats the discount and then some." },
        { text: "Nobody pays interest on store cards.", ok: false, tip: "Store cards often carry the highest APRs in the entire market." }
      ]
    },
    {
      host: "Gabe",
      question: "You work 15 hours at $16/hr ($240 gross). About 18% comes out for Federal, Social Security, and Medicare. What is your rough Net Take-Home?",
      options: [
        { text: "About $197", ok: true, tip: "CFO accuracy! $240 x 0.82 = $196.80 actual take-home." },
        { text: "$240 exact", ok: false, tip: "FICA (7.65%) alone comes off every W-2 paycheck." },
        { text: "About $110", ok: false, tip: "Teen entry-level withholding is nowhere near 54%." }
      ]
    },
    {
      host: "Syd",
      question: "You buy a $200 pair of headphones using a '4 Easy Payments' app and miss one payment with a $10 late fee plus overdraft. What happened?",
      options: [
        { text: "A '0% deal' just turned into an expensive high-fee trap.", ok: true, tip: "Truth! BNPL apps count on missed payment fees." },
        { text: "Your credit score jumped 100 points.", ok: false, tip: "Missed payments hurt you and add surprise fees." },
        { text: "The app cancels the remaining payments.", ok: false, tip: "If only! Late fees stack on top of what you owe." }
      ]
    },
    {
      host: "Ollie",
      question: "If you invest $100/month starting at age 16 vs. age 26 (at 8% annual return to age 60), roughly how much extra wealth does starting 10 years earlier create?",
      options: [
        { text: "Over $250,000 extra from just $12,000 more contributed.", ok: true, tip: "Mind-blowing, right? Those first 10 years do the heaviest compounding." },
        { text: "Exactly $12,000 extra.", ok: false, tip: "Compounding multiplies those early contributions many times over!" },
        { text: "About $2,500 extra.", ok: false, tip: "Way higher! Ten extra years of compounding at 8% is massive." }
      ]
    }
  ],
  adults: [
    {
      host: "Montey",
      question: "Trimming $175/month in forgotten streaming add-ons, delivery markups, and unused apps and investing it at 8% grows to how much in 20 years?",
      options: [
        { text: "About $42,000", ok: false, tip: "$42,000 is just the raw cash. Add 20 years of 8% compounding!" },
        { text: "About $103,000", ok: true, tip: "Wild, right? $175/mo at 8% for 20 years hits ~$103,078." },
        { text: "About $18,500", ok: false, tip: "That is less than half of your raw contributions alone." }
      ]
    },
    {
      host: "Ollie",
      question: "Your employer matches 100% of your 401(k) up to 4% of salary. What is the immediate return on that matched 4%?",
      options: [
        { text: "100% guaranteed instant return before market growth.", ok: true, tip: "Always grab the full employer match first. Nothing beats 100%." },
        { text: "About 4% per year.", ok: false, tip: "Dollar-for-dollar match doubles your contribution on day one!" },
        { text: "Zero until age 70.", ok: false, tip: "The match lands in your account right alongside your paycheck." }
      ]
    },
    {
      host: "Syd",
      question: "You have a $4,000 credit card at 24% APR and a $3,500 auto loan at 6% APR. Which method saves the most total interest dollars?",
      options: [
        { text: "Debt Avalanche: attack the 24% APR card first while paying minimums on the rest.", ok: true, tip: "Math winner! Crushing 24% APR saves the most interest." },
        { text: "Pay extra only on the 6% auto loan.", ok: false, tip: "Meanwhile the 24% card charges 4x the interest rate!" },
        { text: "Pay minimums on both for 10 years.", ok: false, tip: "Minimums on 24% APR turn a small balance into a decade-long leak." }
      ]
    },
    {
      host: "Gabe",
      question: "When a 9-year-old asks at dinner, 'Are we rich?', what response builds the healthiest money mindset?",
      options: [
        { text: "Snap 'Do not ask about money, it is rude!'", ok: false, tip: "Secrecy teaches kids that money is scary or taboo." },
        { text: "Say 'We work hard, live on a plan, save for our future, and have enough for what matters.'", ok: true, tip: "Warm, grounded, and opens the door to real money confidence." },
        { text: "Hand them your full tax return and walk away.", ok: false, tip: "Honesty works best when it matches their age." }
      ]
    },
    {
      host: "Ollie",
      question: "Should parents typically prioritize their own retirement match or a child's 529 college fund first?",
      options: [
        { text: "Your own retirement foundation first (put on your oxygen mask first).", ok: true, tip: "Kids can get scholarships, grants, or community college; nobody offers retirement scholarships." },
        { text: "Skip retirement completely until college is 100% funded.", ok: false, tip: "Underfunded retirement often becomes a bigger burden on kids later." },
        { text: "Keep all college savings in a 0.01% checking account.", ok: false, tip: "Tax-advantaged growth over 10 to 18 years makes a huge difference." }
      ]
    },
    {
      host: "Mina",
      question: "What makes a 'Parent Match' deal for a teen's first car or Roth IRA so effective?",
      options: [
        { text: "It rewards effort and saving habits instead of handing over entitlement.", ok: true, tip: "Skin in the game teaches pride, negotiation, and patience." },
        { text: "It guarantees your teen never asks for gas money.", ok: false, tip: "No financial strategy on Earth stops gas-money requests!" },
        { text: "It removes the need for a teen budget.", ok: false, tip: "Matching works best alongside a simple tracking plan." }
      ]
    }
  ]
};

export const LOCKER_ITEMS = [
  {
    id: "title-plaid-rookie",
    name: "Treehouse Rookie",
    badge: "Cedar Badge",
    cost: 0,
    desc: "Official starter title for every family stepping into the cedar treehouse."
  },
  {
    id: "title-buffalo-boss",
    name: "Buffalo Plaid Boss",
    badge: "Red Plaid Pin",
    cost: 100,
    desc: "Earned by families who spot sneaky subscriptions from a mile away."
  },
  {
    id: "title-jar-captain",
    name: "3-Jar Captain",
    badge: "Gold Jar Crest",
    cost: 175,
    desc: "Mina's personal stamp of approval for Spend, Save, and Give mastery."
  },
  {
    id: "title-compound-legend",
    name: "Compound Legend",
    badge: "Banana Seed Crown",
    cost: 275,
    desc: "Ollie's highest honor for patient wealth builders who let time do the lifting."
  },
  {
    id: "title-hustle-tycoon",
    name: "Side-Hustle Tycoon",
    badge: "Green Flannel Patch",
    cost: 350,
    desc: "Chico's founder badge for kids and teens who know profit beats hype."
  },
  {
    id: "title-apr-ninja",
    name: "APR Trap Dodger",
    badge: "Charcoal Shield",
    cost: 425,
    desc: "Syd's agility patch for swinging straight past 24% APR and impulse bait."
  },
  {
    id: "title-treehouse-cfo",
    name: "Treehouse CFO",
    badge: "Silverback Medallion",
    cost: 550,
    desc: "Gabe's executive flannel title for households running real money talks."
  },
  {
    id: "title-pnw-legend",
    name: "PNW Flannel Legend",
    badge: "Golden Cedar Crown",
    cost: 750,
    desc: "The ultimate multi-portal collector title across Kids, Teens, and After Hours."
  }
];

export function getTodayDateKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getYesterdayDateKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getDailyChallenge(portal) {
  const pool = DAILY_CHALLENGES[portal] || DAILY_CHALLENGES.teens;
  const dateKey = getTodayDateKey();
  let hash = 0;
  const seed = `${dateKey}-${portal}`;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const index = hash % pool.length;
  return {
    dateKey,
    challenge: pool[index]
  };
}
