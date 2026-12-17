import { PLAYERS_DATABASE, getPlayerByName } from './footballData.ts';

export interface PlayerGoalRecord {
  name: string;
  goals: number;
  note: string;
}

export interface MoreGoalsQuestion {
  leftName: string;
  leftGoals: number;
  leftNote: string;
  rightName: string;
  rightGoals: number;
  rightNote: string;
}

// Official senior career goals (club + senior international) for stars & Icons in PLAYERS_DATABASE
export const CAREER_GOALS_RAW: PlayerGoalRecord[] = [
  { name: 'Cristiano Ronaldo', goals: 938, note: 'All-time official scoring leader' },
  { name: 'Lionel Messi', goals: 865, note: 'Record Barcelona, Argentina & career milestones' },
  { name: 'Pele', goals: 762, note: 'Santos, New York Cosmos & 77 for Brazil' },
  { name: 'Romario', goals: 755, note: 'PSV, Barcelona, Brazil & Vasco da Gama icon' },
  { name: 'Ferenc Puskas', goals: 706, note: 'Honved, Real Madrid & Mighty Magyars' },
  { name: 'Gerd Muller', goals: 680, note: 'Bayern Munich & West Germany Der Bomber' },
  { name: 'Robert Lewandowski', goals: 695, note: 'Dortmund, Bayern, Barcelona & Poland' },
  { name: 'Luis Suarez', goals: 587, note: 'Ajax, Liverpool, Barcelona, Inter Miami & Uruguay' },
  { name: 'Zlatan Ibrahimovic', goals: 561, note: 'Inter, Milan, PSG, Ajax & Sweden' },
  { name: 'Eusebio', goals: 552, note: 'Benfica Black Panther & Portugal' },
  { name: 'Alfredo Di Stefano', goals: 509, note: 'Millonarios, Real Madrid & Spain/Argentina' },
  { name: 'Karim Benzema', goals: 492, note: 'Lyon, Real Madrid, Al-Ittihad & France' },
  { name: 'Neymar Jr', goals: 443, note: 'Santos, Barcelona, PSG & Brazil all-time top scorer' },
  { name: 'Harry Kane', goals: 452, note: 'Tottenham, Bayern Munich & England all-time leader' },
  { name: 'Edinson Cavani', goals: 458, note: 'Napoli, PSG, Boca Juniors & Uruguay' },
  { name: 'Sergio Aguero', goals: 427, note: 'Atletico, Man City all-time leader & Argentina' },
  { name: 'Thierry Henry', goals: 411, note: 'Monaco, Arsenal, Barcelona & France' },
  { name: 'Ronaldo Nazario', goals: 414, note: 'PSV, Barcelona, Inter, Real Madrid & Brazil' },
  { name: 'Raul Gonzalez', goals: 432, note: 'Real Madrid, Schalke & Spain' },
  { name: 'Alan Shearer', goals: 409, note: 'Premier League all-time top scorer' },
  { name: 'Kylian Mbappe', goals: 378, note: 'Monaco, PSG, Real Madrid & France' },
  { name: 'Mohamed Salah', goals: 382, note: 'Roma, Liverpool & Egypt' },
  { name: 'Romelu Lukaku', goals: 401, note: 'Anderlecht, Everton, Inter, Napoli & Belgium' },
  { name: 'Edin Dzeko', goals: 434, note: 'Wolfsburg, Man City, Roma, Inter & Fenerbahce' },
  { name: 'David Villa', goals: 426, note: 'Valencia, Barcelona & Spain all-time leader' },
  { name: 'Ruud van Nistelrooy', goals: 382, note: 'PSV, Man Utd, Real Madrid & Netherlands' },
  { name: 'Pierre-Emerick Aubameyang', goals: 356, note: 'Dortmund, Arsenal, Barcelona & Gabon' },
  { name: 'Hugo Sanchez', goals: 495, note: 'Pumas, Atletico, Real Madrid & Mexico' },
  { name: 'Filippo Inzaghi', goals: 316, note: 'Juventus, AC Milan & Italy' },
  { name: 'Marco van Basten', goals: 301, note: 'Ajax, AC Milan & Netherlands' },
  { name: 'Wayne Rooney', goals: 366, note: 'Everton, Man Utd all-time leader & England' },
  { name: 'Didier Drogba', goals: 367, note: 'Marseille, Chelsea, Galatasaray & Ivory Coast' },
  { name: 'Antoine Griezmann', goals: 344, note: 'Atletico Madrid all-time top scorer & France' },
  { name: 'Thomas Muller', goals: 302, note: 'Bayern Munich & Germany icon' },
  { name: 'Erling Haaland', goals: 298, note: 'Salzburg, Dortmund, Man City & Norway' },
  { name: 'Samuel Eto\'o', goals: 426, note: 'Mallorca, Barcelona, Inter & Cameroon' },
  { name: 'Gabriel Batistuta', goals: 356, note: 'Fiorentina, Roma & Argentina' },
  { name: 'Miroslav Klose', goals: 325, note: 'World Cup all-time top scorer & Bayern' },
  { name: 'Son Heung-min', goals: 284, note: 'Leverkusen, Tottenham & South Korea' },
  { name: 'Olivier Giroud', goals: 345, note: 'Arsenal, Chelsea, Milan & France all-time leader' },
  { name: 'Roberto Baggio', goals: 318, note: 'Fiorentina, Juventus, Milan & Italy' },
  { name: 'Alessandro Del Piero', goals: 346, note: 'Juventus all-time top scorer & Italy' },
  { name: 'Francesco Totti', goals: 316, note: 'Roma one-club legend & Italy' },
  { name: 'Diego Maradona', goals: 346, note: 'Boca, Barcelona, Napoli & Argentina' },
  { name: 'Johan Cruyff', goals: 433, note: 'Ajax, Barcelona & Netherlands legend' },
  { name: 'Michel Platini', goals: 354, note: 'Saint-Etienne, Juventus & France' },
  { name: 'George Best', goals: 251, note: 'Manchester United & Northern Ireland' },
  { name: 'Bobby Charlton', goals: 309, note: 'Manchester United & England World Cup winner' },
  { name: 'Karl-Heinz Rummenigge', goals: 339, note: 'Bayern Munich, Inter & West Germany' },
  { name: 'Ronaldinho', goals: 313, note: 'PSG, Barcelona, AC Milan & Brazil' },
  { name: 'Frank Lampard', goals: 303, note: 'Chelsea all-time top scorer from midfield' },
  { name: 'Steven Gerrard', goals: 212, note: 'Liverpool & England captain' },
  { name: 'Zinedine Zidane', goals: 156, note: 'Juventus, Real Madrid & France maestro' },
  { name: 'Kaka', goals: 237, note: 'AC Milan, Real Madrid & Brazil Ballon d\'Or winner' },
  { name: 'Gareth Bale', goals: 226, note: 'Tottenham, Real Madrid & Wales' },
  { name: 'Arjen Robben', goals: 246, note: 'Chelsea, Real Madrid, Bayern & Netherlands' },
  { name: 'Franck Ribery', goals: 184, note: 'Marseille, Bayern Munich & France' },
  { name: 'Robin van Persie', goals: 322, note: 'Feyenoord, Arsenal, Man Utd & Netherlands' },
  { name: 'David Trezeguet', goals: 308, note: 'Monaco, Juventus & France' },
  { name: 'Diego Forlan', goals: 310, note: 'Villarreal, Atletico & Uruguay' },
  { name: 'Hernan Crespo', goals: 324, note: 'Parma, Lazio, Inter, Milan & Argentina' },
  { name: 'Patrick Kluivert', goals: 246, note: 'Ajax, Barcelona & Netherlands' },
  { name: 'Gary Lineker', goals: 330, note: 'Leicester, Everton, Barcelona & England' },
  { name: 'Hristo Stoichkov', goals: 311, note: 'CSKA Sofia, Barcelona & Bulgaria' },
  { name: 'Angel Di Maria', goals: 225, note: 'Benfica, Real Madrid, PSG & Argentina' },
  { name: 'Marco Reus', goals: 228, note: 'Monchengladbach, Dortmund & LA Galaxy' },
  { name: 'Mauro Icardi', goals: 242, note: 'Sampdoria, Inter, PSG & Galatasaray' },
  { name: 'Bruno Fernandes', goals: 196, note: 'Sporting CP, Man Utd & Portugal' },
  { name: 'Kevin De Bruyne', goals: 186, note: 'Wolfsburg, Man City & Belgium' },
  { name: 'Lautaro Martinez', goals: 204, note: 'Racing Club, Inter Milan & Argentina' },
  { name: 'Victor Osimhen', goals: 162, note: 'Lille, Napoli, Galatasaray & Nigeria' },
  { name: 'Paulo Dybala', goals: 201, note: 'Palermo, Juventus, Roma & Argentina' },
  { name: 'Vinicius Junior', goals: 128, note: 'Flamengo, Real Madrid & Brazil' },
  { name: 'Bukayo Saka', goals: 86, note: 'Arsenal & England winger' },
  { name: 'Jude Bellingham', goals: 79, note: 'Birmingham, Dortmund, Real Madrid & England' },
  { name: 'Phil Foden', goals: 104, note: 'Manchester City & England' },
  { name: 'Cole Palmer', goals: 68, note: 'Manchester City, Chelsea & England' },
  { name: 'Lamine Yamal', goals: 29, note: 'Barcelona & Spain wonderkid' }
];

export const CAREER_GOAL_RECORDS: PlayerGoalRecord[] = CAREER_GOALS_RAW.filter((r) => {
  const p = getPlayerByName(r.name);
  return Boolean(p && p.playerImageUrl.startsWith('https://'));
});

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateMoreGoalsRounds(count = 10): MoreGoalsQuestion[] {
  const pool =
    CAREER_GOAL_RECORDS.length >= 10
      ? CAREER_GOAL_RECORDS
      : PLAYERS_DATABASE.slice(0, 30).map((p, i) => ({
          name: p.name,
          goals: 450 - i * 12,
          note: p.club
        }));

  const rounds: MoreGoalsQuestion[] = [];
  const usedPairs = new Set<string>();
  const shuffled = shuffle(pool);
  let attempts = 0;

  while (rounds.length < count && attempts < 2000) {
    attempts += 1;
    const a = shuffled[attempts % shuffled.length];
    const b = pool[Math.floor(Math.random() * pool.length)];
    if (!a || !b || a.name === b.name) continue;

    const diff = Math.abs(a.goals - b.goals);
    // Keep matchups distinct (no ties) and avoid trivial 900 vs 29 blowouts too often after initial passes
    if (diff < 25) continue;
    if (attempts < 1200 && diff > 290) continue;

    const key = [a.name, b.name].sort().join('|');
    if (usedPairs.has(key)) continue;
    usedPairs.add(key);

    const flip = Math.random() < 0.5;
    const left = flip ? b : a;
    const right = flip ? a : b;

    rounds.push({
      leftName: left.name,
      leftGoals: left.goals,
      leftNote: left.note,
      rightName: right.name,
      rightGoals: right.goals,
      rightNote: right.note
    });
  }

  return rounds;
}
