import type { Player, Rarity } from '../types.ts';
export const LEAGUES: Record<string, { name: string; logoUrl: string }> = {
	"Premier League": {
		name: "Premier League",
		logoUrl: "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
	},
	"La Liga": {
		name: "La Liga",
		logoUrl: "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png"
	},
	"Serie A": {
		name: "Serie A",
		logoUrl: "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png"
	},
	Bundesliga: {
		name: "Bundesliga",
		logoUrl: "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png"
	},
	"Ligue 1": {
		name: "Ligue 1",
		logoUrl: "https://r2.thesportsdb.com/images/media/league/badge/9f7z9d1742983155.png"
	},
	MLS: {
		name: "MLS",
		logoUrl: "https://r2.thesportsdb.com/images/media/league/badge/dqo6r91549878326.png"
	},
	"Saudi Pro League": {
		name: "Saudi Pro League",
		logoUrl: "https://r2.thesportsdb.com/images/media/league/badge/w67i621701772123.png"
	},
	"Brazilian Serie A": {
		name: "Brazilian Serie A",
		logoUrl: "https://r2.thesportsdb.com/images/media/league/badge/lywv7t1766787179.png"
	},
	Eredivisie: {
		name: "Eredivisie",
		logoUrl: "https://r2.thesportsdb.com/images/media/league/badge/5cdsu21725984946.png"
	},
	"Liga Portugal": {
		name: "Liga Portugal",
		logoUrl: "https://r2.thesportsdb.com/images/media/league/badge/3tgdke1782689102.png"
	},
	"Turkish Super Lig": {
		name: "Turkish Super Lig",
		logoUrl: "https://r2.thesportsdb.com/images/media/league/badge/dikktz1785779891.png"
	}
};
export function createClubShieldSvg(code: string, primary: string, secondary: string): string {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${primary}"/><stop offset="100%" stop-color="${secondary}"/></linearGradient></defs><path d="M40 6L68 16V40C68 57 56 69 40 74C24 69 12 57 12 40V16L40 6Z" fill="url(#cg)" stroke="#ffffff" stroke-width="3"/><path d="M40 12L62 20V39C62 52 52 62 40 66V12Z" fill="rgba(255,255,255,0.12)"/><text x="40" y="47" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="18" fill="#ffffff">${code.replace(/[^A-Z0-9]/gi, "").slice(0, 4).toUpperCase()}</text></svg>`;
	return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
export const CLUB_COLORS: Record<string, [string, string, string]> = {
	"Real Madrid": [
		"#f8fafc",
		"#1e293b",
		"RMA"
	],
	Barcelona: [
		"#1d4ed8",
		"#991b1b",
		"FCB"
	],
	"Atletico Madrid": [
		"#dc2626",
		"#1e3a8a",
		"ATM"
	],
	"Athletic Bilbao": [
		"#dc2626",
		"#111827",
		"ATH"
	],
	"Manchester City": [
		"#38bdf8",
		"#0284c7",
		"MCI"
	],
	Arsenal: [
		"#dc2626",
		"#991b1b",
		"ARS"
	],
	Liverpool: [
		"#b91c1c",
		"#7f1d1d",
		"LIV"
	],
	"Manchester United": [
		"#dc2626",
		"#111827",
		"MUN"
	],
	Chelsea: [
		"#1d4ed8",
		"#1e3a8a",
		"CHE"
	],
	Tottenham: [
		"#1e293b",
		"#0f172a",
		"TOT"
	],
	"Aston Villa": [
		"#7c2d12",
		"#38bdf8",
		"AVL"
	],
	"Newcastle United": [
		"#18181b",
		"#3f3f46",
		"NEW"
	],
	"West Ham": [
		"#7f1d1d",
		"#0ea5e9",
		"WHU"
	],
	Brighton: [
		"#0284c7",
		"#1e3a8a",
		"BHA"
	],
	Bournemouth: [
		"#b91c1c",
		"#09090b",
		"BOU"
	],
	Brentford: [
		"#dc2626",
		"#7f1d1d",
		"BRE"
	],
	"Crystal Palace": [
		"#1d4ed8",
		"#b91c1c",
		"CRY"
	],
	Everton: [
		"#1d4ed8",
		"#1e40af",
		"EVE"
	],
	Fulham: [
		"#334155",
		"#0f172a",
		"FUL"
	],
	"Nottingham Forest": [
		"#dc2626",
		"#991b1b",
		"NFO"
	],
	Wolves: [
		"#d97706",
		"#18181b",
		"WOL"
	],
	"Bayern Munich": [
		"#dc2626",
		"#991b1b",
		"BAY"
	],
	"Bayer Leverkusen": [
		"#b91c1c",
		"#111827",
		"B04"
	],
	"Borussia Dortmund": [
		"#eab308",
		"#18181b",
		"BVB"
	],
	"RB Leipzig": [
		"#dc2626",
		"#1e293b",
		"RBL"
	],
	"Eintracht Frankfurt": [
		"#991b1b",
		"#18181b",
		"SGE"
	],
	Stuttgart: [
		"#dc2626",
		"#7f1d1d",
		"VFB"
	],
	PSG: [
		"#1e3a8a",
		"#b91c1c",
		"PSG"
	],
	Marseille: [
		"#0284c7",
		"#0369a1",
		"OM"
	],
	Monaco: [
		"#dc2626",
		"#7f1d1d",
		"ASM"
	],
	Lyon: [
		"#1d4ed8",
		"#b91c1c",
		"OL"
	],
	Lille: [
		"#b91c1c",
		"#1e293b",
		"LOSC"
	],
	"Inter Milan": [
		"#1d4ed8",
		"#0f172a",
		"INT"
	],
	"AC Milan": [
		"#dc2626",
		"#111827",
		"ACM"
	],
	Juventus: [
		"#18181b",
		"#3f3f46",
		"JUV"
	],
	Napoli: [
		"#0284c7",
		"#0369a1",
		"NAP"
	],
	Roma: [
		"#991b1b",
		"#d97706",
		"ROM"
	],
	Atalanta: [
		"#1d4ed8",
		"#0f172a",
		"ATA"
	],
	Lazio: [
		"#38bdf8",
		"#0284c7",
		"LAZ"
	],
	Fiorentina: [
		"#6d28d9",
		"#4c1d95",
		"FIO"
	],
	Bologna: [
		"#991b1b",
		"#1e3a8a",
		"BOL"
	],
	"Real Sociedad": [
		"#0284c7",
		"#1e3a8a",
		"RSO"
	],
	Villarreal: [
		"#ca8a04",
		"#a16207",
		"VIL"
	],
	Sevilla: [
		"#dc2626",
		"#7f1d1d",
		"SEV"
	],
	"Real Betis": [
		"#15803d",
		"#166534",
		"BET"
	],
	Girona: [
		"#dc2626",
		"#991b1b",
		"GIR"
	],
	Valencia: [
		"#ea580c",
		"#18181b",
		"VAL"
	],
	"Inter Miami": [
		"#ec4899",
		"#18181b",
		"MIA"
	],
	LAFC: [
		"#ca8a04",
		"#18181b",
		"LAFC"
	],
	"LA Galaxy": [
		"#1e3a8a",
		"#ca8a04",
		"LAG"
	],
	"Orlando City": [
		"#6d28d9",
		"#4c1d95",
		"ORL"
	],
	"Chicago Fire": [
		"#dc2626",
		"#1e3a8a",
		"CHI"
	],
	"Al Nassr": [
		"#eab308",
		"#1d4ed8",
		"NSR"
	],
	"Al Hilal": [
		"#1d4ed8",
		"#0369a1",
		"HIL"
	],
	"Al-Ittihad": [
		"#d97706",
		"#18181b",
		"ITT"
	],
	"Al-Ahli": [
		"#15803d",
		"#166534",
		"AHL"
	],
	Santos: [
		"#334155",
		"#0f172a",
		"SAN"
	],
	Palmeiras: [
		"#15803d",
		"#14532d",
		"PAL"
	],
	Flamengo: [
		"#dc2626",
		"#111827",
		"FLA"
	],
	Botafogo: [
		"#18181b",
		"#3f3f46",
		"BOT"
	],
	Ajax: [
		"#dc2626",
		"#991b1b",
		"AJX"
	],
	PSV: [
		"#dc2626",
		"#18181b",
		"PSV"
	],
	Feyenoord: [
		"#dc2626",
		"#18181b",
		"FEY"
	],
	Benfica: [
		"#dc2626",
		"#991b1b",
		"SLB"
	],
	"Sporting CP": [
		"#15803d",
		"#166534",
		"SCP"
	],
	Porto: [
		"#1d4ed8",
		"#1e3a8a",
		"POR"
	],
	Galatasaray: [
		"#dc2626",
		"#d97706",
		"GAL"
	],
	Fenerbahce: [
		"#eab308",
		"#1e3a8a",
		"FEN"
	],
	Besiktas: [
		"#18181b",
		"#3f3f46",
		"BJK"
	],
	Trabzonspor: [
		"#7f1d1d",
		"#0284c7",
		"TS"
	]
};
export const CLUBS: Record<string, string> = {
	"Real Madrid": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
	Barcelona: "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
	"Atletico Madrid": "https://thumb.wikimedia.org/wikipedia/en/thumb/f/f9/Atletico_Madrid_Logo_2024.svg/500px-Atletico_Madrid_Logo_2024.svg.png",
	"Athletic Bilbao": "https://thumb.wikimedia.org/wikipedia/en/thumb/9/98/Club_Athletic_Bilbao_logo.svg/500px-Club_Athletic_Bilbao_logo.svg.png",
	"Manchester City": "https://thumb.wikimedia.org/wikipedia/en/thumb/e/eb/Manchester_City_FC_badge.svg/500px-Manchester_City_FC_badge.svg.png",
	Arsenal: "https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/500px-Arsenal_FC.svg.png",
	Liverpool: "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/500px-Liverpool_FC.svg.png",
	"Manchester United": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/500px-Manchester_United_FC_crest.svg.png",
	Chelsea: "https://thumb.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/500px-Chelsea_FC.svg.png",
	Tottenham: "https://thumb.wikimedia.org/wikipedia/en/thumb/b/b4/Tottenham_Hotspur.svg/500px-Tottenham_Hotspur.svg.png",
	"Aston Villa": "https://thumb.wikimedia.org/wikipedia/en/thumb/9/9a/Aston_Villa_FC_new_crest.svg/500px-Aston_Villa_FC_new_crest.svg.png",
	"Newcastle United": "https://thumb.wikimedia.org/wikipedia/en/thumb/8/87/Newcastle_United_FC_2026_crest.svg/500px-Newcastle_United_FC_2026_crest.svg.png",
	"West Ham": "https://thumb.wikimedia.org/wikipedia/en/thumb/c/c2/West_Ham_United_FC_logo.svg/500px-West_Ham_United_FC_logo.svg.png",
	Brighton: createClubShieldSvg("BHA", "#0284c7", "#1e3a8a"),
	Bournemouth: createClubShieldSvg("BOU", "#b91c1c", "#18181b"),
	Brentford: createClubShieldSvg("BRE", "#dc2626", "#7f1d1d"),
	"Crystal Palace": createClubShieldSvg("CRY", "#1d4ed8", "#b91c1c"),
	Everton: createClubShieldSvg("EVE", "#1d4ed8", "#1e40af"),
	Fulham: createClubShieldSvg("FUL", "#334155", "#0f172a"),
	"Nottingham Forest": createClubShieldSvg("NFO", "#dc2626", "#991b1b"),
	Wolves: createClubShieldSvg("WOL", "#d97706", "#18181b"),
	"Bayern Munich": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
	"Bayer Leverkusen": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/59/Bayer_04_Leverkusen_logo.svg/500px-Bayer_04_Leverkusen_logo.svg.png",
	"Borussia Dortmund": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Borussia_Dortmund_logo.svg/500px-Borussia_Dortmund_logo.svg.png",
	"RB Leipzig": createClubShieldSvg("RBL", "#dc2626", "#1e293b"),
	"Eintracht Frankfurt": createClubShieldSvg("SGE", "#991b1b", "#18181b"),
	Stuttgart: createClubShieldSvg("VFB", "#dc2626", "#7f1d1d"),
	PSG: "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a7/Paris_Saint-Germain_F.C..svg/500px-Paris_Saint-Germain_F.C..svg.png",
	Marseille: createClubShieldSvg("OM", "#0284c7", "#0369a1"),
	Monaco: createClubShieldSvg("ASM", "#dc2626", "#7f1d1d"),
	Lyon: createClubShieldSvg("OL", "#1d4ed8", "#b91c1c"),
	Lille: createClubShieldSvg("LOSC", "#b91c1c", "#1e293b"),
	"Inter Milan": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/FC_Internazionale_Milano_2021.svg/500px-FC_Internazionale_Milano_2021.svg.png",
	"AC Milan": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/500px-Logo_of_AC_Milan.svg.png",
	Juventus: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg/500px-Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg.png",
	Napoli: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/SSC_Napoli_2025_%28white_and_azure%29.svg/500px-SSC_Napoli_2025_%28white_and_azure%29.svg.png",
	Roma: "https://thumb.wikimedia.org/wikipedia/en/thumb/f/f7/AS_Roma_logo_%282017%29.svg/500px-AS_Roma_logo_%282017%29.svg.png",
	Atalanta: createClubShieldSvg("ATA", "#1d4ed8", "#0f172a"),
	Lazio: createClubShieldSvg("LAZ", "#38bdf8", "#0284c7"),
	Fiorentina: createClubShieldSvg("FIO", "#6d28d9", "#4c1d95"),
	Bologna: createClubShieldSvg("BOL", "#991b1b", "#1e3a8a"),
	"Real Sociedad": createClubShieldSvg("RSO", "#0284c7", "#1e3a8a"),
	Villarreal: createClubShieldSvg("VIL", "#ca8a04", "#a16207"),
	Sevilla: createClubShieldSvg("SEV", "#dc2626", "#7f1d1d"),
	"Real Betis": createClubShieldSvg("BET", "#15803d", "#166534"),
	Girona: createClubShieldSvg("GIR", "#dc2626", "#991b1b"),
	Valencia: createClubShieldSvg("VAL", "#ea580c", "#18181b"),
	"Inter Miami": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/5c/Inter_Miami_CF_logo.svg/500px-Inter_Miami_CF_logo.svg.png",
	LAFC: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Los_Angeles_Football_Club.svg/500px-Los_Angeles_Football_Club.svg.png",
	"LA Galaxy": createClubShieldSvg("LAG", "#1e3a8a", "#ca8a04"),
	"Orlando City": "https://thumb.wikimedia.org/wikipedia/en/thumb/6/6a/Orlando_City_2014.svg/330px-Orlando_City_2014.svg.png",
	"Chicago Fire": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Chicago_Fire_logo%2C_2021.svg/500px-Chicago_Fire_logo%2C_2021.svg.png",
	"Al Nassr": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Nassr_FC_Logo.svg/500px-Nassr_FC_Logo.svg.png",
	"Al Hilal": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Al_Hilal_SFC_Logo.svg/500px-Al_Hilal_SFC_Logo.svg.png",
	"Al-Ittihad": "https://thumb.wikimedia.org/wikipedia/en/thumb/8/87/Al-Ittihad_Club_%28Jeddah%29_logo.svg/500px-Al-Ittihad_Club_%28Jeddah%29_logo.svg.png",
	"Al-Ahli": createClubShieldSvg("AHL", "#15803d", "#166534"),
	Santos: "https://upload.wikimedia.org/wikipedia/commons/0/0e/Santos_Futebol_Clube_logo_%28with_stars_and_crown%29.png",
	Palmeiras: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Sociedade_Esportiva_Palmeiras_logo_%281_red_star%29.svg/500px-Sociedade_Esportiva_Palmeiras_logo_%281_red_star%29.svg.png",
	Flamengo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Clube_de_Regatas_do_Flamengo_logo.svg/500px-Clube_de_Regatas_do_Flamengo_logo.svg.png",
	Botafogo: createClubShieldSvg("BOT", "#18181b", "#3f3f46"),
	Ajax: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Logo_AFC_Ajax_%281928-1991%2C_2025-%29.png/500px-Logo_AFC_Ajax_%281928-1991%2C_2025-%29.png",
	PSV: createClubShieldSvg("PSV", "#dc2626", "#18181b"),
	Feyenoord: createClubShieldSvg("FEY", "#dc2626", "#18181b"),
	Benfica: "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a2/SL_Benfica_logo.svg/500px-SL_Benfica_logo.svg.png",
	"Sporting CP": "https://thumb.wikimedia.org/wikipedia/en/thumb/9/97/Sporting_Clube_de_Portugal_logo_%282026%29.svg/500px-Sporting_Clube_de_Portugal_logo_%282026%29.svg.png",
	Porto: "https://thumb.wikimedia.org/wikipedia/en/thumb/f/f1/FC_Porto.svg/500px-FC_Porto.svg.png",
	Galatasaray: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Galatasaray_S.K._Logo_2026_5-stars.svg/500px-Galatasaray_S.K._Logo_2026_5-stars.svg.png",
	Fenerbahce: createClubShieldSvg("FEN", "#eab308", "#1e3a8a"),
	Besiktas: createClubShieldSvg("BJK", "#18181b", "#3f3f46"),
	Trabzonspor: "https://thumb.wikimedia.org/wikipedia/en/thumb/d/de/Trabzonspor_Amblem.svg/500px-Trabzonspor_Amblem.svg.png"
};
export const CLUB_TO_LEAGUE: Record<string, string> = {
	"Real Madrid": "La Liga",
	Barcelona: "La Liga",
	"Atletico Madrid": "La Liga",
	"Athletic Bilbao": "La Liga",
	"Real Sociedad": "La Liga",
	Villarreal: "La Liga",
	Sevilla: "La Liga",
	"Real Betis": "La Liga",
	Girona: "La Liga",
	Valencia: "La Liga",
	"Manchester City": "Premier League",
	Arsenal: "Premier League",
	Liverpool: "Premier League",
	"Manchester United": "Premier League",
	Chelsea: "Premier League",
	Tottenham: "Premier League",
	"Aston Villa": "Premier League",
	"Newcastle United": "Premier League",
	"West Ham": "Premier League",
	Brighton: "Premier League",
	Bournemouth: "Premier League",
	Brentford: "Premier League",
	"Crystal Palace": "Premier League",
	Everton: "Premier League",
	Fulham: "Premier League",
	"Nottingham Forest": "Premier League",
	Wolves: "Premier League",
	"Bayern Munich": "Bundesliga",
	"Bayer Leverkusen": "Bundesliga",
	"Borussia Dortmund": "Bundesliga",
	"RB Leipzig": "Bundesliga",
	"Eintracht Frankfurt": "Bundesliga",
	Stuttgart: "Bundesliga",
	PSG: "Ligue 1",
	Marseille: "Ligue 1",
	Monaco: "Ligue 1",
	Lyon: "Ligue 1",
	Lille: "Ligue 1",
	"Inter Milan": "Serie A",
	"AC Milan": "Serie A",
	Juventus: "Serie A",
	Napoli: "Serie A",
	Roma: "Serie A",
	Atalanta: "Serie A",
	Lazio: "Serie A",
	Fiorentina: "Serie A",
	Bologna: "Serie A",
	"Inter Miami": "MLS",
	LAFC: "MLS",
	"LA Galaxy": "MLS",
	"Orlando City": "MLS",
	"Chicago Fire": "MLS",
	"Al Nassr": "Saudi Pro League",
	"Al Hilal": "Saudi Pro League",
	"Al-Ittihad": "Saudi Pro League",
	"Al-Ahli": "Saudi Pro League",
	Santos: "Brazilian Serie A",
	Palmeiras: "Brazilian Serie A",
	Flamengo: "Brazilian Serie A",
	Botafogo: "Brazilian Serie A",
	Ajax: "Eredivisie",
	PSV: "Eredivisie",
	Feyenoord: "Eredivisie",
	Benfica: "Liga Portugal",
	"Sporting CP": "Liga Portugal",
	Porto: "Liga Portugal",
	Galatasaray: "Turkish Super Lig",
	Fenerbahce: "Turkish Super Lig",
	Besiktas: "Turkish Super Lig",
	Trabzonspor: "Turkish Super Lig"
};
export function createPlayerKitPortrait(name: string, club: string, jerseyNumber: number, isIcon: boolean): string {
	const [c1, c2] = CLUB_COLORS[club] || [
		"#1e293b",
		"#0f172a",
		"FUT"
	];
	const bg1 = isIcon ? "#4b3018" : c1;
	const bg2 = isIcon ? "#1a1006" : c2;
	const skinTones = [
		"#f3c6a5",
		"#e0ac84",
		"#c6865c",
		"#8d5524",
		"#f7d5ba"
	];
	let hash = 0;
	for (let i = 0; i < name.length; i += 1) hash = hash * 31 + name.charCodeAt(i) >>> 0;
	const skin = skinTones[hash % skinTones.length];
	const hairColors = [
		"#18181b",
		"#3f2a1d",
		"#78350f",
		"#d97706",
		"#27272a"
	];
	const hair = hairColors[(hash >>> 3) % hairColors.length];
	const parts = name.trim().split(/\s+/);
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="200" height="220" fill="url(#pg)"/><circle cx="100" cy="70" r="68" fill="rgba(255,255,255,0.08)"/><path d="M28 220C32 162 60 144 100 144C140 144 168 162 172 220Z" fill="${bg1}" stroke="rgba(255,255,255,0.35)" stroke-width="2"/><path d="M74 146L100 166L126 146" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="3"/><rect x="88" y="114" width="24" height="28" rx="10" fill="${skin}"/><circle cx="100" cy="86" r="34" fill="${skin}"/><path d="M66 80C66 56 80 46 100 46C120 46 134 56 134 80C125 65 114 62 100 62C86 62 75 65 66 80Z" fill="${hair}"/><text x="100" y="198" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="24" fill="#ffffff" opacity="0.95">#${jerseyNumber} ${parts.length > 1 ? `${parts[0][0] || ""}${parts[parts.length - 1][0] || ""}`.toUpperCase() : name.slice(0, 2).toUpperCase()}</text></svg>`;
	return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
export const COUNTRY_FLAG_CODES: Record<string, string> = {
	Argentina: "ar",
	Australia: "au",
	Austria: "at",
	Belgium: "be",
	Bosnia: "ba",
	Brazil: "br",
	Bulgaria: "bg",
	Cameroon: "cm",
	Canada: "ca",
	Chile: "cl",
	Colombia: "co",
	"Costa Rica": "cr",
	Croatia: "hr",
	"Czech Republic": "cz",
	Denmark: "dk",
	Ecuador: "ec",
	Egypt: "eg",
	England: "gb-eng",
	Finland: "fi",
	France: "fr",
	Gabon: "ga",
	Georgia: "ge",
	Germany: "de",
	Ghana: "gh",
	Greece: "gr",
	Guinea: "gn",
	Hungary: "hu",
	Ireland: "ie",
	Italy: "it",
	"Ivory Coast": "ci",
	Jamaica: "jm",
	Japan: "jp",
	Liberia: "lr",
	Mexico: "mx",
	Morocco: "ma",
	Netherlands: "nl",
	Nigeria: "ng",
	"Northern Ireland": "gb-nir",
	Norway: "no",
	Paraguay: "py",
	Peru: "pe",
	Poland: "pl",
	Portugal: "pt",
	Romania: "ro",
	Russia: "ru",
	Scotland: "gb-sct",
	Senegal: "sn",
	Serbia: "rs",
	Slovakia: "sk",
	Slovenia: "si",
	"South Korea": "kr",
	Spain: "es",
	Sweden: "se",
	Switzerland: "ch",
	Turkey: "tr",
	Ukraine: "ua",
	"United States": "us",
	Uruguay: "uy",
	Uzbekistan: "uz",
	Venezuela: "ve",
	Wales: "gb-wls",
	Algeria: "dz",
	Mali: "ml"
};
export function rarityFromRating(rating: number, isIcon: boolean): Rarity {
	if (isIcon) return "Icon";
	if (rating >= 90) return "Legendary";
	if (rating >= 87) return "Epic";
	if (rating >= 83) return "Rare";
	return "Common";
}
export function buildPlayer(
	name: string,
	country: string,
	position: string,
	club: string,
	jerseyNumber: number,
	rating: number,
	isIcon: boolean,
	clubsPlayed: string[],
	info: string,
	playerImageUrl?: string
): Player {
	const flagCode = COUNTRY_FLAG_CODES[country] || "un";
	const league = CLUB_TO_LEAGUE[club] || "Premier League";
	const leagueObj = LEAGUES[league] || LEAGUES["Premier League"];
	return {
		name,
		country,
		flagCode,
		flagUrl: `https://flagcdn.com/w80/${flagCode}.png`,
		position,
		league,
		club,
		playerImageUrl: playerImageUrl || createPlayerKitPortrait(name, club, jerseyNumber, isIcon),
		clubLogoUrl: CLUBS[club] || createClubShieldSvg(club.slice(0, 3), "#1e293b", "#0f172a"),
		leagueLogoUrl: leagueObj.logoUrl,
		status: isIcon ? "Icon" : "Current Star",
		info,
		jerseyNumber,
		isIcon,
		rating,
		rarity: rarityFromRating(rating, isIcon),
		clubsPlayed: clubsPlayed.length > 0 ? clubsPlayed : [club]
	};
}
export const VERIFIED_PLAYER_CROPS: Record<string, { eye: [number, number, number]; hair: [number, number, number] | null }> = {
	"Kylian Mbappe": { eye: [0.50, 0.215, 2.0], hair: [0.52, 0.095, 1.65] },
	"Erling Haaland": { eye: [0.58, 0.210, 2.15], hair: [0.62, 0.115, 1.95] },
	"Lionel Messi": { eye: [0.47, 0.220, 2.05], hair: [0.48, 0.125, 1.75] },
	"Neymar Jr": { eye: [0.54, 0.290, 1.95], hair: null },
	"Lamine Yamal": { eye: [0.49, 0.295, 2.05], hair: [0.50, 0.135, 1.65] },
	"Cristiano Ronaldo": { eye: [0.53, 0.230, 2.05], hair: [0.54, 0.115, 1.65] },
	"Vinicius Junior": { eye: [0.47, 0.290, 2.05], hair: [0.48, 0.155, 1.65] },
	"Jude Bellingham": { eye: [0.50, 0.275, 2.05], hair: [0.50, 0.175, 1.70] },
	"Bukayo Saka": { eye: [0.52, 0.275, 2.05], hair: [0.52, 0.165, 1.70] },
	"Harry Kane": { eye: [0.50, 0.245, 2.05], hair: [0.50, 0.135, 1.70] },
	"Mohamed Salah": { eye: [0.47, 0.305, 1.95], hair: [0.48, 0.175, 1.65] },
	"Robert Lewandowski": { eye: [0.50, 0.285, 2.05], hair: [0.51, 0.140, 1.70] },
	"Kevin De Bruyne": { eye: [0.43, 0.270, 2.00], hair: [0.50, 0.165, 1.70] },
	"Phil Foden": { eye: [0.47, 0.275, 2.05], hair: [0.51, 0.165, 1.70] },
	"Bruno Fernandes": { eye: [0.50, 0.315, 2.05], hair: [0.50, 0.175, 1.70] },
	"Cole Palmer": { eye: [0.50, 0.420, 1.85], hair: [0.42, 0.255, 1.70] },
	Rodri: { eye: [0.52, 0.225, 2.15], hair: [0.50, 0.105, 1.85] },
	"Virgil van Dijk": { eye: [0.39, 0.325, 1.95], hair: [0.50, 0.170, 1.50] },
	Pedri: { eye: [0.50, 0.280, 2.05], hair: [0.50, 0.165, 1.75] },
	Raphinha: { eye: [0.37, 0.255, 2.05], hair: [0.50, 0.155, 1.75] },
	"Thibaut Courtois": { eye: [0.49, 0.230, 2.15], hair: [0.50, 0.105, 1.85] },
	"Federico Valverde": { eye: [0.44, 0.365, 1.75], hair: [0.42, 0.155, 1.45] },
	"Declan Rice": { eye: [0.50, 0.260, 2.10], hair: [0.50, 0.120, 1.85] },
	"Antoine Griezmann": { eye: [0.64, 0.335, 1.95], hair: [0.44, 0.190, 1.50] },
	"William Saliba": { eye: [0.48, 0.270, 2.15], hair: [0.49, 0.160, 1.90] },
	"Alexander Isak": { eye: [0.43, 0.310, 2.00], hair: [0.44, 0.165, 1.75] },
	"Lautaro Martinez": { eye: [0.39, 0.300, 1.95], hair: [0.44, 0.145, 1.65] },
	"Jamal Musiala": { eye: [0.51, 0.300, 2.05], hair: [0.50, 0.125, 1.75] },
	"Florian Wirtz": { eye: [0.47, 0.335, 2.05], hair: [0.47, 0.165, 1.75] },
	"Victor Osimhen": { eye: [0.49, 0.260, 1.95], hair: [0.50, 0.115, 1.65] },
	Gavi: { eye: [0.51, 0.295, 2.05], hair: [0.49, 0.155, 1.75] },
	"Martin Odegaard": { eye: [0.49, 0.280, 2.00], hair: [0.50, 0.155, 1.75] },
	"Luka Modric": { eye: [0.55, 0.270, 2.05], hair: [0.53, 0.165, 1.70] },
	"Toni Kroos": { eye: [0.49, 0.295, 2.00], hair: [0.49, 0.185, 1.70] },
	Ronaldinho: { eye: [0.36, 0.395, 1.85], hair: null },
	"Carles Puyol": { eye: [0.48, 0.240, 2.25], hair: [0.47, 0.145, 1.45] },
	"Ruud Gullit": { eye: [0.51, 0.295, 2.05], hair: null },
	"David Beckham": { eye: [0.48, 0.415, 1.95], hair: [0.49, 0.235, 1.70] },
	"Diego Maradona": { eye: [0.43, 0.188, 2.15], hair: null },
	"Zinedine Zidane": { eye: [0.41, 0.390, 1.85], hair: null },
	"Marc Cucurella": { eye: [0.50, 0.250, 2.10], hair: [0.50, 0.130, 1.45] },
	// Expanded Legends & Stars
	"Ronaldo Nazario": { eye: [0.51, 0.380, 2.05], hair: [0.50, 0.085, 1.75] },
	"Johan Cruyff": { eye: [0.48, 0.310, 2.15], hair: [0.50, 0.120, 1.85] },
	"Paolo Maldini": { eye: [0.43, 0.400, 2.00], hair: [0.46, 0.175, 1.75] },
	"Franz Beckenbauer": { eye: [0.46, 0.295, 2.20], hair: [0.45, 0.155, 1.85] },
	Eusebio: { eye: [0.54, 0.265, 2.15], hair: [0.53, 0.130, 1.80] },
	"Bobby Charlton": { eye: [0.31, 0.320, 2.10], hair: [0.41, 0.130, 1.80] },
	"Thierry Henry": { eye: [0.48, 0.285, 2.05], hair: null },
	"Xavi Hernandez": { eye: [0.48, 0.295, 2.10], hair: [0.48, 0.100, 1.80] },
	"Gianluigi Buffon": { eye: [0.38, 0.275, 2.15], hair: [0.43, 0.130, 1.85] },
	"Michel Platini": { eye: [0.46, 0.380, 2.05], hair: null },
	"George Best": { eye: [0.52, 0.315, 2.15], hair: [0.52, 0.155, 1.75] },
	"Franco Baresi": { eye: [0.49, 0.270, 2.20], hair: [0.51, 0.130, 1.85] },
	"Lothar Matthaus": { eye: [0.42, 0.325, 2.15], hair: [0.42, 0.150, 1.85] },
	Romario: { eye: [0.48, 0.325, 2.15], hair: null },
	"Dino Zoff": { eye: [0.41, 0.300, 2.15], hair: [0.40, 0.145, 1.85] },
	"Karl-Heinz Rummenigge": { eye: [0.44, 0.355, 2.15], hair: null },
	"Iker Casillas": { eye: [0.44, 0.195, 2.25], hair: [0.46, 0.080, 1.90] },
	"Raul Gonzalez": { eye: [0.53, 0.440, 2.00], hair: [0.53, 0.170, 1.65] },
	"Alessandro Del Piero": { eye: [0.57, 0.455, 2.05], hair: [0.55, 0.175, 1.65] },
	"Francesco Totti": { eye: [0.56, 0.225, 2.25], hair: [0.47, 0.070, 1.90] },
	"Oliver Kahn": { eye: [0.51, 0.425, 2.05], hair: [0.49, 0.125, 1.70] },
	"Hristo Stoichkov": { eye: [0.62, 0.270, 2.15], hair: [0.55, 0.100, 1.85] },
	"Michael Laudrup": { eye: [0.62, 0.340, 1.95], hair: [0.55, 0.120, 1.65] },
	"Peter Schmeichel": { eye: [0.43, 0.240, 2.25], hair: [0.44, 0.155, 1.90] },
	"Luis Figo": { eye: [0.48, 0.455, 2.10], hair: [0.41, 0.220, 1.80] },
	Kaka: { eye: [0.64, 0.350, 2.05], hair: [0.54, 0.130, 1.70] },
	"Zlatan Ibrahimovic": { eye: [0.44, 0.295, 2.15], hair: [0.46, 0.100, 1.80] },
	"Roberto Carlos": { eye: [0.58, 0.290, 2.15], hair: null },
	Cafu: { eye: [0.49, 0.290, 2.10], hair: null },
	"Fabio Cannavaro": { eye: [0.36, 0.300, 2.15], hair: [0.49, 0.125, 1.80] },
	"Javier Zanetti": { eye: [0.43, 0.460, 2.00], hair: [0.45, 0.175, 1.70] },
	"John Terry": { eye: [0.48, 0.365, 2.10], hair: [0.48, 0.120, 1.80] },
	"Lilian Thuram": { eye: [0.49, 0.345, 2.05], hair: null },
	"Gheorghe Hagi": { eye: [0.46, 0.370, 2.05], hair: [0.47, 0.165, 1.75] },
	"Clarence Seedorf": { eye: [0.37, 0.300, 2.05], hair: [0.49, 0.140, 1.65] },
	"Ruud van Nistelrooy": { eye: [0.51, 0.230, 2.30], hair: [0.52, 0.085, 1.95] },
	"Wayne Rooney": { eye: [0.39, 0.195, 2.25], hair: [0.41, 0.075, 1.90] },
	"Arjen Robben": { eye: [0.50, 0.435, 2.05], hair: null },
	"Patrick Vieira": { eye: [0.48, 0.315, 2.15], hair: null },
	"Paul Scholes": { eye: [0.60, 0.190, 2.35], hair: [0.59, 0.105, 1.95] },
	"Philipp Lahm": { eye: [0.52, 0.335, 2.15], hair: [0.51, 0.125, 1.80] },
	"Sergio Aguero": { eye: [0.50, 0.310, 2.10], hair: [0.50, 0.065, 1.75] },
	"David Villa": { eye: [0.43, 0.315, 2.05], hair: [0.50, 0.090, 1.65] },
	"Rio Ferdinand": { eye: [0.48, 0.320, 2.05], hair: [0.48, 0.135, 1.80] },
	"Filippo Inzaghi": { eye: [0.45, 0.375, 2.10], hair: [0.48, 0.155, 1.75] },
	"Michael Ballack": { eye: [0.56, 0.385, 2.10], hair: [0.51, 0.120, 1.75] },
	"Gary Lineker": { eye: [0.42, 0.285, 2.20], hair: [0.44, 0.120, 1.85] },
	"Michael Owen": { eye: [0.42, 0.335, 2.15], hair: [0.47, 0.135, 1.80] },
	"Claude Makelele": { eye: [0.62, 0.325, 2.10], hair: null },
	"David Trezeguet": { eye: [0.44, 0.285, 2.15], hair: null },
	"Juan Roman Riquelme": { eye: [0.52, 0.290, 2.10], hair: [0.51, 0.110, 1.80] },
	"Diego Forlan": { eye: [0.46, 0.390, 2.15], hair: [0.46, 0.185, 1.75] },
	"Ousmane Dembele": { eye: [0.48, 0.290, 2.25], hair: [0.45, 0.100, 1.90] },
	"Gianluigi Donnarumma": { eye: [0.49, 0.325, 2.15], hair: [0.49, 0.125, 1.80] },
	"Didier Drogba": { eye: [0.46, 0.240, 2.15], hair: null },
	"Franck Ribery": { eye: [0.46, 0.175, 2.30], hair: [0.46, 0.065, 1.95] },
	"Roy Keane": { eye: [0.44, 0.350, 2.10], hair: [0.47, 0.135, 1.75] },
	"Gerard Pique": { eye: [0.56, 0.305, 2.15], hair: [0.52, 0.095, 1.80] },
	"Robert Pires": { eye: [0.47, 0.375, 2.10], hair: [0.47, 0.225, 1.75] },
	"Edgar Davids": { eye: [0.62, 0.495, 2.10], hair: null },
	"Patrick Kluivert": { eye: [0.51, 0.345, 2.10], hair: [0.50, 0.090, 1.75] },
	"Edinson Cavani": { eye: [0.45, 0.215, 2.30], hair: [0.47, 0.070, 1.90] },
	Deco: { eye: [0.46, 0.175, 2.30], hair: [0.46, 0.065, 1.95] },
	"Achraf Hakimi": { eye: [0.49, 0.265, 2.15], hair: [0.50, 0.105, 1.80] },
	"Bernardo Silva": { eye: [0.39, 0.215, 2.25], hair: [0.38, 0.095, 1.90] },
	"Julian Alvarez": { eye: [0.42, 0.310, 2.10], hair: [0.46, 0.165, 1.75] },
	"Alisson Becker": { eye: [0.36, 0.280, 2.15], hair: [0.47, 0.110, 1.75] },
	"Joshua Kimmich": { eye: [0.46, 0.305, 2.20], hair: [0.46, 0.115, 1.85] },
	"Bastian Schweinsteiger": { eye: [0.36, 0.265, 2.15], hair: [0.40, 0.105, 1.80] },
	"Miroslav Klose": { eye: [0.36, 0.345, 2.10], hair: [0.42, 0.120, 1.75] },
	"Mesut Ozil": { eye: [0.66, 0.335, 2.10], hair: [0.55, 0.125, 1.75] },
	"Gabriel Magalhaes": { eye: [0.35, 0.235, 2.20], hair: [0.36, 0.105, 1.85] },
	"Gary Neville": { eye: [0.45, 0.335, 2.05], hair: [0.47, 0.145, 1.75] },
	"Nicolo Barella": { eye: [0.46, 0.310, 2.15], hair: [0.46, 0.145, 1.85] },
	"Khvicha Kvaratskhelia": { eye: [0.54, 0.190, 2.25], hair: [0.54, 0.095, 1.90] },
	"Viktor Gyokeres": { eye: [0.37, 0.375, 2.15], hair: [0.43, 0.155, 1.80] },
	"Enzo Fernandez": { eye: [0.42, 0.380, 2.10], hair: [0.46, 0.155, 1.75] },
	"Emiliano Martinez": { eye: [0.54, 0.200, 2.25], hair: [0.52, 0.110, 1.90] },
	"Jan Oblak": { eye: [0.54, 0.165, 2.25], hair: null },
	"Ruben Dias": { eye: [0.40, 0.295, 2.15], hair: [0.40, 0.110, 1.80] },
	"Alessandro Bastoni": { eye: [0.52, 0.165, 2.20], hair: [0.47, 0.105, 1.85] },
	Vitinha: { eye: [0.48, 0.220, 2.15], hair: [0.48, 0.090, 1.75] },
	"Nuno Mendes": { eye: [0.49, 0.220, 2.15], hair: [0.48, 0.085, 1.80] },
	"Jules Kounde": { eye: [0.46, 0.310, 2.15], hair: [0.52, 0.100, 1.75] },
	"Hakan Calhanoglu": { eye: [0.50, 0.315, 2.05], hair: [0.50, 0.115, 1.75] },
	"Mike Maignan": { eye: [0.42, 0.240, 2.20], hair: null },
	"Mats Hummels": { eye: [0.52, 0.230, 2.25], hair: [0.52, 0.095, 1.90] },
	"Son Heung-min": { eye: [0.49, 0.265, 2.15], hair: [0.50, 0.125, 1.75] },
	"Frenkie de Jong": { eye: [0.54, 0.225, 2.35], hair: [0.52, 0.100, 2.00] },
	"Rafael Leao": { eye: [0.54, 0.255, 2.10], hair: [0.53, 0.145, 1.70] },
	"Alexis Mac Allister": { eye: [0.58, 0.245, 2.15], hair: null },
	Marquinhos: { eye: [0.44, 0.275, 2.15], hair: [0.45, 0.125, 1.80] },
	"Bradley Barcola": { eye: [0.43, 0.245, 2.15], hair: [0.47, 0.125, 1.75] },
	"Bruno Guimaraes": { eye: [0.53, 0.275, 2.15], hair: [0.50, 0.100, 1.80] },
	"Desire Doue": { eye: [0.51, 0.335, 2.15], hair: [0.51, 0.130, 1.80] },
	"Moises Caicedo": { eye: [0.39, 0.275, 2.15], hair: [0.40, 0.115, 1.80] },
	"David Raya": { eye: [0.46, 0.265, 2.15], hair: [0.48, 0.135, 1.75] },
	"Ronald Araujo": { eye: [0.57, 0.165, 2.25], hair: [0.49, 0.110, 1.90] },
	"Ederson Moraes": { eye: [0.39, 0.285, 2.15], hair: [0.41, 0.155, 1.80] },
	"Gregor Kobel": { eye: [0.38, 0.155, 2.25], hair: [0.38, 0.095, 1.90] },
	"Alex Grimaldo": { eye: [0.52, 0.205, 2.20], hair: [0.50, 0.095, 1.85] },
	"Marcus Thuram": { eye: [0.55, 0.325, 2.15], hair: [0.55, 0.125, 1.80] },
	"Josko Gvardiol": { eye: [0.41, 0.270, 2.15], hair: [0.44, 0.145, 1.75] },
	"Theo Hernandez": { eye: [0.42, 0.185, 2.20], hair: [0.45, 0.105, 1.85] },
	"Aurelien Tchouameni": { eye: [0.42, 0.275, 2.15], hair: [0.44, 0.140, 1.80] },
	"Nico Williams": { eye: [0.48, 0.365, 2.10], hair: [0.48, 0.120, 1.55] },
	"Joao Cancelo": { eye: [0.58, 0.215, 2.25], hair: [0.56, 0.095, 1.85] },
	"Scott McTominay": { eye: [0.46, 0.265, 2.15], hair: [0.49, 0.095, 1.75] },
	"Sadio Mane": { eye: [0.43, 0.240, 2.20], hair: null },
	"Fernando Torres": { eye: [0.45, 0.390, 2.10], hair: [0.48, 0.145, 1.75] },
	"Gerd Muller": { eye: [0.46, 0.265, 2.15], hair: [0.49, 0.125, 1.85] },
	"Ferenc Puskas": { eye: [0.44, 0.325, 2.15], hair: null },
	"Roberto Baggio": { eye: [0.50, 0.435, 2.00], hair: [0.52, 0.155, 1.70] },
	"Trent Alexander-Arnold": { eye: [0.48, 0.335, 2.05], hair: [0.49, 0.070, 1.75] },
	"Paulo Dybala": { eye: [0.50, 0.270, 2.10], hair: [0.47, 0.125, 1.75] },
	"Dani Olmo": { eye: [0.48, 0.300, 2.15], hair: [0.50, 0.090, 1.75] },
	"Pau Cubarsi": { eye: [0.45, 0.280, 2.20], hair: [0.48, 0.100, 1.85] },
	"Alphonso Davies": { eye: [0.48, 0.355, 2.05], hair: [0.49, 0.125, 1.75] },
	"Michael Olise": { eye: [0.41, 0.280, 2.15], hair: [0.49, 0.105, 1.75] },
	"Joao Neves": { eye: [0.56, 0.310, 2.05], hair: [0.53, 0.125, 1.70] },
	"Ollie Watkins": { eye: [0.55, 0.280, 2.15], hair: [0.50, 0.110, 1.75] },
	Rodrygo: { eye: [0.44, 0.210, 2.25], hair: [0.44, 0.115, 1.90] },
	"Christian Pulisic": { eye: [0.49, 0.315, 2.10], hair: [0.52, 0.125, 1.75] },
	"Manuel Neuer": { eye: [0.45, 0.250, 2.20], hair: [0.44, 0.115, 1.85] },
	"Steven Gerrard": { eye: [0.53, 0.350, 2.05], hair: [0.51, 0.130, 1.75] },
	"Frank Lampard": { eye: [0.51, 0.410, 2.00], hair: [0.52, 0.150, 1.75] },
	"Sergio Ramos": { eye: [0.48, 0.315, 2.05], hair: [0.49, 0.100, 1.75] },
	"Gareth Bale": { eye: [0.43, 0.265, 2.20], hair: [0.44, 0.105, 1.85] },
	"Robin van Persie": { eye: [0.45, 0.255, 2.15], hair: [0.48, 0.085, 1.75] },
	"Petr Cech": { eye: [0.41, 0.295, 2.15], hair: null },
	"Marco van Basten": { eye: [0.49, 0.440, 2.00], hair: null },
	"Dennis Bergkamp": { eye: [0.49, 0.345, 2.05], hair: null },
	"Luis Suarez": { eye: [0.55, 0.320, 2.10], hair: [0.49, 0.115, 1.75] },
	"Eden Hazard": { eye: [0.44, 0.365, 2.05], hair: [0.51, 0.115, 1.75] },
	"Warren Zaire-Emery": { eye: [0.60, 0.245, 2.20], hair: [0.52, 0.075, 1.80] },
	"Morgan Rogers": { eye: [0.49, 0.255, 2.15], hair: [0.49, 0.095, 1.80] },
	"Dominik Szoboszlai": { eye: [0.51, 0.290, 2.20], hair: [0.51, 0.125, 1.80] },
	"Ryan Gravenberch": { eye: [0.48, 0.260, 2.20], hair: [0.50, 0.075, 1.85] },
	"Marcus Rashford": { eye: [0.39, 0.250, 2.20], hair: [0.43, 0.105, 1.85] },
	"Kobbie Mainoo": { eye: [0.52, 0.265, 2.15], hair: [0.49, 0.125, 1.80] },
	"Marc Guehi": { eye: [0.50, 0.325, 2.15], hair: [0.50, 0.115, 1.80] },
	"Jeremy Doku": { eye: [0.52, 0.295, 2.05], hair: [0.51, 0.130, 1.70] },
	"Omar Marmoush": { eye: [0.40, 0.305, 2.15], hair: [0.45, 0.115, 1.80] },
	"Dean Huijsen": { eye: [0.42, 0.295, 2.05], hair: [0.51, 0.135, 1.75] },
	"Anthony Gordon": { eye: [0.54, 0.245, 2.15], hair: [0.47, 0.095, 1.75] },
	"Alan Shearer": { eye: [0.49, 0.265, 2.15], hair: null },
	"Eric Cantona": { eye: [0.47, 0.390, 2.00], hair: [0.50, 0.135, 1.65] },
	"Frank Rijkaard": { eye: [0.39, 0.470, 2.00], hair: [0.49, 0.175, 1.65] },
	"Gabriel Batistuta": { eye: [0.62, 0.295, 2.15], hair: [0.51, 0.115, 1.80] },
	"Ryan Giggs": { eye: [0.47, 0.265, 2.10], hair: [0.47, 0.125, 1.80] },
	"Ashley Cole": { eye: [0.42, 0.295, 2.10], hair: null },
	"Jaap Stam": { eye: [0.39, 0.285, 2.15], hair: null },
	Pepe: { eye: [0.50, 0.335, 2.10], hair: [0.50, 0.090, 1.75] },
	"Ilkay Gundogan": { eye: [0.48, 0.415, 2.00], hair: [0.51, 0.115, 1.65] },
	"Tijjani Reijnders": { eye: [0.50, 0.285, 2.15], hair: null },
	"Martin Zubimendi": { eye: [0.50, 0.295, 2.15], hair: [0.51, 0.140, 1.80] }
};
export const VERIFIED_PLAYERS: Player[] = [
	buildPlayer("Kylian Mbappe", "France", "Forward", "Real Madrid", 10, 94, false, ["PSG", "Real Madrid"], "2018 FIFA World Cup winner and all-time top scorer for PSG before joining Real Madrid.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Kylian_Mbappe_France_v_Senegal_16_June_2026-391_%28cropped%29.jpg/500px-Kylian_Mbappe_France_v_Senegal_16_June_2026-391_%28cropped%29.jpg"),
	buildPlayer("Erling Haaland", "Norway", "Striker", "Manchester City", 9, 94, false, ["Borussia Dortmund", "Manchester City"], "Prolific Norwegian striker who broke the Premier League single-season scoring record with 36 goals.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Erling_Braut_Haaland_Norway.jpg/500px-Erling_Braut_Haaland_Norway.jpg"),
	buildPlayer("Lionel Messi", "Argentina", "Forward", "Inter Miami", 10, 93, false, [
		"Barcelona",
		"PSG",
		"Inter Miami"
	], "Eight-time Ballon d'Or winner and 2022 World Cup champion with Argentina.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Leo_Messi_Argentina_v_Egypt_7_July_2026-1.jpg/500px-Leo_Messi_Argentina_v_Egypt_7_July_2026-1.jpg"),
	buildPlayer("Neymar Jr", "Brazil", "Forward", "Santos", 10, 88, false, [
		"Santos",
		"Barcelona",
		"PSG",
		"Al Hilal"
	], "Brazil's all-time leading men's goalscorer who rose to fame and returned to Santos.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Neymar_Junior_Brazil_V_Morocco_13_June_2026-40.jpg/500px-Neymar_Junior_Brazil_V_Morocco_13_June_2026-40.jpg"),
	buildPlayer("Lamine Yamal", "Spain", "Right Winger", "Barcelona", 10, 91, false, ["Barcelona"], "Record-breaking Spanish prodigy who starred in Spain's UEFA Euro 2024 triumph.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Lamine_Yamal_France_v_Spain_7.24.26-142.jpg/500px-Lamine_Yamal_France_v_Spain_7.24.26-142.jpg"),
	buildPlayer("Cristiano Ronaldo", "Portugal", "Forward", "Al Nassr", 7, 90, false, [
		"Manchester United",
		"Real Madrid",
		"Juventus",
		"Al Nassr"
	], "Five-time Ballon d'Or winner and all-time top goalscorer in men's international and Champions League history.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Cristiano_Ronaldo_Croatia_v_Portugal_2_July_2026-075_%28cropped%29.jpg/500px-Cristiano_Ronaldo_Croatia_v_Portugal_2_July_2026-075_%28cropped%29.jpg"),
	buildPlayer("Vinicius Junior", "Brazil", "Left Winger", "Real Madrid", 7, 92, false, ["Real Madrid"], "Explosive Brazilian winger and two-time UEFA Champions League winner with Real Madrid.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Vin%C3%ADcius_J%C3%BAnior_Brazil_V_Morocco_13_June_2026-207_%28cropped%29.jpg/500px-Vin%C3%ADcius_J%C3%BAnior_Brazil_V_Morocco_13_June_2026-207_%28cropped%29.jpg"),
	buildPlayer("Jude Bellingham", "England", "Midfielder", "Real Madrid", 5, 91, false, ["Borussia Dortmund", "Real Madrid"], "Dynamic English midfielder named La Liga Player of the Season in his debut campaign at Real Madrid.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Jude_Bellingham_England_v_Ghana_23_June_2026-061_%28cropped%29.jpg/500px-Jude_Bellingham_England_v_Ghana_23_June_2026-061_%28cropped%29.jpg"),
	buildPlayer("Bukayo Saka", "England", "Right Winger", "Arsenal", 7, 89, false, ["Arsenal"], "Arsenal academy graduate and key playmaker for both club and England.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Bukayo_Saka_England_v_Ghana_23_June_2026-057_%28cropped%29.jpg/500px-Bukayo_Saka_England_v_Ghana_23_June_2026-057_%28cropped%29.jpg"),
	buildPlayer("Harry Kane", "England", "Striker", "Bayern Munich", 9, 91, false, ["Tottenham", "Bayern Munich"], "England's all-time top scorer and European Golden Shoe winner at Bayern Munich.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Harry_Kane_England_v_Ghana_23_June_2026-219_%28cropped%29.jpg/500px-Harry_Kane_England_v_Ghana_23_June_2026-219_%28cropped%29.jpg"),
	buildPlayer("Mohamed Salah", "Egypt", "Right Winger", "Trabzonspor", 10, 88, false, [
		"Chelsea",
		"Roma",
		"Liverpool",
		"Trabzonspor"
	], "Egyptian legend and multi-time Premier League Golden Boot winner.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Mohamed_Salah_Argentina_v_Egypt_7_July_2026-163_%28cropped%29.jpg/500px-Mohamed_Salah_Argentina_v_Egypt_7_July_2026-163_%28cropped%29.jpg"),
	buildPlayer("Robert Lewandowski", "Poland", "Striker", "Chicago Fire", 9, 87, false, [
		"Borussia Dortmund",
		"Bayern Munich",
		"Barcelona",
		"Chicago Fire"
	], "Clinical Polish striker with over 100 Champions League goals.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Robert_Lewandowski_NYCFC_v_Chicago_25_July_2026-383.jpg/500px-Robert_Lewandowski_NYCFC_v_Chicago_25_July_2026-383.jpg"),
	buildPlayer("Kevin De Bruyne", "Belgium", "Midfielder", "Napoli", 11, 89, false, [
		"Chelsea",
		"Manchester City",
		"Napoli"
	], "Master Belgian playmaker who won six Premier League titles before moving to Napoli.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Kevin_De_Bruyne_USMNT_v_Belgium_Mar_28_2026-64_%28cropped%29.jpg/500px-Kevin_De_Bruyne_USMNT_v_Belgium_Mar_28_2026-64_%28cropped%29.jpg"),
	buildPlayer("Phil Foden", "England", "Midfielder", "Manchester City", 47, 88, false, ["Manchester City"], "2023-24 Premier League Player of the Season developed in Manchester City's academy.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/2023-10-04_Fu%C3%9Fball%2C_M%C3%A4nner%2C_UEFA_Champions_League%2C_RB_Leipzig_-_Manchester_City_FC_1DX_2613%2C_Phil_Foden.jpg/500px-2023-10-04_Fu%C3%9Fball%2C_M%C3%A4nner%2C_UEFA_Champions_League%2C_RB_Leipzig_-_Manchester_City_FC_1DX_2613%2C_Phil_Foden.jpg"),
	buildPlayer("Bruno Fernandes", "Portugal", "Midfielder", "Manchester United", 8, 88, false, ["Sporting CP", "Manchester United"], "Creative Portuguese midfielder and captain of Manchester United.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Bruno_Fernandes_USMNT_v_Portugal_Mar_31_2026-27_%28cropped%29.jpg/500px-Bruno_Fernandes_USMNT_v_Portugal_Mar_31_2026-27_%28cropped%29.jpg"),
	buildPlayer("Cole Palmer", "England", "Attacking Midfielder", "Chelsea", 10, 88, false, ["Manchester City", "Chelsea"], "Composed English playmaker named PFA Young Player of the Year at Chelsea.", "https://upload.wikimedia.org/wikipedia/commons/f/fb/Cole_Palmer_2025_FIFA_Club_World_Cup_Final.jpg"),
	buildPlayer("Rodri", "Spain", "Defensive Midfielder", "Barcelona", 16, 92, false, [
		"Atletico Madrid",
		"Manchester City",
		"Barcelona"
	], "2024 Ballon d'Or winner anchoring midfield at the highest level.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Rodri_Argentina_v_Spain_19_July_2026-187_%28cropped%29.jpg/500px-Rodri_Argentina_v_Spain_19_July_2026-187_%28cropped%29.jpg"),
	buildPlayer("Son Heung-min", "South Korea", "Forward", "LAFC", 7, 86, false, [
		"Bayer Leverkusen",
		"Tottenham",
		"LAFC"
	], "South Korean icon and Premier League Golden Boot winner.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Son_Heung-min_NYCFC_v_LAFC_17_October_2026-057.jpg/500px-Son_Heung-min_NYCFC_v_LAFC_17_October_2026-057.jpg"),
	buildPlayer("Virgil van Dijk", "Netherlands", "Defender", "Liverpool", 4, 89, false, ["Liverpool"], "Commanding Dutch centre-back, Liverpool captain, and UEFA Champions League winner.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/20160604_AUT_NED_8876_%28cropped%29.jpg/500px-20160604_AUT_NED_8876_%28cropped%29.jpg"),
	buildPlayer("Trent Alexander-Arnold", "England", "Defender", "Real Madrid", 12, 87, false, ["Liverpool", "Real Madrid"], "Playmaking right-back famous for pinpoint passing range and set-piece delivery.", "https://upload.wikimedia.org/wikipedia/commons/5/5d/Trent_Alexander-Arnold_2018_%28cropped%29.jpg"),
	buildPlayer("Antoine Griezmann", "France", "Forward", "Orlando City", 7, 85, false, [
		"Atletico Madrid",
		"Barcelona",
		"Orlando City"
	], "2018 World Cup winner and Atletico Madrid's all-time scorer.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/FRA-ARG_%2810%29_%28cropped%29.jpg/500px-FRA-ARG_%2810%29_%28cropped%29.jpg"),
	buildPlayer("Pedri", "Spain", "Midfielder", "Barcelona", 8, 90, false, ["Barcelona"], "Golden Boy winner known for effortless close control and vision in Barcelona's midfield.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Pedri_France_v_Spain_7.24.26-245.jpg/500px-Pedri_France_v_Spain_7.24.26-245.jpg"),
	buildPlayer("Gavi", "Spain", "Midfielder", "Barcelona", 6, 85, false, ["Barcelona"], "Tenacious Spanish central midfielder and La Masia standout for Barcelona.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Gavi_Argentina_v_Spain_19_July_2026-013.jpg/500px-Gavi_Argentina_v_Spain_19_July_2026-013.jpg"),
	buildPlayer("Raphinha", "Brazil", "Forward", "Barcelona", 11, 88, false, ["Sporting CP", "Barcelona"], "Energetic Brazilian winger and leader at FC Barcelona.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Raphinha_Brazil_V_Morocco_13_June_2026-133_%28cropped%29.jpg/500px-Raphinha_Brazil_V_Morocco_13_June_2026-133_%28cropped%29.jpg"),
	buildPlayer("Frenkie de Jong", "Netherlands", "Midfielder", "Barcelona", 21, 86, false, ["Ajax", "Barcelona"], "Ball-carrying Dutch midfielder who rose to prominence at Ajax before joining Barcelona.", "https://upload.wikimedia.org/wikipedia/commons/4/42/%D0%9C%D0%B0%D1%82%D1%87_%C2%AB%D0%94%D0%B8%D0%BD%D0%B0%D0%BC%D0%BE%C2%BB_-_%C2%AB%D0%91%D0%B0%D1%80%D1%81%D0%B5%D0%BB%D0%BE%D0%BD%D0%B0%C2%BB_0-1._2_%D0%BD%D0%BE%D1%8F%D0%B1%D1%80%D1%8F_2021_%D0%B3%D0%BE%D0%B4%D0%B0._II_%E2%80%94_1289671_%28cropped%29.jpg"),
	buildPlayer("Thibaut Courtois", "Belgium", "Goalkeeper", "Real Madrid", 1, 89, false, [
		"Atletico Madrid",
		"Chelsea",
		"Real Madrid"
	], "Towering Belgian goalkeeper and 2022 Champions League final Man of the Match.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Thibaut_Courtois_Belgium_v_USA_6_July_2026-076_%28cropped%29.jpg/500px-Thibaut_Courtois_Belgium_v_USA_6_July_2026-076_%28cropped%29.jpg"),
	buildPlayer("Federico Valverde", "Uruguay", "Midfielder", "Real Madrid", 8, 89, false, ["Real Madrid"], "Box-to-box Uruguayan powerhouse renowned for stamina and long-range strikes.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Federico_Valverde_2021_%28cropped%29.jpg/500px-Federico_Valverde_2021_%28cropped%29.jpg"),
	buildPlayer("Declan Rice", "England", "Midfielder", "Arsenal", 41, 88, false, ["West Ham", "Arsenal"], "Dominant English defensive midfielder and driving force in Arsenal's engine room.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Declan_Rice_England_v_Ghana_23_June_2026-150.jpg/500px-Declan_Rice_England_v_Ghana_23_June_2026-150.jpg"),
	buildPlayer("Martin Odegaard", "Norway", "Midfielder", "Arsenal", 8, 88, false, [
		"Real Madrid",
		"Real Sociedad",
		"Arsenal"
	], "Creative Norwegian captain orchestrating Arsenal's attacking play.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Martin_Odegaard_France_v_Norway_26_June_26-014.jpg/500px-Martin_Odegaard_France_v_Norway_26_June_26-014.jpg"),
	buildPlayer("William Saliba", "France", "Defender", "Arsenal", 2, 89, false, ["Arsenal"], "Composed French centre-back widely regarded among the world's elite defenders.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/William_Saliba_France_v_Paraguay_4_July_2026-183.jpg/500px-William_Saliba_France_v_Paraguay_4_July_2026-183.jpg"),
	buildPlayer("Alexander Isak", "Sweden", "Striker", "Liverpool", 9, 87, false, [
		"Borussia Dortmund",
		"Real Sociedad",
		"Newcastle United",
		"Liverpool"
	], "Tall, technical Swedish striker renowned for clinical finishing and link-up play.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Alexander_Isak_-_Sweden_-_Greece21_%28cropped%29.jpg/500px-Alexander_Isak_-_Sweden_-_Greece21_%28cropped%29.jpg"),
	buildPlayer("Lautaro Martinez", "Argentina", "Striker", "Inter Milan", 10, 89, false, ["Inter Milan"], "Inter Milan captain and 2024 Copa America Golden Boot winner with Argentina.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Lautaro_Martinez_Argentina_v_Spain_19_July_2026-049_%28cropped%29.jpg/500px-Lautaro_Martinez_Argentina_v_Spain_19_July_2026-049_%28cropped%29.jpg"),
	buildPlayer("Nicolo Barella", "Italy", "Midfielder", "Inter Milan", 23, 87, false, ["Inter Milan"], "Relentless Italian midfielder and UEFA Euro 2020 champion.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Nicol%C3%B2_Barella_in_2021_%28cropped_2%29.jpg/500px-Nicol%C3%B2_Barella_in_2021_%28cropped_2%29.jpg"),
	buildPlayer("Paulo Dybala", "Argentina", "Forward", "Roma", 21, 84, false, ["Juventus", "Roma"], "Silky left-footed Argentine forward and 2022 World Cup winner.", "https://upload.wikimedia.org/wikipedia/commons/b/b3/%D0%9C%D0%B0%D1%82%D1%87_%C2%AB%D0%94%D0%B8%D0%BD%D0%B0%D0%BC%D0%BE%C2%BB_-_%C2%AB%D0%AE%D0%B2%D0%B5%D0%BD%D1%82%D1%83%D1%81%C2%BB_0-2._20_%D0%BE%D0%BA%D1%82%D1%8F%D0%B1%D1%80%D1%8F_2020_%D0%B3%D0%BE%D0%B4%D0%B0_%E2%80%94_1153905_%28cropped%29.jpg"),
	buildPlayer("Rafael Leao", "Portugal", "Left Winger", "AC Milan", 10, 86, false, [
		"Sporting CP",
		"Lille",
		"AC Milan"
	], "2021-22 Serie A MVP who spearheaded AC Milan's Scudetto triumph.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Rafael_Leao_Croatia_v_Portugal_2_July_2026-187_%28cropped%29.jpg/500px-Rafael_Leao_Croatia_v_Portugal_2_July_2026-187_%28cropped%29.jpg"),
	buildPlayer("Ousmane Dembele", "France", "Forward", "PSG", 10, 89, false, [
		"Borussia Dortmund",
		"Barcelona",
		"PSG"
	], "Two-footed French winger and 2018 World Cup winner starring for Paris Saint-Germain.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Ousmane_Dembele_France_v_Senegal_16_June_2026-341_%28cropped%29.jpg/500px-Ousmane_Dembele_France_v_Senegal_16_June_2026-341_%28cropped%29.jpg"),
	buildPlayer("Achraf Hakimi", "Morocco", "Defender", "PSG", 2, 88, false, [
		"Real Madrid",
		"Borussia Dortmund",
		"Inter Milan",
		"PSG"
	], "Flying Moroccan right-back who helped Morocco reach the 2022 World Cup semi-finals.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Achraf_Hakimi_Morocco_v_Norway_7_June_2026-32.jpg/500px-Achraf_Hakimi_Morocco_v_Norway_7_June_2026-32.jpg"),
	buildPlayer("Khvicha Kvaratskhelia", "Georgia", "Left Winger", "PSG", 7, 87, false, ["Napoli", "PSG"], "Georgian dribbler named Serie A MVP in Napoli's 2023 title run before joining PSG.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Kvaratskhelia_asse_psg_2425.png/500px-Kvaratskhelia_asse_psg_2425.png"),
	buildPlayer("Jamal Musiala", "Germany", "Attacking Midfielder", "Bayern Munich", 10, 90, false, ["Bayern Munich"], "Silky German playmaker and Euro 2024 Golden Boot co-winner.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Jamal_Musiala_Ecuador_v_Germany_25_June_2026-174_%28cropped%29.jpg/500px-Jamal_Musiala_Ecuador_v_Germany_25_June_2026-174_%28cropped%29.jpg"),
	buildPlayer("Bernardo Silva", "Portugal", "Midfielder", "Real Madrid", 20, 88, false, [
		"Benfica",
		"Monaco",
		"Manchester City",
		"Real Madrid"
	], "Portuguese technician and multi-time Premier League champion.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Bernardo_Silva_Croatia_v_Portugal_2_July_2026-238.jpg/500px-Bernardo_Silva_Croatia_v_Portugal_2_July_2026-238.jpg"),
	buildPlayer("Florian Wirtz", "Germany", "Attacking Midfielder", "Liverpool", 7, 89, false, ["Bayer Leverkusen", "Liverpool"], "German playmaker who inspired Bayer Leverkusen's unbeaten 2023-24 Bundesliga title.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Florian_Wirtz_Ecuador_v_Germany_25_June_2026-181_%28cropped%29.jpg/500px-Florian_Wirtz_Ecuador_v_Germany_25_June_2026-181_%28cropped%29.jpg"),
	buildPlayer("Viktor Gyokeres", "Sweden", "Striker", "Arsenal", 14, 87, false, ["Sporting CP", "Arsenal"], "Powerful Swedish striker who topped Europe's scoring charts at Sporting CP.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Viktor_Gyokeres_France_v_Sweden_6.30.26-123_%28cropped%29.jpg/500px-Viktor_Gyokeres_France_v_Sweden_6.30.26-123_%28cropped%29.jpg"),
	buildPlayer("Victor Osimhen", "Nigeria", "Striker", "Galatasaray", 45, 87, false, [
		"Lille",
		"Napoli",
		"Galatasaray"
	], "African Footballer of the Year who led Napoli to their first Scudetto in 33 years.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Victor-osimhen-nigeria-2024-3-4.jpg/500px-Victor-osimhen-nigeria-2024-3-4.jpg"),
	buildPlayer("Julian Alvarez", "Argentina", "Forward", "Atletico Madrid", 19, 88, false, ["Manchester City", "Atletico Madrid"], "Tireless Argentine forward who won the World Cup, Copa America, and Champions League.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Julian_Alvarez_Argentina_v_Spain_19_July_2026-052_%28cropped%29.jpg/500px-Julian_Alvarez_Argentina_v_Spain_19_July_2026-052_%28cropped%29.jpg"),
	buildPlayer("Alexis Mac Allister", "Argentina", "Midfielder", "Liverpool", 10, 86, false, ["Brighton", "Liverpool"], "Intelligent Argentine central midfielder and 2022 World Cup champion.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Alexis_Mac_Allister_Argentina_v_Spain_19_July_2026-162_%28cropped%29.jpg/500px-Alexis_Mac_Allister_Argentina_v_Spain_19_July_2026-162_%28cropped%29.jpg"),
	buildPlayer("Enzo Fernandez", "Argentina", "Midfielder", "Manchester City", 17, 87, false, [
		"Benfica",
		"Chelsea",
		"Manchester City"
	], "2022 World Cup Young Player of the Tournament.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Enzo_Fernandez_Argentina_v_Spain_19_July_2026-050_%28cropped%29.jpg/500px-Enzo_Fernandez_Argentina_v_Spain_19_July_2026-050_%28cropped%29.jpg"),
	buildPlayer("Emiliano Martinez", "Argentina", "Goalkeeper", "Chelsea", 1, 87, false, [
		"Arsenal",
		"Aston Villa",
		"Chelsea"
	], "Two-time Yashin Trophy winner and World Cup penalty-shootout hero.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Emiliano_Martinez_Argentina_v_Spain_19_July_2026-269.jpg/500px-Emiliano_Martinez_Argentina_v_Spain_19_July_2026-269.jpg"),
	buildPlayer("Alisson Becker", "Brazil", "Goalkeeper", "Liverpool", 1, 88, false, ["Roma", "Liverpool"], "Brazilian shot-stopper who won the Premier League, Champions League, and Yashin Trophy.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Alisson_Becker_Brazil_V_Morocco_13_June_2026-117_%28cropped%29.jpg/500px-Alisson_Becker_Brazil_V_Morocco_13_June_2026-117_%28cropped%29.jpg"),
	buildPlayer("Gianluigi Donnarumma", "Italy", "Goalkeeper", "Manchester City", 1, 89, false, [
		"AC Milan",
		"PSG",
		"Manchester City"
	], "Euro 2020 Player of the Tournament and Italian goalkeeper starring for Manchester City.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Norway_Italy_-_June_2025_A_17_%28Gianluigi_Donnarumma%29.jpg/500px-Norway_Italy_-_June_2025_A_17_%28Gianluigi_Donnarumma%29.jpg"),
	buildPlayer("Jan Oblak", "Slovenia", "Goalkeeper", "Atletico Madrid", 13, 87, false, ["Benfica", "Atletico Madrid"], "Long-serving Slovenian goalkeeper with five Zamora Trophies in La Liga.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/Jan_Oblak_2019.jpg/500px-Jan_Oblak_2019.jpg"),
	buildPlayer("Marquinhos", "Brazil", "Defender", "PSG", 5, 86, false, ["Roma", "PSG"], "Paris Saint-Germain's all-time appearance leader and longtime captain.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Marquinhos_Brazil_V_Morocco_13_June_2026-153_%28cropped%29.jpg/500px-Marquinhos_Brazil_V_Morocco_13_June_2026-153_%28cropped%29.jpg"),
	buildPlayer("Ruben Dias", "Portugal", "Defender", "Manchester City", 3, 87, false, ["Benfica", "Manchester City"], "FWA Footballer of the Year in his debut Premier League campaign at Manchester City.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Ruben_Dias_Croatia_v_Portugal_2_July_2026-228_%28cropped%29.jpg/500px-Ruben_Dias_Croatia_v_Portugal_2_July_2026-228_%28cropped%29.jpg"),
	buildPlayer("Josko Gvardiol", "Croatia", "Defender", "Manchester City", 24, 85, false, ["RB Leipzig", "Manchester City"], "Versatile Croatian defender who starred at the 2022 World Cup.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Josko_Gvardiol_Croatia_v_Portugal_2_July_2026-262.jpg/500px-Josko_Gvardiol_Croatia_v_Portugal_2_July_2026-262.jpg"),
	buildPlayer("Theo Hernandez", "France", "Defender", "Al Hilal", 19, 85, false, [
		"Real Madrid",
		"AC Milan",
		"Al Hilal"
	], "Flying French left-back starring in the Saudi Pro League.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Theo_Hernandez_France_v_Sweden_6.30.26-245.jpg/500px-Theo_Hernandez_France_v_Sweden_6.30.26-245.jpg"),
	buildPlayer("Alessandro Bastoni", "Italy", "Defender", "Inter Milan", 95, 87, false, ["Inter Milan"], "Ball-playing Italian centre-back and cornerstone of Inter Milan's defense.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Norway_Italy_-_June_2025_A_36_%28cropped%29.jpg/500px-Norway_Italy_-_June_2025_A_36_%28cropped%29.jpg"),
	buildPlayer("Eduardo Camavinga", "France", "Midfielder", "Real Madrid", 6, 84, false, ["Real Madrid"], "Athletic French midfielder with two Champions League titles early in his career.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Ofrenda_de_la_Liga_y_la_Champions-13-L.Mill%C3%A1n_%2852109790215%29_%28cropped%29.jpg/500px-Ofrenda_de_la_Liga_y_la_Champions-13-L.Mill%C3%A1n_%2852109790215%29_%28cropped%29.jpg"),
	buildPlayer("Aurelien Tchouameni", "France", "Defensive Midfielder", "Real Madrid", 14, 85, false, ["Monaco", "Real Madrid"], "Powerful French holding midfielder for Real Madrid and Les Bleus.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Aurelien_Tchouameni_France_v_Senegal_16_June_2026-447_%28cropped%29.jpg/500px-Aurelien_Tchouameni_France_v_Senegal_16_June_2026-447_%28cropped%29.jpg"),
	buildPlayer("Nico Williams", "Spain", "Left Winger", "Athletic Bilbao", 10, 85, false, ["Athletic Bilbao"], "Electric Spanish winger who scored in Spain's UEFA Euro 2024 final victory.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Nico_Williams_Argentina_v_Spain_19_July_2026-196_%28cropped%29.jpg/500px-Nico_Williams_Argentina_v_Spain_19_July_2026-196_%28cropped%29.jpg"),
	buildPlayer("Dani Olmo", "Spain", "Attacking Midfielder", "Barcelona", 20, 84, false, ["RB Leipzig", "Barcelona"], "Technical Spanish playmaker and Euro 2024 Golden Boot co-winner.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/Dani_Olmo_France_v_Spain_7.24.26-176_%28cropped%29.jpg/500px-Dani_Olmo_France_v_Spain_7.24.26-176_%28cropped%29.jpg"),
	buildPlayer("Pau Cubarsi", "Spain", "Defender", "Barcelona", 5, 82, false, ["Barcelona"], "Composed teenage La Masia centre-back and Olympic gold medalist with Spain.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Pau_Cubarsi_Argentina_v_Spain_19_July_2026-181_%28cropped%29.jpg/500px-Pau_Cubarsi_Argentina_v_Spain_19_July_2026-181_%28cropped%29.jpg"),
	buildPlayer("Joshua Kimmich", "Germany", "Midfielder", "Bayern Munich", 6, 88, false, ["Bayern Munich"], "Versatile German international equally adept at right-back and defensive midfield.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Joshua_Kimmich_Ecuador_v_Germany_25_June_2026-149.jpg/500px-Joshua_Kimmich_Ecuador_v_Germany_25_June_2026-149.jpg"),
	buildPlayer("Alphonso Davies", "Canada", "Defender", "Bayern Munich", 19, 84, false, ["Bayern Munich"], "Canadian speedster who scored Canada's first-ever men's World Cup goal.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Alphonso_Davies_Canada_v_Qatar_18_June_2026-007_%28cropped%29.jpg/500px-Alphonso_Davies_Canada_v_Qatar_18_June_2026-007_%28cropped%29.jpg"),
	buildPlayer("Michael Olise", "France", "Right Winger", "Bayern Munich", 17, 85, false, ["Crystal Palace", "Bayern Munich"], "Silky left-footed French winger shining at Bayern Munich.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Michael_Olise_France_v_Senegal_16_June_2026-307_%28cropped%29.jpg/500px-Michael_Olise_France_v_Senegal_16_June_2026-307_%28cropped%29.jpg"),
	buildPlayer("Bradley Barcola", "France", "Left Winger", "Liverpool", 29, 86, false, [
		"Lyon",
		"PSG",
		"Liverpool"
	], "Pacey French winger known for incisive runs and 1v1 dribbling.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Bradley_Barcola_France_v_Spain_7.24.26-112_%28cropped%29.jpg/500px-Bradley_Barcola_France_v_Spain_7.24.26-112_%28cropped%29.jpg"),
	buildPlayer("Vitinha", "Portugal", "Midfielder", "PSG", 17, 87, false, [
		"Porto",
		"Wolves",
		"PSG"
	], "Tempo-setting Portuguese midfielder central to PSG's European campaigns.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Vitinha_Croatia_v_Portugal_2_July_2026-183.jpg/500px-Vitinha_Croatia_v_Portugal_2_July_2026-183.jpg"),
	buildPlayer("Joao Neves", "Portugal", "Midfielder", "PSG", 87, 84, false, ["Benfica", "PSG"], "Tenacious Portuguese midfielder who broke through at Benfica before signing for PSG.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Joao_Neves_Croatia_v_Portugal_2_July_2026-102_%28cropped%29.jpg/500px-Joao_Neves_Croatia_v_Portugal_2_July_2026-102_%28cropped%29.jpg"),
	buildPlayer("Bruno Guimaraes", "Brazil", "Midfielder", "Arsenal", 39, 86, false, [
		"Lyon",
		"Newcastle United",
		"Arsenal"
	], "Dynamic Brazilian midfielder known for progressive passing and tenacity.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Bruno_Guimaraes_Brazil_V_Morocco_13_June_2026-78_%28cropped%29.jpg/500px-Bruno_Guimaraes_Brazil_V_Morocco_13_June_2026-78_%28cropped%29.jpg"),
	buildPlayer("Ollie Watkins", "England", "Striker", "Al Hilal", 11, 82, false, [
		"Brentford",
		"Aston Villa",
		"Al Hilal"
	], "Clinical English striker and Euro 2024 semi-final hero.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Ollie_Watkins_England_v_Ghana_23_June_2026-035.jpg/500px-Ollie_Watkins_England_v_Ghana_23_June_2026-035.jpg"),
	buildPlayer("Rodrygo", "Brazil", "Right Winger", "Real Madrid", 11, 85, false, ["Santos", "Real Madrid"], "Clutch Brazilian forward famous for decisive UEFA Champions League knockout goals.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Rodrygo_2023_%28cropped%29.jpg/500px-Rodrygo_2023_%28cropped%29.jpg"),
	buildPlayer("Christian Pulisic", "United States", "Forward", "AC Milan", 11, 83, false, [
		"Borussia Dortmund",
		"Chelsea",
		"AC Milan"
	], "USMNT star and UEFA Champions League winner shining for AC Milan.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Christian_Pulisic_USMNT_v_Belgium_Mar_28_2026-73_%28cropped%29.jpg/500px-Christian_Pulisic_USMNT_v_Belgium_Mar_28_2026-73_%28cropped%29.jpg"),
	buildPlayer("Luka Modric", "Croatia", "Midfielder", "AC Milan", 14, 85, false, [
		"Tottenham",
		"Real Madrid",
		"AC Milan"
	], "2018 Ballon d'Or winner and six-time Champions League champion.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Luka_Modric_Croatia_v_Portugal_2_July_2026-055.jpg/500px-Luka_Modric_Croatia_v_Portugal_2_July_2026-055.jpg"),
	buildPlayer("Karim Benzema", "France", "Striker", "Al Hilal", 90, 84, false, [
		"Lyon",
		"Real Madrid",
		"Al-Ittihad",
		"Al Hilal"
	], "2022 Ballon d'Or winner and French striking icon.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Karim_Benzema_vs._FC_Schalke_04_%2816647992937%29.jpg/500px-Karim_Benzema_vs._FC_Schalke_04_%2816647992937%29.jpg"),
	buildPlayer("Manuel Neuer", "Germany", "Goalkeeper", "Bayern Munich", 1, 85, false, ["Bayern Munich"], "2014 World Cup winner who revolutionized the modern sweeper-keeper role.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Manuel_Neuer_Ecuador_v_Germany_25_June_2026-148.jpg/500px-Manuel_Neuer_Ecuador_v_Germany_25_June_2026-148.jpg"),
	buildPlayer("Toni Kroos", "Germany", "Midfielder", "Real Madrid", 8, 91, true, [
		"Bayer Leverkusen",
		"Bayern Munich",
		"Real Madrid"
	], "Six-time Champions League winner and 2014 World Cup champion known for surgical passing.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Toni_Kroos_Real_Madrid_2021.jpg/500px-Toni_Kroos_Real_Madrid_2021.jpg"),
	buildPlayer("Pele", "Brazil", "Forward", "Santos", 10, 97, true, ["Santos"], "The only player in history to win three FIFA World Cups (1958, 1962, 1970).", "https://upload.wikimedia.org/wikipedia/commons/5/5e/Pele_con_brasil_%28cropped%29.jpg"),
	buildPlayer("Diego Maradona", "Argentina", "Attacking Midfielder", "Napoli", 10, 97, true, [
		"Boca Juniors",
		"Barcelona",
		"Napoli",
		"Sevilla"
	], "1986 World Cup icon who inspired Napoli to their first two Serie A titles.", "https://upload.wikimedia.org/wikipedia/commons/4/48/Argentina_celebrando_copa_%28cropped%29.jpg"),
	buildPlayer("Zinedine Zidane", "France", "Attacking Midfielder", "Real Madrid", 5, 95, true, ["Juventus", "Real Madrid"], "1998 Ballon d'Or winner and World Cup champion famed for elegance and big-game volleys.", "https://upload.wikimedia.org/wikipedia/commons/f/f3/Zinedine_Zidane_by_Tasnim_03.jpg"),
	buildPlayer("Ronaldinho", "Brazil", "Forward", "Barcelona", 10, 94, true, [
		"PSG",
		"Barcelona",
		"AC Milan",
		"Flamengo"
	], "2005 Ballon d'Or winner whose joyful flair defined an era at FC Barcelona.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/2019_-_Press_conferences_-_Day_1_ENX_6950_%2849019873887%29_%28cropped%29.jpg/500px-2019_-_Press_conferences_-_Day_1_ENX_6950_%2849019873887%29_%28cropped%29.jpg"),
	buildPlayer("Ronaldo Nazario", "Brazil", "Striker", "Inter Milan", 9, 95, true, [
		"PSV",
		"Barcelona",
		"Inter Milan",
		"Real Madrid",
		"AC Milan"
	], "Two-time Ballon d'Or and World Cup winner nicknamed O Fenomeno.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/12.12.2025_%E2%80%93_Cerim%C3%B4nia_de_lan%C3%A7amento_do_SBT_News_-_54980664160_%28cropped2%29.jpg/500px-12.12.2025_%E2%80%93_Cerim%C3%B4nia_de_lan%C3%A7amento_do_SBT_News_-_54980664160_%28cropped2%29.jpg"),
	buildPlayer("Johan Cruyff", "Netherlands", "Forward", "Ajax", 14, 95, true, [
		"Ajax",
		"Barcelona",
		"Feyenoord"
	], "Three-time Ballon d'Or winner and pioneer of Total Football with Ajax and the Netherlands.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Johan_Cruijff_%281974%29.jpg/500px-Johan_Cruijff_%281974%29.jpg"),
	buildPlayer("Thierry Henry", "France", "Striker", "Arsenal", 14, 93, true, [
		"Monaco",
		"Juventus",
		"Arsenal",
		"Barcelona"
	], "Arsenal's all-time top goalscorer and centerpiece of the unbeaten 2003-04 Invincibles.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Thierry_Henry_%2851649035951%29_%28cropped%29.jpg/500px-Thierry_Henry_%2851649035951%29_%28cropped%29.jpg"),
	buildPlayer("Paolo Maldini", "Italy", "Defender", "AC Milan", 3, 94, true, ["AC Milan"], "One-club AC Milan icon who won five European Cups / Champions League titles.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Paolo_Maldini_AC_Milan_Technical_director_2018.jpg/500px-Paolo_Maldini_AC_Milan_Technical_director_2018.jpg"),
	buildPlayer("Andrea Pirlo", "Italy", "Midfielder", "AC Milan", 21, 92, true, [
		"Inter Milan",
		"AC Milan",
		"Juventus"
	], "World Cup-winning deep-lying playmaker celebrated for composure and free kicks.", "https://upload.wikimedia.org/wikipedia/commons/6/6e/20150616_-_Portugal_-_Italie_-_Gen%C3%A8ve_-_Andrea_Pirlo_%28cropped%29.jpg"),
	buildPlayer("Xavi Hernandez", "Spain", "Midfielder", "Barcelona", 6, 93, true, ["Barcelona"], "Midfield metronome of Spain's golden era and Barcelona's tiki-taka dynasty.", "https://upload.wikimedia.org/wikipedia/commons/1/1f/Xavi%2C_Persepolis_vs._Al_Sadd%2C_20190520_02_%28cropped%29.jpg"),
	buildPlayer("Andres Iniesta", "Spain", "Midfielder", "Barcelona", 8, 93, true, ["Barcelona"], "Scored Spain's 2010 World Cup-winning goal and won nine La Liga titles with Barcelona.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Andr%C3%A9s_Iniesta_Argentina_v_Spain_19_July_2026-034_%28cropped%29.jpg/500px-Andr%C3%A9s_Iniesta_Argentina_v_Spain_19_July_2026-034_%28cropped%29.jpg"),
	buildPlayer("David Beckham", "England", "Midfielder", "Manchester United", 7, 89, true, [
		"Manchester United",
		"Real Madrid",
		"LA Galaxy",
		"AC Milan",
		"PSG"
	], "Global football icon famous for bending free kicks and crossing precision.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/David_Beckham_UNICEF_%28cropped2%29.jpg/500px-David_Beckham_UNICEF_%28cropped2%29.jpg"),
	buildPlayer("Kaka", "Brazil", "Attacking Midfielder", "AC Milan", 22, 91, true, [
		"AC Milan",
		"Real Madrid",
		"Orlando City"
	], "2007 Ballon d'Or winner who led AC Milan to Champions League glory.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Kak%C3%A1_visited_Stadium_St._Petersburg.jpg/500px-Kak%C3%A1_visited_Stadium_St._Petersburg.jpg"),
	buildPlayer("Steven Gerrard", "England", "Midfielder", "Liverpool", 8, 90, true, ["Liverpool", "LA Galaxy"], "Inspirational Liverpool captain who engineered the 2005 Miracle of Istanbul.", "https://upload.wikimedia.org/wikipedia/commons/d/d5/Steven_Gerrard_2018.jpg"),
	buildPlayer("Frank Lampard", "England", "Midfielder", "Chelsea", 8, 90, true, [
		"West Ham",
		"Chelsea",
		"Manchester City"
	], "Chelsea's all-time top goalscorer from central midfield with 211 goals.", "https://upload.wikimedia.org/wikipedia/commons/8/8c/Frank_Lampard_2019.jpg"),
	buildPlayer("Wayne Rooney", "England", "Forward", "Manchester United", 10, 90, true, ["Everton", "Manchester United"], "Manchester United's all-time leading scorer and five-time Premier League champion.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Wayne_Rooney_%2850121495731%29_%28cropped%29.jpg/500px-Wayne_Rooney_%2850121495731%29_%28cropped%29.jpg"),
	buildPlayer("Zlatan Ibrahimovic", "Sweden", "Striker", "AC Milan", 11, 91, true, [
		"Ajax",
		"Juventus",
		"Inter Milan",
		"Barcelona",
		"AC Milan",
		"PSG",
		"Manchester United",
		"LA Galaxy"
	], "Acrobatic Swedish striker who won league titles across four European countries.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Zlatan_Ibrahimovi%C4%87_nyc.jpg/500px-Zlatan_Ibrahimovi%C4%87_nyc.jpg"),
	buildPlayer("Gianluigi Buffon", "Italy", "Goalkeeper", "Juventus", 1, 93, true, ["Juventus", "PSG"], "2006 World Cup-winning goalkeeper with a record 10 Serie A titles at Juventus.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Norway_Italy_-_June_2025_A_44_%28Gianluigi_Buffon%29.jpg/500px-Norway_Italy_-_June_2025_A_44_%28Gianluigi_Buffon%29.jpg"),
	buildPlayer("Iker Casillas", "Spain", "Goalkeeper", "Real Madrid", 1, 92, true, ["Real Madrid", "Porto"], "Captained Spain to two Euros and a World Cup while winning three Champions Leagues.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Iker-Casillas-SportsTrade-2021-cropped.jpg/500px-Iker-Casillas-SportsTrade-2021-cropped.jpg"),
	buildPlayer("Didier Drogba", "Ivory Coast", "Striker", "Chelsea", 11, 89, true, [
		"Marseille",
		"Chelsea",
		"Galatasaray"
	], "Big-game Ivorian striker who scored the 2012 Champions League final equalizer and winning penalty.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Didier_Drogba_%282019%29_%28cropped2%29.jpg/500px-Didier_Drogba_%282019%29_%28cropped2%29.jpg"),
	buildPlayer("Sergio Ramos", "Spain", "Defender", "Real Madrid", 4, 91, true, [
		"Sevilla",
		"Real Madrid",
		"PSG"
	], "Four-time Champions League winner and Spain's most-capped player of all time.", "https://upload.wikimedia.org/wikipedia/commons/4/4b/Sergio_Ramos_Interview_2021_%28cropped%29.jpg"),
	buildPlayer("Marcelo", "Brazil", "Defender", "Real Madrid", 12, 89, true, ["Real Madrid"], "Decorated Brazilian left-back who won 25 trophies during his Real Madrid career.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Marcelo_Vieira_in_2022.jpg/500px-Marcelo_Vieira_in_2022.jpg"),
	buildPlayer("Gareth Bale", "Wales", "Right Winger", "Real Madrid", 11, 89, true, [
		"Tottenham",
		"Real Madrid",
		"LAFC"
	], "Welsh superstar who won five Champions Leagues and scored an iconic bicycle kick in the 2018 final.", "https://upload.wikimedia.org/wikipedia/commons/1/1e/2022_FIFA_World_Cup_United_States_1%E2%80%931_Wales_-_%2832%29_%28cropped%29.jpg"),
	buildPlayer("Arjen Robben", "Netherlands", "Right Winger", "Bayern Munich", 10, 90, true, [
		"PSV",
		"Chelsea",
		"Real Madrid",
		"Bayern Munich"
	], "Dutch winger famous for cutting inside on his left foot and scoring the 2013 UCL winner.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/2019147183036_2019-05-27_Fussball_1.FC_Kaiserslautern_vs_FC_Bayern_M%C3%BCnchen_-_Sven_-_1D_X_MK_II_-_0196_-_B70I8495_%28cropped%29.jpg/500px-2019147183036_2019-05-27_Fussball_1.FC_Kaiserslautern_vs_FC_Bayern_M%C3%BCnchen_-_Sven_-_1D_X_MK_II_-_0196_-_B70I8495_%28cropped%29.jpg"),
	buildPlayer("Franck Ribery", "France", "Left Winger", "Bayern Munich", 7, 89, true, [
		"Galatasaray",
		"Marseille",
		"Bayern Munich",
		"Fiorentina"
	], "2013 UEFA Best Player in Europe and key creator of Bayern Munich's treble team.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Franck_Ribery_2019_%28cropped%29.jpg/500px-Franck_Ribery_2019_%28cropped%29.jpg"),
	buildPlayer("Robin van Persie", "Netherlands", "Striker", "Arsenal", 10, 88, true, [
		"Feyenoord",
		"Arsenal",
		"Manchester United",
		"Fenerbahce"
	], "Two-time Premier League Golden Boot winner known for clinical left-footed volleys.", "https://upload.wikimedia.org/wikipedia/commons/6/65/Loco-Fener_%2810%29.jpg"),
	buildPlayer("Bastian Schweinsteiger", "Germany", "Midfielder", "Bayern Munich", 31, 88, true, [
		"Bayern Munich",
		"Manchester United",
		"Chicago Fire"
	], "2014 World Cup winner and eight-time Bundesliga champion with Bayern Munich.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Re-publica_23_-_Tag_3_%2852957826298%29_%28cropped%29.jpg/500px-Re-publica_23_-_Tag_3_%2852957826298%29_%28cropped%29.jpg"),
	buildPlayer("Petr Cech", "Czech Republic", "Goalkeeper", "Chelsea", 1, 89, true, ["Chelsea", "Arsenal"], "Holds the all-time Premier League clean sheets record (202).", "https://upload.wikimedia.org/wikipedia/commons/7/75/Arsenal_players_training_before_2019_UEFA_Europa_League_final_07_%28cropped%29.jpg"),
	buildPlayer("Roberto Carlos", "Brazil", "Defender", "Real Madrid", 3, 91, true, [
		"Palmeiras",
		"Inter Milan",
		"Real Madrid",
		"Fenerbahce"
	], "2002 World Cup winner renowned for thunderous free kicks and overlapping pace.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/LS3_1288_%2853332367864%29_%28cropped%29.jpg/500px-LS3_1288_%2853332367864%29_%28cropped%29.jpg"),
	buildPlayer("Cafu", "Brazil", "Defender", "AC Milan", 2, 91, true, [
		"Palmeiras",
		"Roma",
		"AC Milan"
	], "The only player to appear in three consecutive FIFA World Cup finals (1994, 1998, 2002).", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Cafu_-_26.02.2026_-_Cerim%C3%B4nia_de_apresenta%C3%A7%C3%A3o_das_ta%C3%A7as_da_Copa_do_Mundo_de_2026.jpg/500px-Cafu_-_26.02.2026_-_Cerim%C3%B4nia_de_apresenta%C3%A7%C3%A3o_das_ta%C3%A7as_da_Copa_do_Mundo_de_2026.jpg"),
	buildPlayer("Franz Beckenbauer", "Germany", "Defender", "Bayern Munich", 5, 94, true, ["Bayern Munich"], "Der Kaiser, two-time Ballon d'Or winner who won the World Cup as player and manager.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Franz_Beckenbauer_%281975%29.jpg/500px-Franz_Beckenbauer_%281975%29.jpg"),
	buildPlayer("Michel Platini", "France", "Attacking Midfielder", "Juventus", 10, 93, true, ["Juventus"], "Three-time consecutive Ballon d'Or winner (1983-1985) and Euro 1984 top scorer.", "https://upload.wikimedia.org/wikipedia/commons/6/66/Michel_Platini_2010_%28cropped%29.jpg"),
	buildPlayer("George Best", "Northern Ireland", "Winger", "Manchester United", 7, 93, true, ["Manchester United"], "1968 European Cup and Ballon d'Or winner celebrated for dazzling dribbling.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/George_best_1976.jpg/500px-George_best_1976.jpg"),
	buildPlayer("Eusebio", "Portugal", "Striker", "Benfica", 10, 94, true, ["Benfica"], "1965 Ballon d'Or winner and 1966 World Cup Golden Boot winner nicknamed the Black Panther.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Eusebio_en_1973.jpg/500px-Eusebio_en_1973.jpg"),
	buildPlayer("Marco van Basten", "Netherlands", "Striker", "AC Milan", 9, 94, true, ["Ajax", "AC Milan"], "Three-time Ballon d'Or winner famous for his volley in the Euro 1988 final.", "https://upload.wikimedia.org/wikipedia/commons/7/7e/Marco_van_Basten_%282%29_%28cropped%29.jpg"),
	buildPlayer("Dennis Bergkamp", "Netherlands", "Forward", "Arsenal", 10, 91, true, [
		"Ajax",
		"Inter Milan",
		"Arsenal"
	], "Dutch master of first touch and creativity, integral to Arsenal's Invincibles.", "https://upload.wikimedia.org/wikipedia/commons/7/75/Dennis_Bergkamp_2014_%28cropped%29.jpg"),
	buildPlayer("Patrick Vieira", "France", "Midfielder", "Arsenal", 4, 90, true, [
		"AC Milan",
		"Arsenal",
		"Juventus",
		"Inter Milan",
		"Manchester City"
	], "Towering French midfielder who captained Arsenal to their unbeaten 2003-04 league campaign.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Patrick_Vieira_NYCFC_%28cropped%29.JPG/500px-Patrick_Vieira_NYCFC_%28cropped%29.JPG"),
	buildPlayer("Roy Keane", "Ireland", "Midfielder", "Manchester United", 16, 89, true, ["Nottingham Forest", "Manchester United"], "Fierce Manchester United captain who led the club to the historic 1999 treble.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Roy_keane_2014.jpg/500px-Roy_keane_2014.jpg"),
	buildPlayer("Paul Scholes", "England", "Midfielder", "Manchester United", 18, 90, true, ["Manchester United"], "Eleven-time Premier League winner revered by peers for passing range and vision.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/P_Scholes.jpg/500px-P_Scholes.jpg"),
	buildPlayer("Fabio Cannavaro", "Italy", "Defender", "Juventus", 28, 91, true, [
		"Inter Milan",
		"Juventus",
		"Real Madrid"
	], "2006 Ballon d'Or winner after captaining Italy to FIFA World Cup glory.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Fabio_Cannavaro_2011.jpg/500px-Fabio_Cannavaro_2011.jpg"),
	buildPlayer("Carles Puyol", "Spain", "Defender", "Barcelona", 5, 91, true, ["Barcelona"], "Warrior captain of FC Barcelona's golden era and 2010 World Cup champion.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Premios_Goya_2020_-_Carles_Pujol.jpg/500px-Premios_Goya_2020_-_Carles_Pujol.jpg"),
	buildPlayer("Philipp Lahm", "Germany", "Defender", "Bayern Munich", 21, 90, true, ["Stuttgart", "Bayern Munich"], "Captained Germany to the 2014 World Cup and Bayern Munich to the 2013 treble.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Philipp_Lahm_auf_der_Berlinale_2024%2C_Ausschnitt.jpg/500px-Philipp_Lahm_auf_der_Berlinale_2024%2C_Ausschnitt.jpg"),
	buildPlayer("Miroslav Klose", "Germany", "Striker", "Bayern Munich", 11, 88, true, ["Bayern Munich", "Lazio"], "All-time leading goalscorer in FIFA World Cup history with 16 goals.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/2016209185719_2016-07-27_Champions_for_Charity_-_Sven_-_1D_X_-_0149_-_DV3P4742_mod.jpg/500px-2016209185719_2016-07-27_Champions_for_Charity_-_Sven_-_1D_X_-_0149_-_DV3P4742_mod.jpg"),
	buildPlayer("Wesley Sneijder", "Netherlands", "Attacking Midfielder", "Inter Milan", 10, 88, true, [
		"Ajax",
		"Real Madrid",
		"Inter Milan",
		"Galatasaray"
	], "Orchestrated Inter Milan's 2010 treble and reached the 2010 World Cup final.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Wesley_Sneijder_at_Sports_Festival_2025.jpg/500px-Wesley_Sneijder_at_Sports_Festival_2025.jpg"),
	buildPlayer("Samuel Eto'o", "Cameroon", "Striker", "Barcelona", 9, 90, true, [
		"Real Madrid",
		"Barcelona",
		"Inter Milan",
		"Chelsea",
		"Everton"
	], "Four-time African Footballer of the Year who won back-to-back trebles with Barca and Inter.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Sammuel_Eto%27o_Fils_02.jpg/500px-Sammuel_Eto%27o_Fils_02.jpg"),
	buildPlayer("Sergio Aguero", "Argentina", "Striker", "Manchester City", 10, 90, true, [
		"Atletico Madrid",
		"Manchester City",
		"Barcelona"
	], "Manchester City's all-time top scorer famous for his iconic 93:20 title-winning goal.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Ag%C3%BCero_in_2018.jpg/500px-Ag%C3%BCero_in_2018.jpg"),
	buildPlayer("Luis Suarez", "Uruguay", "Striker", "Inter Miami", 9, 82, false, [
		"Ajax",
		"Liverpool",
		"Barcelona",
		"Atletico Madrid",
		"Inter Miami"
	], "Prolific Uruguayan striker and two-time European Golden Shoe winner.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Luis_Su%C3%A1rez_2026_%28cropped%29.jpg/500px-Luis_Su%C3%A1rez_2026_%28cropped%29.jpg"),
	buildPlayer("Eden Hazard", "Belgium", "Left Winger", "Chelsea", 10, 89, true, [
		"Lille",
		"Chelsea",
		"Real Madrid"
	], "Electric Belgian dribbler who won two Premier League titles and PFA Player of the Year at Chelsea.", "https://upload.wikimedia.org/wikipedia/commons/4/46/Eden_Hazard_at_Baku_before_2019_UEFA_Europe_League_Final.jpg"),
	buildPlayer("Mesut Ozil", "Germany", "Attacking Midfielder", "Real Madrid", 10, 88, true, [
		"Real Madrid",
		"Arsenal",
		"Fenerbahce"
	], "2014 World Cup champion and assist maestro for Real Madrid and Arsenal.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Mesut_%C3%96zil_at_Baku_before_2019_UEFA_Europe_League_Final.jpg/500px-Mesut_%C3%96zil_at_Baku_before_2019_UEFA_Europe_League_Final.jpg"),
	buildPlayer("Desire Doue", "France", "Forward", "PSG", 14, 86, false, ["PSG"], "Explosive French winger and UEFA Champions League standout for Paris Saint-Germain.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/Desire_Doue_France_v_Norway_26_June_26-032.jpg/500px-Desire_Doue_France_v_Norway_26_June_26-032.jpg"),
	buildPlayer("Warren Zaire-Emery", "France", "Midfielder", "PSG", 33, 84, false, ["PSG"], "Box-to-box French midfield prodigy anchoring PSG from his teenage years.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Warren_Zaire-Emery_France_v_Senegal_16_June_2026-279.jpg/500px-Warren_Zaire-Emery_France_v_Senegal_16_June_2026-279.jpg"),
	buildPlayer("Nuno Mendes", "Portugal", "Defender", "PSG", 25, 87, false, ["Sporting CP", "PSG"], "Relentless attacking left-back for Portugal and Paris Saint-Germain.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Nuno_Mendes_Croatia_v_Portugal_2_July_2026-135_%28cropped%29.jpg/500px-Nuno_Mendes_Croatia_v_Portugal_2_July_2026-135_%28cropped%29.jpg"),
	buildPlayer("Marc Cucurella", "Spain", "Defender", "Chelsea", 3, 84, false, [
		"Barcelona",
		"Brighton",
		"Chelsea"
	], "UEFA Euro 2024 winning Spanish left-back starring for Chelsea.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Marc_Cucurella_Argentina_v_Spain_19_July_2026-064_%28cropped%29.jpg/500px-Marc_Cucurella_Argentina_v_Spain_19_July_2026-064_%28cropped%29.jpg"),
	buildPlayer("Moises Caicedo", "Ecuador", "Midfielder", "Chelsea", 25, 86, false, ["Brighton", "Chelsea"], "Tenacious Ecuadorian ball-winning midfielder at the heart of Chelsea.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Moises_Caicedo_Ecuador_v_Germany_25_June_2026-051_%28cropped%29.jpg/500px-Moises_Caicedo_Ecuador_v_Germany_25_June_2026-051_%28cropped%29.jpg"),
	buildPlayer("Morgan Rogers", "England", "Midfielder", "Chelsea", 27, 83, false, [
		"Manchester City",
		"Aston Villa",
		"Chelsea"
	], "Dynamic England attacking midfielder.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Morgan_Rogers_England_v_Panama_27_June_26-144_%28cropped%29.jpg/500px-Morgan_Rogers_England_v_Panama_27_June_26-144_%28cropped%29.jpg"),
	buildPlayer("Gabriel Magalhaes", "Brazil", "Defender", "Arsenal", 6, 88, false, ["Lille", "Arsenal"], "Commanding Brazilian center-back and aerial set-piece threat for Arsenal.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Gabriel_Magalhaes_Brazil_V_Morocco_13_June_2026-132_%28cropped%29.jpg/500px-Gabriel_Magalhaes_Brazil_V_Morocco_13_June_2026-132_%28cropped%29.jpg"),
	buildPlayer("David Raya", "Spain", "Goalkeeper", "Arsenal", 1, 86, false, ["Brentford", "Arsenal"], "Golden Glove winning Spanish goalkeeper known for sharp reflexes and distribution.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/David_Raya_Argentina_v_Spain_19_July_2026-003_%28cropped%29.jpg/500px-David_Raya_Argentina_v_Spain_19_July_2026-003_%28cropped%29.jpg"),
	buildPlayer("Dominik Szoboszlai", "Hungary", "Midfielder", "Liverpool", 8, 85, false, ["RB Leipzig", "Liverpool"], "Hungary captain and long-range specialist driving Liverpool from midfield.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/Dominik_Szoboszlai_04012026_%281%29.jpg/500px-Dominik_Szoboszlai_04012026_%281%29.jpg"),
	buildPlayer("Ryan Gravenberch", "Netherlands", "Midfielder", "Liverpool", 38, 85, false, [
		"Ajax",
		"Bayern Munich",
		"Liverpool"
	], "Silky Dutch deep-lying midfielder excelling in Liverpool possession play.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/2022-07-30_Fu%C3%9Fball%2C_M%C3%A4nner%2C_DFL-Supercup%2C_RB_Leipzig_-_FC_Bayern_M%C3%BCnchen_1DX_3342_by_Stepro_%28cropped%29.jpg/500px-2022-07-30_Fu%C3%9Fball%2C_M%C3%A4nner%2C_DFL-Supercup%2C_RB_Leipzig_-_FC_Bayern_M%C3%BCnchen_1DX_3342_by_Stepro_%28cropped%29.jpg"),
	buildPlayer("Ronald Araujo", "Uruguay", "Defender", "Liverpool", 4, 86, false, ["Barcelona", "Liverpool"], "Powerful Uruguayan center-back.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/FC_Red_Bull_Salzburg_gegen_CF_Barcelona_%28Testspiel_4._August_2021%29_45_%28cropped%29.jpg/500px-FC_Red_Bull_Salzburg_gegen_CF_Barcelona_%28Testspiel_4._August_2021%29_45_%28cropped%29.jpg"),
	buildPlayer("Marcus Rashford", "England", "Forward", "Manchester United", 10, 83, false, [
		"Manchester United",
		"Aston Villa",
		"Barcelona"
	], "Direct English forward developed at Manchester United.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Marcus_Rashford_England_v_Ghana_23_June_2026-073.jpg/500px-Marcus_Rashford_England_v_Ghana_23_June_2026-073.jpg"),
	buildPlayer("Kobbie Mainoo", "England", "Midfielder", "Manchester United", 37, 81, false, ["Manchester United"], "Composed England central midfielder developed in the Manchester United academy.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Kobbie_Mainoo_England_v_Ghana_23_June_2026-042.jpg/500px-Kobbie_Mainoo_England_v_Ghana_23_June_2026-042.jpg"),
	buildPlayer("Marc Guehi", "England", "Defender", "Manchester City", 6, 85, false, [
		"Chelsea",
		"Crystal Palace",
		"Manchester City"
	], "Calm ball-playing England center-back.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Marc_Guehi_England_v_Panama_27_June_26-182.jpg/500px-Marc_Guehi_England_v_Panama_27_June_26-182.jpg"),
	buildPlayer("Jeremy Doku", "Belgium", "Forward", "Manchester City", 11, 84, false, ["Manchester City"], "Electric Belgian dribbler stretching defenses on the flank for Manchester City.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/J%C3%A9r%C3%A9my_Doku_USMNT_v_Belgium_Mar_28_2026-27_%28cropped%29.jpg/500px-J%C3%A9r%C3%A9my_Doku_USMNT_v_Belgium_Mar_28_2026-27_%28cropped%29.jpg"),
	buildPlayer("Omar Marmoush", "Egypt", "Forward", "Tottenham", 7, 85, false, [
		"Eintracht Frankfurt",
		"Manchester City",
		"Tottenham"
	], "Versatile Egyptian forward with explosive pace.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Omar_Marmoush_Argentina_v_Egypt_7_July_2026-018.jpg/500px-Omar_Marmoush_Argentina_v_Egypt_7_July_2026-018.jpg"),
	buildPlayer("Dean Huijsen", "Spain", "Defender", "Real Madrid", 24, 82, false, [
		"Juventus",
		"Roma",
		"Bournemouth",
		"Real Madrid"
	], "Tall two-footed Spanish center-back thriving in Real Madrid defense.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Dean_Huijsen_2024.jpg/500px-Dean_Huijsen_2024.jpg"),
	buildPlayer("Arda Guler", "Turkey", "Midfielder", "Real Madrid", 15, 84, false, ["Fenerbahce", "Real Madrid"], "Left-footed Turkish playmaker known for vision and dead-ball precision at Real Madrid.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Arda_G%C3%BCler_2025_%28cropped%29.jpg/500px-Arda_G%C3%BCler_2025_%28cropped%29.jpg"),
	buildPlayer("Endrick", "Brazil", "Forward", "Real Madrid", 16, 81, false, ["Palmeiras", "Real Madrid"], "Explosive Brazilian striker brought from Palmeiras to Real Madrid.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Team_Brazil_at_2026_FIFA_World_Cup_by_YantsImages_%28Endrick%29.jpg/500px-Team_Brazil_at_2026_FIFA_World_Cup_by_YantsImages_%28Endrick%29.jpg"),
	buildPlayer("Jules Kounde", "France", "Defender", "Barcelona", 23, 87, false, ["Sevilla", "Barcelona"], "Athletic French defender locking down the right side for FC Barcelona.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Jules_Kounde_France_v_Senegal_16_June_2026-449_%28cropped%29.jpg/500px-Jules_Kounde_France_v_Senegal_16_June_2026-449_%28cropped%29.jpg"),
	buildPlayer("Anthony Gordon", "England", "Forward", "Barcelona", 10, 85, false, [
		"Everton",
		"Newcastle United",
		"Barcelona"
	], "Rapid English wide forward bringing direct pace to FC Barcelona.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Anthony_Gordon_England_v_Ghana_23_June_2026-017_%28cropped%29.jpg/500px-Anthony_Gordon_England_v_Ghana_23_June_2026-017_%28cropped%29.jpg"),
	buildPlayer("Joao Cancelo", "Portugal", "Defender", "Barcelona", 2, 85, false, [
		"Benfica",
		"Inter Milan",
		"Juventus",
		"Manchester City",
		"Bayern Munich",
		"Barcelona",
		"Al Hilal"
	], "Creative Portuguese full-back back permanently at FC Barcelona.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Joao_Cancelo_Croatia_v_Portugal_2_July_2026-220.jpg/500px-Joao_Cancelo_Croatia_v_Portugal_2_July_2026-220.jpg"),
	buildPlayer("Kenan Yildiz", "Turkey", "Forward", "Juventus", 10, 84, false, ["Bayern Munich", "Juventus"], "Juventus number 10 and Turkish national team talisman.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Kenan_Y%C4%B1ld%C4%B1z_in_the_international_match_%28March_2025%29_%28cropped%29.jpg/500px-Kenan_Y%C4%B1ld%C4%B1z_in_the_international_match_%28March_2025%29_%28cropped%29.jpg"),
	buildPlayer("Scott McTominay", "Scotland", "Midfielder", "Napoli", 8, 84, false, ["Manchester United", "Napoli"], "Goal-scoring Scottish midfielder driving Napoli in Serie A.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Scott_McTominay_Scotland_v_Bolivia_6_June_2026-41.jpg/500px-Scott_McTominay_Scotland_v_Bolivia_6_June_2026-41.jpg"),
	buildPlayer("Federico Dimarco", "Italy", "Defender", "Inter Milan", 32, 86, false, ["Inter Milan"], "Pinpoint crossing Italian wing-back for Inter Milan and the Azzurri.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Norway_Italy_-_June_2025_A_26_%28cropped%29.jpg/500px-Norway_Italy_-_June_2025_A_26_%28cropped%29.jpg"),
	buildPlayer("Hakan Calhanoglu", "Turkey", "Midfielder", "Inter Milan", 20, 87, false, [
		"Bayer Leverkusen",
		"AC Milan",
		"Inter Milan"
	], "Deep-lying playmaker and set-piece specialist for Inter Milan.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/AUT_vs._TUR_2016-03-29_%28342%29.jpg/500px-AUT_vs._TUR_2016-03-29_%28342%29.jpg"),
	buildPlayer("Mike Maignan", "France", "Goalkeeper", "AC Milan", 16, 87, false, [
		"PSG",
		"Lille",
		"AC Milan"
	], "AC Milan captain and France starting goalkeeper with commanding reflexes.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Mike_Maignan_France_v_Norway_26_June_26-132_%28cropped%29.jpg/500px-Mike_Maignan_France_v_Norway_26_June_26-132_%28cropped%29.jpg"),
	buildPlayer("Sadio Mane", "Senegal", "Forward", "Al Nassr", 10, 84, false, [
		"Liverpool",
		"Bayern Munich",
		"Al Nassr"
	], "AFCON champion and UEFA Champions League winner starring for Al Nassr.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Sadio_Mane_France_v_Senegal_16_June_2026-450.jpg/500px-Sadio_Mane_France_v_Senegal_16_June_2026-450.jpg"),
	buildPlayer("Franco Baresi", "Italy", "Defender", "AC Milan", 6, 93, true, ["AC Milan"], "Legendary AC Milan captain and one of the greatest sweepers in football history.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Franco_baresi_panini_card_1979.jpg/500px-Franco_baresi_panini_card_1979.jpg"),
	buildPlayer("Ruud Gullit", "Netherlands", "Midfielder", "AC Milan", 10, 93, true, [
		"Feyenoord",
		"PSV",
		"AC Milan",
		"Chelsea"
	], "1987 Ballon dOr winner and versatile powerhouse of Dutch and AC Milan history.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/25th_Laureus_World_Sports_Awards_-_Ruud_Gullit_-_240422_131911_%28cropped%29.jpg/500px-25th_Laureus_World_Sports_Awards_-_Ruud_Gullit_-_240422_131911_%28cropped%29.jpg"),
	buildPlayer("Raul Gonzalez", "Spain", "Forward", "Real Madrid", 7, 92, true, ["Real Madrid"], "Real Madrid icon and three-time UEFA Champions League winner.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/25th_Laureus_World_Sports_Awards_-_Ra%C3%BAl_-_240422_132916-2_%28cropped%29.jpg/500px-25th_Laureus_World_Sports_Awards_-_Ra%C3%BAl_-_240422_132916-2_%28cropped%29.jpg"),
	buildPlayer("Fernando Torres", "Spain", "Forward", "Atletico Madrid", 9, 90, true, [
		"Atletico Madrid",
		"Liverpool",
		"Chelsea",
		"AC Milan"
	], "World Cup and Euro winner famous as El Nino for Atletico Madrid and Liverpool.", "https://upload.wikimedia.org/wikipedia/commons/5/57/Fernando_Torres_2017.jpg"),
	buildPlayer("David Villa", "Spain", "Forward", "Barcelona", 7, 90, true, [
		"Valencia",
		"Barcelona",
		"Atletico Madrid"
	], "Spain all-time top scorer and UEFA Champions League winner with Barcelona.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Spain-Tahiti%2C_Confederations_Cup_2013_%2802%29_%28Villa_crop%29.jpg/500px-Spain-Tahiti%2C_Confederations_Cup_2013_%2802%29_%28Villa_crop%29.jpg"),
	buildPlayer("Gerard Pique", "Spain", "Defender", "Barcelona", 3, 89, true, ["Manchester United", "Barcelona"], "World Cup, Euro, and treble-winning Barcelona center-back.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Gerard_Piqu%C3%A9_Euro_2012_vs_France_01.jpg/500px-Gerard_Piqu%C3%A9_Euro_2012_vs_France_01.jpg"),
	buildPlayer("Rio Ferdinand", "England", "Defender", "Manchester United", 5, 90, true, ["West Ham", "Manchester United"], "Elegant Premier League and Champions League winning Manchester United defender.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Web_Summit_2015_-_Dublin%2C_Ireland_-_22183056474_%28cropped%29.jpg/500px-Web_Summit_2015_-_Dublin%2C_Ireland_-_22183056474_%28cropped%29.jpg"),
	buildPlayer("Alessandro Del Piero", "Italy", "Forward", "Juventus", 10, 92, true, ["Juventus"], "Juventus all-time top scorer and 2006 World Cup champion.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/25th_Laureus_World_Sports_Awards_-_Alessandro_Del_Piero_-_240421_155220_%28cropped%29_%28cropped%29.jpg/500px-25th_Laureus_World_Sports_Awards_-_Alessandro_Del_Piero_-_240421_155220_%28cropped%29_%28cropped%29.jpg"),
	buildPlayer("Francesco Totti", "Italy", "Forward", "Roma", 10, 92, true, ["Roma"], "One-club AS Roma legend and 2006 FIFA World Cup winner.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/KL-2018_%284%29.jpg/500px-KL-2018_%284%29.jpg"),
	buildPlayer("Lothar Matthaus", "Germany", "Midfielder", "Bayern Munich", 10, 93, true, ["Bayern Munich", "Inter Milan"], "1990 World Cup winning Germany captain and Ballon dOr legend.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/2019_Lothar_Matth%C3%A4us.jpg/500px-2019_Lothar_Matth%C3%A4us.jpg"),
	buildPlayer("Oliver Kahn", "Germany", "Goalkeeper", "Bayern Munich", 1, 92, true, ["Bayern Munich"], "Der Titan — legendary Bayern Munich and Germany World Cup Golden Ball keeper.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/2022-07-30_Fu%C3%9Fball%2C_M%C3%A4nner%2C_DFL-Supercup%2C_RB_Leipzig_-_FC_Bayern_M%C3%BCnchen_1DX_3179_by_Stepro.jpg/500px-2022-07-30_Fu%C3%9Fball%2C_M%C3%A4nner%2C_DFL-Supercup%2C_RB_Leipzig_-_FC_Bayern_M%C3%BCnchen_1DX_3179_by_Stepro.jpg"),
	buildPlayer("Javier Zanetti", "Argentina", "Defender", "Inter Milan", 4, 91, true, ["Inter Milan"], "Inter Milan captain who lifted the historic 2010 European treble.", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Metalist-Inter_%282%29.jpg/500px-Metalist-Inter_%282%29.jpg")
];
