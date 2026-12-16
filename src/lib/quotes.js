// Christmas jokes & quotes. Each call returns a new one: sometimes a live joke
// from icanhazdadjoke.com, otherwise one from the list below (also the fallback
// when the internet is slow or unavailable).
const LOCAL = [
  'Santa’s favourite type of music? Wrap.',
  'Why does Santa go down the chimney? Because it soots him.',
  'What do you call Santa’s helpers? Subordinate clauses.',
  'What do reindeer hang on their Christmas trees? Horn-aments.',
  'Why is it getting harder to buy Advent calendars? Their days are numbered.',
  'What do you call an elf who sings? A wrapper.',
  'What does Santa do with fat elves? Sends them to an elf farm.',
  'What’s every parent’s favourite Christmas carol? Silent Night.',
  'How does a snowman get to work? By icicle.',
  'What do you call a broke Santa? Saint Nickel-less.',
  'Why did the Christmas tree go to the barber? It needed a trim.',
  'What do you get if you eat Christmas decorations? Tinsel-itis.',
  'Why don’t you ever see Santa in hospital? He has private elf care.',
  'What did the stamp say to the Christmas card? Stick with me and we’ll go places.',
  'How do sheep say Merry Christmas? Fleece Navidad!',
  'What’s Rudolph’s favourite day of the year? Red-letter day.',
  'Why was the snowman looking through the carrots? He was picking his nose.',
  'What’s Santa’s favourite snack? Crisp Pringles.',
  '“Christmas is the season for kindling the fire of hospitality.” — Washington Irving',
  '“The best way to spread Christmas cheer is singing loud for all to hear.” — Buddy the Elf',
  'Gift idea: a broken drum. You can’t beat it.',
  'I bought my friend an elephant for Christmas. He asked where to put it. I said, “Wherever, it’s a gift — just don’t trunk it.”',
  'Remember: it’s not about the price of the gift. It’s about the price of the gift.',
  'Secret Santa rule #1: if it’s socks, make them funny socks.',
  'Wrapping tip: if it looks like it was wrapped by a reindeer, say it was.',
  'Your Secret Santa is watching. Not in a creepy way. Mostly.',
]

const TERMS = ['christmas', 'santa', 'snow', 'present', 'winter']
let last = ''

const pick = (list) => list[Math.floor(Math.random() * list.length)]

function local() {
  const options = LOCAL.filter((q) => q !== last)
  return (last = pick(options))
}

export async function nextQuote() {
  if (Math.random() < 0.5) return local()
  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 2500)
    const res = await fetch(`https://icanhazdadjoke.com/search?term=${pick(TERMS)}&limit=30`, {
      headers: { Accept: 'application/json' },
      signal: ctrl.signal,
    })
    clearTimeout(timer)
    const jokes = (await res.json()).results.map((r) => r.joke).filter((j) => j !== last)
    if (!jokes.length) return local()
    return (last = pick(jokes))
  } catch {
    return local()
  }
}
