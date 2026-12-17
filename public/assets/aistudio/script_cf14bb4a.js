import {
  subscribeAuth,
  loginWithGoogle,
  logoutUser,
  loadUserSave,
  syncCloudSave,
  fetchCloudLeaderboard,
  clearCloudSave
} from '/src/firebaseClient.ts';

// Football Ultimate — Enriched Database & Complete Gaming Hub
const LEAGUES = {
  "Premier League": {
    "name": "Premier League",
    "logoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  "La Liga": {
    "name": "La Liga",
    "logoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png"
  },
  "Serie A": {
    "name": "Serie A",
    "logoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png"
  },
  "Bundesliga": {
    "name": "Bundesliga",
    "logoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png"
  },
  "Ligue 1": {
    "name": "Ligue 1",
    "logoUrl": "https://r2.thesportsdb.com/images/media/league/badge/9f7z9d1742983155.png"
  },
  "MLS": {
    "name": "MLS",
    "logoUrl": "https://r2.thesportsdb.com/images/media/league/badge/dqo6r91549878326.png"
  },
  "Saudi Pro League": {
    "name": "Saudi Pro League",
    "logoUrl": "https://r2.thesportsdb.com/images/media/league/badge/w67i621701772123.png"
  },
  "Brazilian Serie A": {
    "name": "Brazilian Serie A",
    "logoUrl": "https://r2.thesportsdb.com/images/media/league/badge/lywv7t1766787179.png"
  },
  "Eredivisie": {
    "name": "Eredivisie",
    "logoUrl": "https://r2.thesportsdb.com/images/media/league/badge/5cdsu21725984946.png"
  },
  "Liga Portugal": {
    "name": "Liga Portugal",
    "logoUrl": "https://r2.thesportsdb.com/images/media/league/badge/3tgdke1782689102.png"
  },
  "Turkish Super Lig": {
    "name": "Turkish Super Lig",
    "logoUrl": "https://r2.thesportsdb.com/images/media/league/badge/dikktz1785779891.png"
  }
};

const CLUBS = {
  "Real Madrid": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
  "Barcelona": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
  "Atletico Madrid": "https://thumb.wikimedia.org/wikipedia/en/thumb/f/f9/Atletico_Madrid_Logo_2024.svg/500px-Atletico_Madrid_Logo_2024.svg.png",
  "Athletic Bilbao": "https://thumb.wikimedia.org/wikipedia/en/thumb/9/98/Club_Athletic_Bilbao_logo.svg/500px-Club_Athletic_Bilbao_logo.svg.png",
  "Manchester City": "https://thumb.wikimedia.org/wikipedia/en/thumb/e/eb/Manchester_City_FC_badge.svg/500px-Manchester_City_FC_badge.svg.png",
  "Arsenal": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/500px-Arsenal_FC.svg.png",
  "Liverpool": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/500px-Liverpool_FC.svg.png",
  "Manchester United": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/500px-Manchester_United_FC_crest.svg.png",
  "Chelsea": "https://thumb.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/500px-Chelsea_FC.svg.png",
  "Tottenham": "https://thumb.wikimedia.org/wikipedia/en/thumb/b/b4/Tottenham_Hotspur.svg/500px-Tottenham_Hotspur.svg.png",
  "Aston Villa": "https://thumb.wikimedia.org/wikipedia/en/thumb/9/9a/Aston_Villa_FC_new_crest.svg/500px-Aston_Villa_FC_new_crest.svg.png",
  "Newcastle United": "https://thumb.wikimedia.org/wikipedia/en/thumb/8/87/Newcastle_United_FC_2026_crest.svg/500px-Newcastle_United_FC_2026_crest.svg.png",
  "West Ham": "https://thumb.wikimedia.org/wikipedia/en/thumb/c/c2/West_Ham_United_FC_logo.svg/500px-West_Ham_United_FC_logo.svg.png",
  "Bayern Munich": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
  "Bayer Leverkusen": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/59/Bayer_04_Leverkusen_logo.svg/500px-Bayer_04_Leverkusen_logo.svg.png",
  "Borussia Dortmund": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Borussia_Dortmund_logo.svg/500px-Borussia_Dortmund_logo.svg.png",
  "PSG": "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a7/Paris_Saint-Germain_F.C..svg/500px-Paris_Saint-Germain_F.C..svg.png",
  "Inter Milan": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/FC_Internazionale_Milano_2021.svg/500px-FC_Internazionale_Milano_2021.svg.png",
  "AC Milan": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/500px-Logo_of_AC_Milan.svg.png",
  "Juventus": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg/500px-Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg.png",
  "Napoli": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/SSC_Napoli_2025_%28white_and_azure%29.svg/500px-SSC_Napoli_2025_%28white_and_azure%29.svg.png",
  "Roma": "https://thumb.wikimedia.org/wikipedia/en/thumb/f/f7/AS_Roma_logo_%282017%29.svg/500px-AS_Roma_logo_%282017%29.svg.png",
  "Inter Miami": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/5c/Inter_Miami_CF_logo.svg/500px-Inter_Miami_CF_logo.svg.png",
  "LAFC": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Los_Angeles_Football_Club.svg/500px-Los_Angeles_Football_Club.svg.png",
  "Al Nassr": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Nassr_FC_Logo.svg/500px-Nassr_FC_Logo.svg.png",
  "Al Hilal": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Al_Hilal_SFC_Logo.svg/500px-Al_Hilal_SFC_Logo.svg.png",
  "Al-Ittihad": "https://thumb.wikimedia.org/wikipedia/en/thumb/8/87/Al-Ittihad_Club_%28Jeddah%29_logo.svg/500px-Al-Ittihad_Club_%28Jeddah%29_logo.svg.png",
  "Santos": "https://upload.wikimedia.org/wikipedia/commons/0/0e/Santos_Futebol_Clube_logo_%28with_stars_and_crown%29.png",
  "Palmeiras": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Sociedade_Esportiva_Palmeiras_logo_%281_red_star%29.svg/500px-Sociedade_Esportiva_Palmeiras_logo_%281_red_star%29.svg.png",
  "Flamengo": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Clube_de_Regatas_do_Flamengo_logo.svg/500px-Clube_de_Regatas_do_Flamengo_logo.svg.png",
  "Ajax": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Logo_AFC_Ajax_%281928-1991%2C_2025-%29.png/500px-Logo_AFC_Ajax_%281928-1991%2C_2025-%29.png",
  "Benfica": "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a2/SL_Benfica_logo.svg/500px-SL_Benfica_logo.svg.png",
  "Sporting CP": "https://thumb.wikimedia.org/wikipedia/en/thumb/9/97/Sporting_Clube_de_Portugal_logo_%282026%29.svg/500px-Sporting_Clube_de_Portugal_logo_%282026%29.svg.png",
  "Porto": "https://thumb.wikimedia.org/wikipedia/en/thumb/f/f1/FC_Porto.svg/500px-FC_Porto.svg.png",
  "Galatasaray": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Galatasaray_S.K._Logo_2026_5-stars.svg/500px-Galatasaray_S.K._Logo_2026_5-stars.svg.png",
  "Orlando City": "https://thumb.wikimedia.org/wikipedia/en/thumb/6/6a/Orlando_City_2014.svg/330px-Orlando_City_2014.svg.png",
  "Chicago Fire": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Chicago_Fire_logo%2C_2021.svg/500px-Chicago_Fire_logo%2C_2021.svg.png",
  "Trabzonspor": "https://thumb.wikimedia.org/wikipedia/en/thumb/d/de/Trabzonspor_Amblem.svg/500px-Trabzonspor_Amblem.svg.png"
};

const PLAYERS_DATABASE = [
  {
    "name": "Kylian Mbappe",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Forward",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Kylian_Mbappe_France_v_Senegal_16_June_2026-391_%28cropped%29.jpg/500px-Kylian_Mbappe_France_v_Senegal_16_June_2026-391_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "2018 FIFA World Cup winner and all-time top scorer for PSG before joining Real Madrid.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 94,
    "rarity": "Legendary",
    "clubsPlayed": [
      "PSG",
      "Real Madrid"
    ]
  },
  {
    "name": "Erling Haaland",
    "country": "Norway",
    "flagCode": "no",
    "flagUrl": "https://flagcdn.com/w80/no.png",
    "position": "Striker",
    "league": "Premier League",
    "club": "Manchester City",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Erling_Braut_Haaland_Norway.jpg/500px-Erling_Braut_Haaland_Norway.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/e/eb/Manchester_City_FC_badge.svg/500px-Manchester_City_FC_badge.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Prolific Norwegian striker who broke the Premier League single-season scoring record with 36 goals.",
    "jerseyNumber": 9,
    "isIcon": false,
    "rating": 94,
    "rarity": "Legendary",
    "clubsPlayed": [
      "Borussia Dortmund",
      "Manchester City"
    ]
  },
  {
    "name": "Lionel Messi",
    "country": "Argentina",
    "flagCode": "ar",
    "flagUrl": "https://flagcdn.com/w80/ar.png",
    "position": "Forward",
    "league": "MLS",
    "club": "Inter Miami",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Leo_Messi_Argentina_v_Egypt_7_July_2026-1.jpg/500px-Leo_Messi_Argentina_v_Egypt_7_July_2026-1.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/5c/Inter_Miami_CF_logo.svg/500px-Inter_Miami_CF_logo.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/dqo6r91549878326.png",
    "status": "Current Star",
    "info": "Eight-time Ballon d'Or winner and 2022 World Cup champion with Argentina.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 93,
    "rarity": "Legendary",
    "clubsPlayed": [
      "Barcelona",
      "PSG",
      "Inter Miami"
    ]
  },
  {
    "name": "Neymar Jr",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Forward",
    "league": "Brazilian Serie A",
    "club": "Santos",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Neymar_Junior_Brazil_V_Morocco_13_June_2026-40.jpg/500px-Neymar_Junior_Brazil_V_Morocco_13_June_2026-40.jpg",
    "clubLogoUrl": "https://upload.wikimedia.org/wikipedia/commons/0/0e/Santos_Futebol_Clube_logo_%28with_stars_and_crown%29.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/lywv7t1766787179.png",
    "status": "Current Star",
    "info": "Brazil's all-time leading men's goalscorer who rose to fame and returned to Santos.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 88,
    "rarity": "Epic",
    "clubsPlayed": [
      "Santos",
      "Barcelona",
      "PSG",
      "Al Hilal"
    ]
  },
  {
    "name": "Lamine Yamal",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Right Winger",
    "league": "La Liga",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Lamine_Yamal_France_v_Spain_7.24.26-142.jpg/500px-Lamine_Yamal_France_v_Spain_7.24.26-142.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Record-breaking Spanish prodigy who starred in Spain's UEFA Euro 2024 triumph.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 91,
    "rarity": "Legendary",
    "clubsPlayed": [
      "Barcelona"
    ]
  },
  {
    "name": "Cristiano Ronaldo",
    "country": "Portugal",
    "flagCode": "pt",
    "flagUrl": "https://flagcdn.com/w80/pt.png",
    "position": "Forward",
    "league": "Saudi Pro League",
    "club": "Al Nassr",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Cristiano_Ronaldo_Croatia_v_Portugal_2_July_2026-075_%28cropped%29.jpg/500px-Cristiano_Ronaldo_Croatia_v_Portugal_2_July_2026-075_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Nassr_FC_Logo.svg/500px-Nassr_FC_Logo.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/w67i621701772123.png",
    "status": "Current Star",
    "info": "Five-time Ballon d'Or winner and all-time top goalscorer in men's international and Champions League history.",
    "jerseyNumber": 7,
    "isIcon": false,
    "rating": 90,
    "rarity": "Legendary",
    "clubsPlayed": [
      "Manchester United",
      "Real Madrid",
      "Juventus",
      "Al Nassr"
    ]
  },
  {
    "name": "Vinicius Junior",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Left Winger",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Vin%C3%ADcius_J%C3%BAnior_Brazil_V_Morocco_13_June_2026-207_%28cropped%29.jpg/500px-Vin%C3%ADcius_J%C3%BAnior_Brazil_V_Morocco_13_June_2026-207_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Explosive Brazilian winger and two-time UEFA Champions League winner with Real Madrid.",
    "jerseyNumber": 7,
    "isIcon": false,
    "rating": 92,
    "rarity": "Legendary",
    "clubsPlayed": [
      "Real Madrid"
    ]
  },
  {
    "name": "Jude Bellingham",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Midfielder",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Jude_Bellingham_England_v_Ghana_23_June_2026-061_%28cropped%29.jpg/500px-Jude_Bellingham_England_v_Ghana_23_June_2026-061_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Dynamic English midfielder named La Liga Player of the Season in his debut campaign at Real Madrid.",
    "jerseyNumber": 5,
    "isIcon": false,
    "rating": 91,
    "rarity": "Legendary",
    "clubsPlayed": [
      "Borussia Dortmund",
      "Real Madrid"
    ]
  },
  {
    "name": "Bukayo Saka",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Right Winger",
    "league": "Premier League",
    "club": "Arsenal",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Bukayo_Saka_England_v_Ghana_23_June_2026-057_%28cropped%29.jpg/500px-Bukayo_Saka_England_v_Ghana_23_June_2026-057_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/500px-Arsenal_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Arsenal academy graduate and key playmaker for both club and England.",
    "jerseyNumber": 7,
    "isIcon": false,
    "rating": 89,
    "rarity": "Epic",
    "clubsPlayed": [
      "Arsenal"
    ]
  },
  {
    "name": "Harry Kane",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Striker",
    "league": "Bundesliga",
    "club": "Bayern Munich",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Harry_Kane_England_v_Ghana_23_June_2026-219_%28cropped%29.jpg/500px-Harry_Kane_England_v_Ghana_23_June_2026-219_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png",
    "status": "Current Star",
    "info": "England's all-time top scorer and European Golden Shoe winner at Bayern Munich.",
    "jerseyNumber": 9,
    "isIcon": false,
    "rating": 91,
    "rarity": "Legendary",
    "clubsPlayed": [
      "Tottenham",
      "Bayern Munich"
    ]
  },
  {
    "name": "Mohamed Salah",
    "country": "Egypt",
    "flagCode": "eg",
    "flagUrl": "https://flagcdn.com/w80/eg.png",
    "position": "Right Winger",
    "league": "Turkish Super Lig",
    "club": "Trabzonspor",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Mohamed_Salah_Argentina_v_Egypt_7_July_2026-163_%28cropped%29.jpg/500px-Mohamed_Salah_Argentina_v_Egypt_7_July_2026-163_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/d/de/Trabzonspor_Amblem.svg/500px-Trabzonspor_Amblem.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/dikktz1785779891.png",
    "status": "Current Star",
    "info": "Egyptian legend and multi-time Premier League Golden Boot winner who joined Trabzonspor in 2026.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 88,
    "rarity": "Epic",
    "clubsPlayed": [
      "Chelsea",
      "Roma",
      "Liverpool",
      "Trabzonspor"
    ]
  },
  {
    "name": "Robert Lewandowski",
    "country": "Poland",
    "flagCode": "pl",
    "flagUrl": "https://flagcdn.com/w80/pl.png",
    "position": "Striker",
    "league": "MLS",
    "club": "Chicago Fire",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Robert_Lewandowski_NYCFC_v_Chicago_25_July_2026-383.jpg/500px-Robert_Lewandowski_NYCFC_v_Chicago_25_July_2026-383.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Chicago_Fire_logo%2C_2021.svg/500px-Chicago_Fire_logo%2C_2021.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/dqo6r91549878326.png",
    "status": "Current Star",
    "info": "Clinical Polish striker with over 100 Champions League goals who signed with Chicago Fire in 2026.",
    "jerseyNumber": 9,
    "isIcon": false,
    "rating": 87,
    "rarity": "Rare",
    "clubsPlayed": [
      "Borussia Dortmund",
      "Bayern Munich",
      "Barcelona",
      "Chicago Fire"
    ]
  },
  {
    "name": "Kevin De Bruyne",
    "country": "Belgium",
    "flagCode": "be",
    "flagUrl": "https://flagcdn.com/w80/be.png",
    "position": "Midfielder",
    "league": "Serie A",
    "club": "Napoli",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Kevin_De_Bruyne_USMNT_v_Belgium_Mar_28_2026-64_%28cropped%29.jpg/500px-Kevin_De_Bruyne_USMNT_v_Belgium_Mar_28_2026-64_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/SSC_Napoli_2025_%28white_and_azure%29.svg/500px-SSC_Napoli_2025_%28white_and_azure%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Current Star",
    "info": "Master Belgian playmaker who won six Premier League titles before moving to Napoli.",
    "jerseyNumber": 11,
    "isIcon": false,
    "rating": 89,
    "rarity": "Epic",
    "clubsPlayed": [
      "Chelsea",
      "Manchester City",
      "Napoli"
    ]
  },
  {
    "name": "Phil Foden",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Midfielder",
    "league": "Premier League",
    "club": "Manchester City",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/2023-10-04_Fu%C3%9Fball%2C_M%C3%A4nner%2C_UEFA_Champions_League%2C_RB_Leipzig_-_Manchester_City_FC_1DX_2613%2C_Phil_Foden.jpg/500px-2023-10-04_Fu%C3%9Fball%2C_M%C3%A4nner%2C_UEFA_Champions_League%2C_RB_Leipzig_-_Manchester_City_FC_1DX_2613%2C_Phil_Foden.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/e/eb/Manchester_City_FC_badge.svg/500px-Manchester_City_FC_badge.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "2023-24 Premier League Player of the Season developed in Manchester City's academy.",
    "jerseyNumber": 47,
    "isIcon": false,
    "rating": 88,
    "rarity": "Epic",
    "clubsPlayed": [
      "Manchester City"
    ]
  },
  {
    "name": "Bruno Fernandes",
    "country": "Portugal",
    "flagCode": "pt",
    "flagUrl": "https://flagcdn.com/w80/pt.png",
    "position": "Midfielder",
    "league": "Premier League",
    "club": "Manchester United",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Bruno_Fernandes_USMNT_v_Portugal_Mar_31_2026-27_%28cropped%29.jpg/500px-Bruno_Fernandes_USMNT_v_Portugal_Mar_31_2026-27_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/500px-Manchester_United_FC_crest.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Creative Portuguese midfielder and captain of Manchester United.",
    "jerseyNumber": 8,
    "isIcon": false,
    "rating": 88,
    "rarity": "Epic",
    "clubsPlayed": [
      "Sporting CP",
      "Manchester United"
    ]
  },
  {
    "name": "Cole Palmer",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Attacking Midfielder",
    "league": "Premier League",
    "club": "Chelsea",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/f/fb/Cole_Palmer_2025_FIFA_Club_World_Cup_Final.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/500px-Chelsea_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Composed English playmaker named PFA Young Player of the Year at Chelsea.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 88,
    "rarity": "Epic",
    "clubsPlayed": [
      "Manchester City",
      "Chelsea"
    ]
  },
  {
    "name": "Rodri",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Defensive Midfielder",
    "league": "La Liga",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Rodri_Argentina_v_Spain_19_July_2026-187_%28cropped%29.jpg/500px-Rodri_Argentina_v_Spain_19_July_2026-187_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "2024 Ballon d'Or winner who moved from Manchester City to FC Barcelona in 2026.",
    "jerseyNumber": 16,
    "isIcon": false,
    "rating": 92,
    "rarity": "Legendary",
    "clubsPlayed": [
      "Atletico Madrid",
      "Manchester City",
      "Barcelona"
    ]
  },
  {
    "name": "Son Heung-min",
    "country": "South Korea",
    "flagCode": "kr",
    "flagUrl": "https://flagcdn.com/w80/kr.png",
    "position": "Forward",
    "league": "MLS",
    "club": "LAFC",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Son_Heung-min_NYCFC_v_LAFC_17_October_2026-057.jpg/500px-Son_Heung-min_NYCFC_v_LAFC_17_October_2026-057.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Los_Angeles_Football_Club.svg/500px-Los_Angeles_Football_Club.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/dqo6r91549878326.png",
    "status": "Current Star",
    "info": "South Korean icon and Premier League Golden Boot winner who later joined LAFC.",
    "jerseyNumber": 7,
    "isIcon": false,
    "rating": 86,
    "rarity": "Rare",
    "clubsPlayed": [
      "Bayer Leverkusen",
      "Tottenham",
      "LAFC"
    ]
  },
  {
    "name": "Virgil van Dijk",
    "country": "Netherlands",
    "flagCode": "nl",
    "flagUrl": "https://flagcdn.com/w80/nl.png",
    "position": "Defender",
    "league": "Premier League",
    "club": "Liverpool",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/20160604_AUT_NED_8876_%28cropped%29.jpg/500px-20160604_AUT_NED_8876_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/500px-Liverpool_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Commanding Dutch centre-back, Liverpool captain, and UEFA Champions League winner.",
    "jerseyNumber": 4,
    "isIcon": false,
    "rating": 89,
    "rarity": "Epic",
    "clubsPlayed": [
      "Liverpool"
    ]
  },
  {
    "name": "Trent Alexander-Arnold",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Defender",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/5/5d/Trent_Alexander-Arnold_2018_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Playmaking right-back famous for pinpoint passing range and set-piece delivery.",
    "jerseyNumber": 12,
    "isIcon": false,
    "rating": 87,
    "rarity": "Rare",
    "clubsPlayed": [
      "Liverpool",
      "Real Madrid"
    ]
  },
  {
    "name": "Antoine Griezmann",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Forward",
    "league": "MLS",
    "club": "Orlando City",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/FRA-ARG_%2810%29_%28cropped%29.jpg/500px-FRA-ARG_%2810%29_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/6/6a/Orlando_City_2014.svg/330px-Orlando_City_2014.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/dqo6r91549878326.png",
    "status": "Current Star",
    "info": "2018 World Cup winner and Atletico Madrid's all-time scorer who joined Orlando City in 2026.",
    "jerseyNumber": 7,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Atletico Madrid",
      "Barcelona",
      "Orlando City"
    ]
  },
  {
    "name": "Pedri",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Midfielder",
    "league": "La Liga",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Pedri_France_v_Spain_7.24.26-245.jpg/500px-Pedri_France_v_Spain_7.24.26-245.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Golden Boy winner known for effortless close control and vision in Barcelona's midfield.",
    "jerseyNumber": 8,
    "isIcon": false,
    "rating": 90,
    "rarity": "Legendary",
    "clubsPlayed": [
      "Barcelona"
    ]
  },
  {
    "name": "Gavi",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Midfielder",
    "league": "La Liga",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Gavi_Argentina_v_Spain_19_July_2026-013.jpg/500px-Gavi_Argentina_v_Spain_19_July_2026-013.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Tenacious Spanish central midfielder and La Masia standout for Barcelona.",
    "jerseyNumber": 6,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Barcelona"
    ]
  },
  {
    "name": "Raphinha",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Forward",
    "league": "La Liga",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Raphinha_Brazil_V_Morocco_13_June_2026-133_%28cropped%29.jpg/500px-Raphinha_Brazil_V_Morocco_13_June_2026-133_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Energetic Brazilian winger and captaincy-group leader at FC Barcelona.",
    "jerseyNumber": 11,
    "isIcon": false,
    "rating": 88,
    "rarity": "Epic",
    "clubsPlayed": [
      "Sporting CP",
      "Barcelona"
    ]
  },
  {
    "name": "Frenkie de Jong",
    "country": "Netherlands",
    "flagCode": "nl",
    "flagUrl": "https://flagcdn.com/w80/nl.png",
    "position": "Midfielder",
    "league": "La Liga",
    "club": "Barcelona",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/4/42/%D0%9C%D0%B0%D1%82%D1%87_%C2%AB%D0%94%D0%B8%D0%BD%D0%B0%D0%BC%D0%BE%C2%BB_-_%C2%AB%D0%91%D0%B0%D1%80%D1%81%D0%B5%D0%BB%D0%BE%D0%BD%D0%B0%C2%BB_0-1._2_%D0%BD%D0%BE%D1%8F%D0%B1%D1%80%D1%8F_2021_%D0%B3%D0%BE%D0%B4%D0%B0._II_%E2%80%94_1289671_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Ball-carrying Dutch midfielder who rose to prominence at Ajax before joining Barcelona.",
    "jerseyNumber": 21,
    "isIcon": false,
    "rating": 86,
    "rarity": "Rare",
    "clubsPlayed": [
      "Ajax",
      "Barcelona"
    ]
  },
  {
    "name": "Thibaut Courtois",
    "country": "Belgium",
    "flagCode": "be",
    "flagUrl": "https://flagcdn.com/w80/be.png",
    "position": "Goalkeeper",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Thibaut_Courtois_Belgium_v_USA_6_July_2026-076_%28cropped%29.jpg/500px-Thibaut_Courtois_Belgium_v_USA_6_July_2026-076_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Towering Belgian goalkeeper and 2022 Champions League final Man of the Match.",
    "jerseyNumber": 1,
    "isIcon": false,
    "rating": 89,
    "rarity": "Epic",
    "clubsPlayed": [
      "Atletico Madrid",
      "Chelsea",
      "Real Madrid"
    ]
  },
  {
    "name": "Federico Valverde",
    "country": "Uruguay",
    "flagCode": "uy",
    "flagUrl": "https://flagcdn.com/w80/uy.png",
    "position": "Midfielder",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Federico_Valverde_2021_%28cropped%29.jpg/500px-Federico_Valverde_2021_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Box-to-box Uruguayan powerhouse renowned for stamina and long-range strikes.",
    "jerseyNumber": 8,
    "isIcon": false,
    "rating": 89,
    "rarity": "Epic",
    "clubsPlayed": [
      "Real Madrid"
    ]
  },
  {
    "name": "Declan Rice",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Midfielder",
    "league": "Premier League",
    "club": "Arsenal",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Declan_Rice_England_v_Ghana_23_June_2026-150.jpg/500px-Declan_Rice_England_v_Ghana_23_June_2026-150.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/500px-Arsenal_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Dominant English defensive midfielder and driving force in Arsenal's engine room.",
    "jerseyNumber": 41,
    "isIcon": false,
    "rating": 88,
    "rarity": "Epic",
    "clubsPlayed": [
      "West Ham",
      "Arsenal"
    ]
  },
  {
    "name": "Martin Odegaard",
    "country": "Norway",
    "flagCode": "no",
    "flagUrl": "https://flagcdn.com/w80/no.png",
    "position": "Midfielder",
    "league": "Premier League",
    "club": "Arsenal",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Martin_Odegaard_France_v_Norway_26_June_26-014.jpg/500px-Martin_Odegaard_France_v_Norway_26_June_26-014.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/500px-Arsenal_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Creative Norwegian captain orchestrating Arsenal's attacking play.",
    "jerseyNumber": 8,
    "isIcon": false,
    "rating": 88,
    "rarity": "Epic",
    "clubsPlayed": [
      "Real Madrid",
      "Arsenal"
    ]
  },
  {
    "name": "William Saliba",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Defender",
    "league": "Premier League",
    "club": "Arsenal",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/William_Saliba_France_v_Paraguay_4_July_2026-183.jpg/500px-William_Saliba_France_v_Paraguay_4_July_2026-183.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/500px-Arsenal_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Composed French centre-back widely regarded among the world's elite defenders.",
    "jerseyNumber": 2,
    "isIcon": false,
    "rating": 89,
    "rarity": "Epic",
    "clubsPlayed": [
      "Arsenal"
    ]
  },
  {
    "name": "Alexander Isak",
    "country": "Sweden",
    "flagCode": "se",
    "flagUrl": "https://flagcdn.com/w80/se.png",
    "position": "Striker",
    "league": "Premier League",
    "club": "Liverpool",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Alexander_Isak_-_Sweden_-_Greece21_%28cropped%29.jpg/500px-Alexander_Isak_-_Sweden_-_Greece21_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/500px-Liverpool_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Tall, technical Swedish striker renowned for clinical finishing and link-up play.",
    "jerseyNumber": 9,
    "isIcon": false,
    "rating": 87,
    "rarity": "Rare",
    "clubsPlayed": [
      "Borussia Dortmund",
      "Newcastle United",
      "Liverpool"
    ]
  },
  {
    "name": "Lautaro Martinez",
    "country": "Argentina",
    "flagCode": "ar",
    "flagUrl": "https://flagcdn.com/w80/ar.png",
    "position": "Striker",
    "league": "Serie A",
    "club": "Inter Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Lautaro_Martinez_Argentina_v_Spain_19_July_2026-049_%28cropped%29.jpg/500px-Lautaro_Martinez_Argentina_v_Spain_19_July_2026-049_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/FC_Internazionale_Milano_2021.svg/500px-FC_Internazionale_Milano_2021.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Current Star",
    "info": "Inter Milan captain and 2024 Copa America Golden Boot winner with Argentina.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 89,
    "rarity": "Epic",
    "clubsPlayed": [
      "Inter Milan"
    ]
  },
  {
    "name": "Nicolo Barella",
    "country": "Italy",
    "flagCode": "it",
    "flagUrl": "https://flagcdn.com/w80/it.png",
    "position": "Midfielder",
    "league": "Serie A",
    "club": "Inter Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Nicol%C3%B2_Barella_in_2021_%28cropped_2%29.jpg/500px-Nicol%C3%B2_Barella_in_2021_%28cropped_2%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/FC_Internazionale_Milano_2021.svg/500px-FC_Internazionale_Milano_2021.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Current Star",
    "info": "Relentless Italian midfielder and UEFA Euro 2020 champion.",
    "jerseyNumber": 23,
    "isIcon": false,
    "rating": 87,
    "rarity": "Rare",
    "clubsPlayed": [
      "Inter Milan"
    ]
  },
  {
    "name": "Paulo Dybala",
    "country": "Argentina",
    "flagCode": "ar",
    "flagUrl": "https://flagcdn.com/w80/ar.png",
    "position": "Forward",
    "league": "Serie A",
    "club": "Roma",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/b/b3/%D0%9C%D0%B0%D1%82%D1%87_%C2%AB%D0%94%D0%B8%D0%BD%D0%B0%D0%BC%D0%BE%C2%BB_-_%C2%AB%D0%AE%D0%B2%D0%B5%D0%BD%D1%82%D1%83%D1%81%C2%BB_0-2._20_%D0%BE%D0%BA%D1%82%D1%8F%D0%B1%D1%80%D1%8F_2020_%D0%B3%D0%BE%D0%B4%D0%B0_%E2%80%94_1153905_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/f/f7/AS_Roma_logo_%282017%29.svg/500px-AS_Roma_logo_%282017%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Current Star",
    "info": "Silky left-footed Argentine forward and 2022 World Cup winner.",
    "jerseyNumber": 21,
    "isIcon": false,
    "rating": 84,
    "rarity": "Common",
    "clubsPlayed": [
      "Juventus",
      "Roma"
    ]
  },
  {
    "name": "Rafael Leao",
    "country": "Portugal",
    "flagCode": "pt",
    "flagUrl": "https://flagcdn.com/w80/pt.png",
    "position": "Left Winger",
    "league": "Serie A",
    "club": "AC Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Rafael_Leao_Croatia_v_Portugal_2_July_2026-187_%28cropped%29.jpg/500px-Rafael_Leao_Croatia_v_Portugal_2_July_2026-187_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/500px-Logo_of_AC_Milan.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Current Star",
    "info": "2021-22 Serie A MVP who spearheaded AC Milan's Scudetto triumph.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 86,
    "rarity": "Rare",
    "clubsPlayed": [
      "Sporting CP",
      "AC Milan"
    ]
  },
  {
    "name": "Ousmane Dembele",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Forward",
    "league": "Ligue 1",
    "club": "PSG",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Ousmane_Dembele_France_v_Senegal_16_June_2026-341_%28cropped%29.jpg/500px-Ousmane_Dembele_France_v_Senegal_16_June_2026-341_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a7/Paris_Saint-Germain_F.C..svg/500px-Paris_Saint-Germain_F.C..svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/9f7z9d1742983155.png",
    "status": "Current Star",
    "info": "Two-footed French winger and 2018 World Cup winner starring for Paris Saint-Germain.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 89,
    "rarity": "Epic",
    "clubsPlayed": [
      "Borussia Dortmund",
      "Barcelona",
      "PSG"
    ]
  },
  {
    "name": "Achraf Hakimi",
    "country": "Morocco",
    "flagCode": "ma",
    "flagUrl": "https://flagcdn.com/w80/ma.png",
    "position": "Defender",
    "league": "Ligue 1",
    "club": "PSG",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Achraf_Hakimi_Morocco_v_Norway_7_June_2026-32.jpg/500px-Achraf_Hakimi_Morocco_v_Norway_7_June_2026-32.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a7/Paris_Saint-Germain_F.C..svg/500px-Paris_Saint-Germain_F.C..svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/9f7z9d1742983155.png",
    "status": "Current Star",
    "info": "Flying Moroccan right-back who helped Morocco reach the 2022 World Cup semi-finals.",
    "jerseyNumber": 2,
    "isIcon": false,
    "rating": 88,
    "rarity": "Epic",
    "clubsPlayed": [
      "Real Madrid",
      "Borussia Dortmund",
      "Inter Milan",
      "PSG"
    ]
  },
  {
    "name": "Khvicha Kvaratskhelia",
    "country": "Georgia",
    "flagCode": "ge",
    "flagUrl": "https://flagcdn.com/w80/ge.png",
    "position": "Left Winger",
    "league": "Ligue 1",
    "club": "PSG",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Kvaratskhelia_asse_psg_2425.png/500px-Kvaratskhelia_asse_psg_2425.png",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a7/Paris_Saint-Germain_F.C..svg/500px-Paris_Saint-Germain_F.C..svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/9f7z9d1742983155.png",
    "status": "Current Star",
    "info": "Georgian dribbler named Serie A MVP in Napoli's 2023 title run before joining PSG.",
    "jerseyNumber": 7,
    "isIcon": false,
    "rating": 87,
    "rarity": "Rare",
    "clubsPlayed": [
      "Napoli",
      "PSG"
    ]
  },
  {
    "name": "Jamal Musiala",
    "country": "Germany",
    "flagCode": "de",
    "flagUrl": "https://flagcdn.com/w80/de.png",
    "position": "Attacking Midfielder",
    "league": "Bundesliga",
    "club": "Bayern Munich",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Jamal_Musiala_Ecuador_v_Germany_25_June_2026-174_%28cropped%29.jpg/500px-Jamal_Musiala_Ecuador_v_Germany_25_June_2026-174_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png",
    "status": "Current Star",
    "info": "Silky German playmaker and Euro 2024 Golden Boot co-winner.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 90,
    "rarity": "Legendary",
    "clubsPlayed": [
      "Bayern Munich"
    ]
  },
  {
    "name": "Bernardo Silva",
    "country": "Portugal",
    "flagCode": "pt",
    "flagUrl": "https://flagcdn.com/w80/pt.png",
    "position": "Midfielder",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Bernardo_Silva_Croatia_v_Portugal_2_July_2026-238.jpg/500px-Bernardo_Silva_Croatia_v_Portugal_2_July_2026-238.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Portuguese technician and multi-time Premier League champion who joined Real Madrid in 2026.",
    "jerseyNumber": 20,
    "isIcon": false,
    "rating": 88,
    "rarity": "Epic",
    "clubsPlayed": [
      "Benfica",
      "Manchester City",
      "Real Madrid"
    ]
  },
  {
    "name": "Florian Wirtz",
    "country": "Germany",
    "flagCode": "de",
    "flagUrl": "https://flagcdn.com/w80/de.png",
    "position": "Attacking Midfielder",
    "league": "Premier League",
    "club": "Liverpool",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Florian_Wirtz_Ecuador_v_Germany_25_June_2026-181_%28cropped%29.jpg/500px-Florian_Wirtz_Ecuador_v_Germany_25_June_2026-181_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/500px-Liverpool_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "German playmaker who inspired Bayer Leverkusen's unbeaten 2023-24 Bundesliga title.",
    "jerseyNumber": 7,
    "isIcon": false,
    "rating": 89,
    "rarity": "Epic",
    "clubsPlayed": [
      "Bayer Leverkusen",
      "Liverpool"
    ]
  },
  {
    "name": "Viktor Gyokeres",
    "country": "Sweden",
    "flagCode": "se",
    "flagUrl": "https://flagcdn.com/w80/se.png",
    "position": "Striker",
    "league": "Premier League",
    "club": "Arsenal",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Viktor_Gyokeres_France_v_Sweden_6.30.26-123_%28cropped%29.jpg/500px-Viktor_Gyokeres_France_v_Sweden_6.30.26-123_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/500px-Arsenal_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Powerful Swedish striker who topped Europe's scoring charts at Sporting CP.",
    "jerseyNumber": 14,
    "isIcon": false,
    "rating": 87,
    "rarity": "Rare",
    "clubsPlayed": [
      "Sporting CP",
      "Arsenal"
    ]
  },
  {
    "name": "Victor Osimhen",
    "country": "Nigeria",
    "flagCode": "ng",
    "flagUrl": "https://flagcdn.com/w80/ng.png",
    "position": "Striker",
    "league": "Turkish Super Lig",
    "club": "Galatasaray",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Victor-osimhen-nigeria-2024-3-4.jpg/500px-Victor-osimhen-nigeria-2024-3-4.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Galatasaray_S.K._Logo_2026_5-stars.svg/500px-Galatasaray_S.K._Logo_2026_5-stars.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/dikktz1785779891.png",
    "status": "Current Star",
    "info": "African Footballer of the Year who led Napoli to their first Scudetto in 33 years.",
    "jerseyNumber": 45,
    "isIcon": false,
    "rating": 87,
    "rarity": "Rare",
    "clubsPlayed": [
      "Napoli",
      "Galatasaray"
    ]
  },
  {
    "name": "Julian Alvarez",
    "country": "Argentina",
    "flagCode": "ar",
    "flagUrl": "https://flagcdn.com/w80/ar.png",
    "position": "Forward",
    "league": "La Liga",
    "club": "Atletico Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Julian_Alvarez_Argentina_v_Spain_19_July_2026-052_%28cropped%29.jpg/500px-Julian_Alvarez_Argentina_v_Spain_19_July_2026-052_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/f/f9/Atletico_Madrid_Logo_2024.svg/500px-Atletico_Madrid_Logo_2024.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Tireless Argentine forward who won the World Cup, Copa America, and Champions League.",
    "jerseyNumber": 19,
    "isIcon": false,
    "rating": 88,
    "rarity": "Epic",
    "clubsPlayed": [
      "Manchester City",
      "Atletico Madrid"
    ]
  },
  {
    "name": "Alexis Mac Allister",
    "country": "Argentina",
    "flagCode": "ar",
    "flagUrl": "https://flagcdn.com/w80/ar.png",
    "position": "Midfielder",
    "league": "Premier League",
    "club": "Liverpool",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Alexis_Mac_Allister_Argentina_v_Spain_19_July_2026-162_%28cropped%29.jpg/500px-Alexis_Mac_Allister_Argentina_v_Spain_19_July_2026-162_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/500px-Liverpool_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Intelligent Argentine central midfielder and 2022 World Cup champion.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 86,
    "rarity": "Rare",
    "clubsPlayed": [
      "Liverpool"
    ]
  },
  {
    "name": "Enzo Fernandez",
    "country": "Argentina",
    "flagCode": "ar",
    "flagUrl": "https://flagcdn.com/w80/ar.png",
    "position": "Midfielder",
    "league": "Premier League",
    "club": "Manchester City",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Enzo_Fernandez_Argentina_v_Spain_19_July_2026-050_%28cropped%29.jpg/500px-Enzo_Fernandez_Argentina_v_Spain_19_July_2026-050_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/e/eb/Manchester_City_FC_badge.svg/500px-Manchester_City_FC_badge.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "2022 World Cup Young Player of the Tournament who moved from Chelsea to Manchester City in 2026.",
    "jerseyNumber": 17,
    "isIcon": false,
    "rating": 87,
    "rarity": "Rare",
    "clubsPlayed": [
      "Benfica",
      "Chelsea",
      "Manchester City"
    ]
  },
  {
    "name": "Emiliano Martinez",
    "country": "Argentina",
    "flagCode": "ar",
    "flagUrl": "https://flagcdn.com/w80/ar.png",
    "position": "Goalkeeper",
    "league": "Premier League",
    "club": "Chelsea",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Emiliano_Martinez_Argentina_v_Spain_19_July_2026-269.jpg/500px-Emiliano_Martinez_Argentina_v_Spain_19_July_2026-269.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/500px-Chelsea_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Two-time Yashin Trophy winner and World Cup hero who joined Chelsea in 2026.",
    "jerseyNumber": 1,
    "isIcon": false,
    "rating": 87,
    "rarity": "Rare",
    "clubsPlayed": [
      "Arsenal",
      "Aston Villa",
      "Chelsea"
    ]
  },
  {
    "name": "Alisson Becker",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Goalkeeper",
    "league": "Premier League",
    "club": "Liverpool",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Alisson_Becker_Brazil_V_Morocco_13_June_2026-117_%28cropped%29.jpg/500px-Alisson_Becker_Brazil_V_Morocco_13_June_2026-117_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/500px-Liverpool_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Brazilian shot-stopper who won the Premier League, Champions League, and Yashin Trophy.",
    "jerseyNumber": 1,
    "isIcon": false,
    "rating": 88,
    "rarity": "Epic",
    "clubsPlayed": [
      "Roma",
      "Liverpool"
    ]
  },
  {
    "name": "Gianluigi Donnarumma",
    "country": "Italy",
    "flagCode": "it",
    "flagUrl": "https://flagcdn.com/w80/it.png",
    "position": "Goalkeeper",
    "league": "Premier League",
    "club": "Manchester City",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Norway_Italy_-_June_2025_A_17_%28Gianluigi_Donnarumma%29.jpg/500px-Norway_Italy_-_June_2025_A_17_%28Gianluigi_Donnarumma%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/e/eb/Manchester_City_FC_badge.svg/500px-Manchester_City_FC_badge.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Euro 2020 Player of the Tournament and Italian goalkeeper starring for Manchester City.",
    "jerseyNumber": 1,
    "isIcon": false,
    "rating": 89,
    "rarity": "Epic",
    "clubsPlayed": [
      "AC Milan",
      "PSG",
      "Manchester City"
    ]
  },
  {
    "name": "Jan Oblak",
    "country": "Slovenia",
    "flagCode": "si",
    "flagUrl": "https://flagcdn.com/w80/si.png",
    "position": "Goalkeeper",
    "league": "La Liga",
    "club": "Atletico Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/Jan_Oblak_2019.jpg/500px-Jan_Oblak_2019.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/f/f9/Atletico_Madrid_Logo_2024.svg/500px-Atletico_Madrid_Logo_2024.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Long-serving Slovenian goalkeeper with a record five Zamora Trophies in La Liga.",
    "jerseyNumber": 13,
    "isIcon": false,
    "rating": 87,
    "rarity": "Rare",
    "clubsPlayed": [
      "Benfica",
      "Atletico Madrid"
    ]
  },
  {
    "name": "Marquinhos",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Defender",
    "league": "Ligue 1",
    "club": "PSG",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Marquinhos_Brazil_V_Morocco_13_June_2026-153_%28cropped%29.jpg/500px-Marquinhos_Brazil_V_Morocco_13_June_2026-153_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a7/Paris_Saint-Germain_F.C..svg/500px-Paris_Saint-Germain_F.C..svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/9f7z9d1742983155.png",
    "status": "Current Star",
    "info": "Paris Saint-Germain's all-time appearance leader and longtime captain.",
    "jerseyNumber": 5,
    "isIcon": false,
    "rating": 86,
    "rarity": "Rare",
    "clubsPlayed": [
      "Roma",
      "PSG"
    ]
  },
  {
    "name": "Ruben Dias",
    "country": "Portugal",
    "flagCode": "pt",
    "flagUrl": "https://flagcdn.com/w80/pt.png",
    "position": "Defender",
    "league": "Premier League",
    "club": "Manchester City",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Ruben_Dias_Croatia_v_Portugal_2_July_2026-228_%28cropped%29.jpg/500px-Ruben_Dias_Croatia_v_Portugal_2_July_2026-228_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/e/eb/Manchester_City_FC_badge.svg/500px-Manchester_City_FC_badge.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "FWA Footballer of the Year in his debut Premier League campaign at Manchester City.",
    "jerseyNumber": 3,
    "isIcon": false,
    "rating": 87,
    "rarity": "Rare",
    "clubsPlayed": [
      "Benfica",
      "Manchester City"
    ]
  },
  {
    "name": "Josko Gvardiol",
    "country": "Croatia",
    "flagCode": "hr",
    "flagUrl": "https://flagcdn.com/w80/hr.png",
    "position": "Defender",
    "league": "Premier League",
    "club": "Manchester City",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Josko_Gvardiol_Croatia_v_Portugal_2_July_2026-262.jpg/500px-Josko_Gvardiol_Croatia_v_Portugal_2_July_2026-262.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/e/eb/Manchester_City_FC_badge.svg/500px-Manchester_City_FC_badge.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Versatile Croatian defender who starred at the 2022 World Cup.",
    "jerseyNumber": 24,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Manchester City"
    ]
  },
  {
    "name": "Theo Hernandez",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Defender",
    "league": "Saudi Pro League",
    "club": "Al Hilal",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Theo_Hernandez_France_v_Sweden_6.30.26-245.jpg/500px-Theo_Hernandez_France_v_Sweden_6.30.26-245.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Al_Hilal_SFC_Logo.svg/500px-Al_Hilal_SFC_Logo.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/w67i621701772123.png",
    "status": "Current Star",
    "info": "Flying French left-back who joined Al-Hilal in the Saudi Pro League.",
    "jerseyNumber": 19,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Real Madrid",
      "AC Milan",
      "Al Hilal"
    ]
  },
  {
    "name": "Alessandro Bastoni",
    "country": "Italy",
    "flagCode": "it",
    "flagUrl": "https://flagcdn.com/w80/it.png",
    "position": "Defender",
    "league": "Serie A",
    "club": "Inter Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Norway_Italy_-_June_2025_A_36_%28cropped%29.jpg/500px-Norway_Italy_-_June_2025_A_36_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/FC_Internazionale_Milano_2021.svg/500px-FC_Internazionale_Milano_2021.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Current Star",
    "info": "Ball-playing Italian centre-back and cornerstone of Inter Milan's defense.",
    "jerseyNumber": 95,
    "isIcon": false,
    "rating": 87,
    "rarity": "Rare",
    "clubsPlayed": [
      "Inter Milan"
    ]
  },
  {
    "name": "Eduardo Camavinga",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Midfielder",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Ofrenda_de_la_Liga_y_la_Champions-13-L.Mill%C3%A1n_%2852109790215%29_%28cropped%29.jpg/500px-Ofrenda_de_la_Liga_y_la_Champions-13-L.Mill%C3%A1n_%2852109790215%29_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Athletic French midfielder with two Champions League titles early in his career.",
    "jerseyNumber": 6,
    "isIcon": false,
    "rating": 84,
    "rarity": "Common",
    "clubsPlayed": [
      "Real Madrid"
    ]
  },
  {
    "name": "Aurelien Tchouameni",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Defensive Midfielder",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Aurelien_Tchouameni_France_v_Senegal_16_June_2026-447_%28cropped%29.jpg/500px-Aurelien_Tchouameni_France_v_Senegal_16_June_2026-447_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Powerful French holding midfielder for Real Madrid and Les Bleus.",
    "jerseyNumber": 14,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Real Madrid"
    ]
  },
  {
    "name": "Nico Williams",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Left Winger",
    "league": "La Liga",
    "club": "Athletic Bilbao",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Nico_Williams_Argentina_v_Spain_19_July_2026-196_%28cropped%29.jpg/500px-Nico_Williams_Argentina_v_Spain_19_July_2026-196_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/9/98/Club_Athletic_Bilbao_logo.svg/500px-Club_Athletic_Bilbao_logo.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Electric Spanish winger who scored in Spain's UEFA Euro 2024 final victory.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Athletic Bilbao"
    ]
  },
  {
    "name": "Dani Olmo",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Attacking Midfielder",
    "league": "La Liga",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/Dani_Olmo_France_v_Spain_7.24.26-176_%28cropped%29.jpg/500px-Dani_Olmo_France_v_Spain_7.24.26-176_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Technical Spanish playmaker and Euro 2024 Golden Boot co-winner.",
    "jerseyNumber": 20,
    "isIcon": false,
    "rating": 84,
    "rarity": "Common",
    "clubsPlayed": [
      "Barcelona"
    ]
  },
  {
    "name": "Pau Cubarsi",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Defender",
    "league": "La Liga",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Pau_Cubarsi_Argentina_v_Spain_19_July_2026-181_%28cropped%29.jpg/500px-Pau_Cubarsi_Argentina_v_Spain_19_July_2026-181_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Composed teenage La Masia centre-back and Olympic gold medalist with Spain.",
    "jerseyNumber": 5,
    "isIcon": false,
    "rating": 82,
    "rarity": "Common",
    "clubsPlayed": [
      "Barcelona"
    ]
  },
  {
    "name": "Joshua Kimmich",
    "country": "Germany",
    "flagCode": "de",
    "flagUrl": "https://flagcdn.com/w80/de.png",
    "position": "Midfielder",
    "league": "Bundesliga",
    "club": "Bayern Munich",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Joshua_Kimmich_Ecuador_v_Germany_25_June_2026-149.jpg/500px-Joshua_Kimmich_Ecuador_v_Germany_25_June_2026-149.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png",
    "status": "Current Star",
    "info": "Versatile German international equally adept at right-back and defensive midfield.",
    "jerseyNumber": 6,
    "isIcon": false,
    "rating": 88,
    "rarity": "Epic",
    "clubsPlayed": [
      "Bayern Munich"
    ]
  },
  {
    "name": "Alphonso Davies",
    "country": "Canada",
    "flagCode": "ca",
    "flagUrl": "https://flagcdn.com/w80/ca.png",
    "position": "Defender",
    "league": "Bundesliga",
    "club": "Bayern Munich",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Alphonso_Davies_Canada_v_Qatar_18_June_2026-007_%28cropped%29.jpg/500px-Alphonso_Davies_Canada_v_Qatar_18_June_2026-007_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png",
    "status": "Current Star",
    "info": "Canadian speedster who scored Canada's first-ever men's World Cup goal.",
    "jerseyNumber": 19,
    "isIcon": false,
    "rating": 84,
    "rarity": "Common",
    "clubsPlayed": [
      "Bayern Munich"
    ]
  },
  {
    "name": "Michael Olise",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Right Winger",
    "league": "Bundesliga",
    "club": "Bayern Munich",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Michael_Olise_France_v_Senegal_16_June_2026-307_%28cropped%29.jpg/500px-Michael_Olise_France_v_Senegal_16_June_2026-307_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png",
    "status": "Current Star",
    "info": "Silky left-footed French winger who dazzled in England before joining Bayern Munich.",
    "jerseyNumber": 17,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Bayern Munich"
    ]
  },
  {
    "name": "Bradley Barcola",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Left Winger",
    "league": "Premier League",
    "club": "Liverpool",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Bradley_Barcola_France_v_Spain_7.24.26-112_%28cropped%29.jpg/500px-Bradley_Barcola_France_v_Spain_7.24.26-112_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/500px-Liverpool_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Pacey French winger who joined Liverpool from PSG in 2026.",
    "jerseyNumber": 29,
    "isIcon": false,
    "rating": 86,
    "rarity": "Rare",
    "clubsPlayed": [
      "PSG",
      "Liverpool"
    ]
  },
  {
    "name": "Vitinha",
    "country": "Portugal",
    "flagCode": "pt",
    "flagUrl": "https://flagcdn.com/w80/pt.png",
    "position": "Midfielder",
    "league": "Ligue 1",
    "club": "PSG",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Vitinha_Croatia_v_Portugal_2_July_2026-183.jpg/500px-Vitinha_Croatia_v_Portugal_2_July_2026-183.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a7/Paris_Saint-Germain_F.C..svg/500px-Paris_Saint-Germain_F.C..svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/9f7z9d1742983155.png",
    "status": "Current Star",
    "info": "Tempo-setting Portuguese midfielder central to PSG's European campaigns.",
    "jerseyNumber": 17,
    "isIcon": false,
    "rating": 87,
    "rarity": "Rare",
    "clubsPlayed": [
      "Porto",
      "PSG"
    ]
  },
  {
    "name": "Joao Neves",
    "country": "Portugal",
    "flagCode": "pt",
    "flagUrl": "https://flagcdn.com/w80/pt.png",
    "position": "Midfielder",
    "league": "Ligue 1",
    "club": "PSG",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Joao_Neves_Croatia_v_Portugal_2_July_2026-102_%28cropped%29.jpg/500px-Joao_Neves_Croatia_v_Portugal_2_July_2026-102_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a7/Paris_Saint-Germain_F.C..svg/500px-Paris_Saint-Germain_F.C..svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/9f7z9d1742983155.png",
    "status": "Current Star",
    "info": "Tenacious Portuguese midfielder who broke through at Benfica before signing for PSG.",
    "jerseyNumber": 87,
    "isIcon": false,
    "rating": 84,
    "rarity": "Common",
    "clubsPlayed": [
      "Benfica",
      "PSG"
    ]
  },
  {
    "name": "Bruno Guimaraes",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Midfielder",
    "league": "Premier League",
    "club": "Arsenal",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Bruno_Guimaraes_Brazil_V_Morocco_13_June_2026-78_%28cropped%29.jpg/500px-Bruno_Guimaraes_Brazil_V_Morocco_13_June_2026-78_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/500px-Arsenal_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Current Star",
    "info": "Dynamic Brazilian midfielder who joined Arsenal from Newcastle United in 2026.",
    "jerseyNumber": 39,
    "isIcon": false,
    "rating": 86,
    "rarity": "Rare",
    "clubsPlayed": [
      "Newcastle United",
      "Arsenal"
    ]
  },
  {
    "name": "Ollie Watkins",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Striker",
    "league": "Saudi Pro League",
    "club": "Al Hilal",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Ollie_Watkins_England_v_Ghana_23_June_2026-035.jpg/500px-Ollie_Watkins_England_v_Ghana_23_June_2026-035.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Al_Hilal_SFC_Logo.svg/500px-Al_Hilal_SFC_Logo.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/w67i621701772123.png",
    "status": "Current Star",
    "info": "Clinical English striker and Euro 2024 hero who moved to Al-Hilal.",
    "jerseyNumber": 11,
    "isIcon": false,
    "rating": 82,
    "rarity": "Common",
    "clubsPlayed": [
      "Aston Villa",
      "Al Hilal"
    ]
  },
  {
    "name": "Rodrygo",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Right Winger",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Rodrygo_2023_%28cropped%29.jpg/500px-Rodrygo_2023_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Current Star",
    "info": "Clutch Brazilian forward famous for decisive UEFA Champions League knockout goals.",
    "jerseyNumber": 11,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Santos",
      "Real Madrid"
    ]
  },
  {
    "name": "Christian Pulisic",
    "country": "United States",
    "flagCode": "us",
    "flagUrl": "https://flagcdn.com/w80/us.png",
    "position": "Forward",
    "league": "Serie A",
    "club": "AC Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Christian_Pulisic_USMNT_v_Belgium_Mar_28_2026-73_%28cropped%29.jpg/500px-Christian_Pulisic_USMNT_v_Belgium_Mar_28_2026-73_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/500px-Logo_of_AC_Milan.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Current Star",
    "info": "USMNT star and UEFA Champions League winner shining for AC Milan.",
    "jerseyNumber": 11,
    "isIcon": false,
    "rating": 83,
    "rarity": "Common",
    "clubsPlayed": [
      "Borussia Dortmund",
      "Chelsea",
      "AC Milan"
    ]
  },
  {
    "name": "Luka Modric",
    "country": "Croatia",
    "flagCode": "hr",
    "flagUrl": "https://flagcdn.com/w80/hr.png",
    "position": "Midfielder",
    "league": "Serie A",
    "club": "AC Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Luka_Modric_Croatia_v_Portugal_2_July_2026-055.jpg/500px-Luka_Modric_Croatia_v_Portugal_2_July_2026-055.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/500px-Logo_of_AC_Milan.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Current Star",
    "info": "2018 Ballon d'Or winner and six-time Champions League champion playing for AC Milan.",
    "jerseyNumber": 14,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Tottenham",
      "Real Madrid",
      "AC Milan"
    ]
  },
  {
    "name": "Karim Benzema",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Striker",
    "league": "Saudi Pro League",
    "club": "Al Hilal",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Karim_Benzema_vs._FC_Schalke_04_%2816647992937%29.jpg/500px-Karim_Benzema_vs._FC_Schalke_04_%2816647992937%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Al_Hilal_SFC_Logo.svg/500px-Al_Hilal_SFC_Logo.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/w67i621701772123.png",
    "status": "Current Star",
    "info": "2022 Ballon d'Or winner who joined Al-Hilal in the Saudi Pro League.",
    "jerseyNumber": 90,
    "isIcon": false,
    "rating": 84,
    "rarity": "Common",
    "clubsPlayed": [
      "Real Madrid",
      "Al-Ittihad",
      "Al Hilal"
    ]
  },
  {
    "name": "Manuel Neuer",
    "country": "Germany",
    "flagCode": "de",
    "flagUrl": "https://flagcdn.com/w80/de.png",
    "position": "Goalkeeper",
    "league": "Bundesliga",
    "club": "Bayern Munich",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Manuel_Neuer_Ecuador_v_Germany_25_June_2026-148.jpg/500px-Manuel_Neuer_Ecuador_v_Germany_25_June_2026-148.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png",
    "status": "Current Star",
    "info": "2014 World Cup winner who revolutionized the modern sweeper-keeper role.",
    "jerseyNumber": 1,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Bayern Munich"
    ]
  },
  {
    "name": "Toni Kroos",
    "country": "Germany",
    "flagCode": "de",
    "flagUrl": "https://flagcdn.com/w80/de.png",
    "position": "Midfielder",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Toni_Kroos_Real_Madrid_2021.jpg/500px-Toni_Kroos_Real_Madrid_2021.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Icon",
    "info": "Six-time Champions League winner and 2014 World Cup champion known for surgical passing.",
    "jerseyNumber": 8,
    "isIcon": true,
    "rating": 91,
    "rarity": "Icon",
    "clubsPlayed": [
      "Bayern Munich",
      "Real Madrid"
    ]
  },
  {
    "name": "Pele",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Forward",
    "league": "Brazilian Serie A",
    "club": "Santos",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/5/5e/Pele_con_brasil_%28cropped%29.jpg",
    "clubLogoUrl": "https://upload.wikimedia.org/wikipedia/commons/0/0e/Santos_Futebol_Clube_logo_%28with_stars_and_crown%29.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/lywv7t1766787179.png",
    "status": "Icon",
    "info": "The only player in history to win three FIFA World Cups (1958, 1962, 1970).",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 97,
    "rarity": "Icon",
    "clubsPlayed": [
      "Santos"
    ]
  },
  {
    "name": "Diego Maradona",
    "country": "Argentina",
    "flagCode": "ar",
    "flagUrl": "https://flagcdn.com/w80/ar.png",
    "position": "Attacking Midfielder",
    "league": "Serie A",
    "club": "Napoli",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/4/48/Argentina_celebrando_copa_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/SSC_Napoli_2025_%28white_and_azure%29.svg/500px-SSC_Napoli_2025_%28white_and_azure%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Icon",
    "info": "1986 World Cup icon who inspired Napoli to their first two Serie A titles.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 97,
    "rarity": "Icon",
    "clubsPlayed": [
      "Barcelona",
      "Napoli"
    ]
  },
  {
    "name": "Zinedine Zidane",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Attacking Midfielder",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/f/f3/Zinedine_Zidane_by_Tasnim_03.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Icon",
    "info": "1998 Ballon d'Or winner and World Cup champion famed for elegance and big-game volleys.",
    "jerseyNumber": 5,
    "isIcon": true,
    "rating": 95,
    "rarity": "Icon",
    "clubsPlayed": [
      "Juventus",
      "Real Madrid"
    ]
  },
  {
    "name": "Ronaldinho",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Forward",
    "league": "La Liga",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/2019_-_Press_conferences_-_Day_1_ENX_6950_%2849019873887%29_%28cropped%29.jpg/500px-2019_-_Press_conferences_-_Day_1_ENX_6950_%2849019873887%29_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Icon",
    "info": "2005 Ballon d'Or winner whose joyful flair defined an era at FC Barcelona.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 94,
    "rarity": "Icon",
    "clubsPlayed": [
      "PSG",
      "Barcelona",
      "AC Milan"
    ]
  },
  {
    "name": "Ronaldo Nazario",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Striker",
    "league": "Serie A",
    "club": "Inter Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/12.12.2025_%E2%80%93_Cerim%C3%B4nia_de_lan%C3%A7amento_do_SBT_News_-_54980664160_%28cropped2%29.jpg/500px-12.12.2025_%E2%80%93_Cerim%C3%B4nia_de_lan%C3%A7amento_do_SBT_News_-_54980664160_%28cropped2%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/FC_Internazionale_Milano_2021.svg/500px-FC_Internazionale_Milano_2021.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Icon",
    "info": "Two-time Ballon d'Or and World Cup winner nicknamed O Fenomeno.",
    "jerseyNumber": 9,
    "isIcon": true,
    "rating": 95,
    "rarity": "Icon",
    "clubsPlayed": [
      "Barcelona",
      "Inter Milan",
      "Real Madrid",
      "AC Milan"
    ]
  },
  {
    "name": "Johan Cruyff",
    "country": "Netherlands",
    "flagCode": "nl",
    "flagUrl": "https://flagcdn.com/w80/nl.png",
    "position": "Forward",
    "league": "Eredivisie",
    "club": "Ajax",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Johan_Cruijff_%281974%29.jpg/500px-Johan_Cruijff_%281974%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Logo_AFC_Ajax_%281928-1991%2C_2025-%29.png/500px-Logo_AFC_Ajax_%281928-1991%2C_2025-%29.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/5cdsu21725984946.png",
    "status": "Icon",
    "info": "Three-time Ballon d'Or winner and pioneer of Total Football with Ajax and the Netherlands.",
    "jerseyNumber": 14,
    "isIcon": true,
    "rating": 95,
    "rarity": "Icon",
    "clubsPlayed": [
      "Ajax",
      "Barcelona"
    ]
  },
  {
    "name": "Thierry Henry",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Striker",
    "league": "Premier League",
    "club": "Arsenal",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Thierry_Henry_%2851649035951%29_%28cropped%29.jpg/500px-Thierry_Henry_%2851649035951%29_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/500px-Arsenal_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "Arsenal's all-time top goalscorer and centerpiece of the unbeaten 2003-04 Invincibles.",
    "jerseyNumber": 14,
    "isIcon": true,
    "rating": 93,
    "rarity": "Icon",
    "clubsPlayed": [
      "Juventus",
      "Arsenal",
      "Barcelona"
    ]
  },
  {
    "name": "Paolo Maldini",
    "country": "Italy",
    "flagCode": "it",
    "flagUrl": "https://flagcdn.com/w80/it.png",
    "position": "Defender",
    "league": "Serie A",
    "club": "AC Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Paolo_Maldini_AC_Milan_Technical_director_2018.jpg/500px-Paolo_Maldini_AC_Milan_Technical_director_2018.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/500px-Logo_of_AC_Milan.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Icon",
    "info": "One-club AC Milan icon who won five European Cups / Champions League titles.",
    "jerseyNumber": 3,
    "isIcon": true,
    "rating": 94,
    "rarity": "Icon",
    "clubsPlayed": [
      "AC Milan"
    ]
  },
  {
    "name": "Andrea Pirlo",
    "country": "Italy",
    "flagCode": "it",
    "flagUrl": "https://flagcdn.com/w80/it.png",
    "position": "Midfielder",
    "league": "Serie A",
    "club": "AC Milan",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/6/6e/20150616_-_Portugal_-_Italie_-_Gen%C3%A8ve_-_Andrea_Pirlo_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/500px-Logo_of_AC_Milan.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Icon",
    "info": "World Cup-winning deep-lying playmaker celebrated for composure and free kicks.",
    "jerseyNumber": 21,
    "isIcon": true,
    "rating": 92,
    "rarity": "Icon",
    "clubsPlayed": [
      "Inter Milan",
      "AC Milan",
      "Juventus"
    ]
  },
  {
    "name": "Xavi Hernandez",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Midfielder",
    "league": "La Liga",
    "club": "Barcelona",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/1/1f/Xavi%2C_Persepolis_vs._Al_Sadd%2C_20190520_02_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Icon",
    "info": "Midfield metronome of Spain's golden era and Barcelona's tiki-taka dynasty.",
    "jerseyNumber": 6,
    "isIcon": true,
    "rating": 93,
    "rarity": "Icon",
    "clubsPlayed": [
      "Barcelona"
    ]
  },
  {
    "name": "Andres Iniesta",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Midfielder",
    "league": "La Liga",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Andr%C3%A9s_Iniesta_Argentina_v_Spain_19_July_2026-034_%28cropped%29.jpg/500px-Andr%C3%A9s_Iniesta_Argentina_v_Spain_19_July_2026-034_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Icon",
    "info": "Scored Spain's 2010 World Cup-winning goal and won nine La Liga titles with Barcelona.",
    "jerseyNumber": 8,
    "isIcon": true,
    "rating": 93,
    "rarity": "Icon",
    "clubsPlayed": [
      "Barcelona"
    ]
  },
  {
    "name": "David Beckham",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Midfielder",
    "league": "Premier League",
    "club": "Manchester United",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/David_Beckham_UNICEF_%28cropped2%29.jpg/500px-David_Beckham_UNICEF_%28cropped2%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/500px-Manchester_United_FC_crest.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "Global football icon famous for bending free kicks and crossing precision at Man United.",
    "jerseyNumber": 7,
    "isIcon": true,
    "rating": 89,
    "rarity": "Icon",
    "clubsPlayed": [
      "Manchester United",
      "Real Madrid",
      "AC Milan",
      "PSG"
    ]
  },
  {
    "name": "Kaka",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Attacking Midfielder",
    "league": "Serie A",
    "club": "AC Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Kak%C3%A1_visited_Stadium_St._Petersburg.jpg/500px-Kak%C3%A1_visited_Stadium_St._Petersburg.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/500px-Logo_of_AC_Milan.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Icon",
    "info": "2007 Ballon d'Or winner who led AC Milan to Champions League glory.",
    "jerseyNumber": 22,
    "isIcon": true,
    "rating": 91,
    "rarity": "Icon",
    "clubsPlayed": [
      "AC Milan",
      "Real Madrid"
    ]
  },
  {
    "name": "Steven Gerrard",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Midfielder",
    "league": "Premier League",
    "club": "Liverpool",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/d/d5/Steven_Gerrard_2018.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/500px-Liverpool_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "Inspirational Liverpool captain who engineered the 2005 Miracle of Istanbul.",
    "jerseyNumber": 8,
    "isIcon": true,
    "rating": 90,
    "rarity": "Icon",
    "clubsPlayed": [
      "Liverpool"
    ]
  },
  {
    "name": "Frank Lampard",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Midfielder",
    "league": "Premier League",
    "club": "Chelsea",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/8/8c/Frank_Lampard_2019.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/500px-Chelsea_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "Chelsea's all-time top goalscorer from central midfield with 211 goals.",
    "jerseyNumber": 8,
    "isIcon": true,
    "rating": 90,
    "rarity": "Icon",
    "clubsPlayed": [
      "West Ham",
      "Chelsea",
      "Manchester City"
    ]
  },
  {
    "name": "Wayne Rooney",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Forward",
    "league": "Premier League",
    "club": "Manchester United",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Wayne_Rooney_%2850121495731%29_%28cropped%29.jpg/500px-Wayne_Rooney_%2850121495731%29_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/500px-Manchester_United_FC_crest.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "Manchester United's all-time leading scorer and five-time Premier League champion.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 90,
    "rarity": "Icon",
    "clubsPlayed": [
      "Manchester United"
    ]
  },
  {
    "name": "Zlatan Ibrahimovic",
    "country": "Sweden",
    "flagCode": "se",
    "flagUrl": "https://flagcdn.com/w80/se.png",
    "position": "Striker",
    "league": "Serie A",
    "club": "AC Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Zlatan_Ibrahimovi%C4%87_nyc.jpg/500px-Zlatan_Ibrahimovi%C4%87_nyc.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/500px-Logo_of_AC_Milan.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Icon",
    "info": "Acrobatic Swedish striker who won league titles across four European countries.",
    "jerseyNumber": 11,
    "isIcon": true,
    "rating": 91,
    "rarity": "Icon",
    "clubsPlayed": [
      "Ajax",
      "Juventus",
      "Inter Milan",
      "Barcelona",
      "AC Milan",
      "PSG",
      "Manchester United"
    ]
  },
  {
    "name": "Gianluigi Buffon",
    "country": "Italy",
    "flagCode": "it",
    "flagUrl": "https://flagcdn.com/w80/it.png",
    "position": "Goalkeeper",
    "league": "Serie A",
    "club": "Juventus",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Norway_Italy_-_June_2025_A_44_%28Gianluigi_Buffon%29.jpg/500px-Norway_Italy_-_June_2025_A_44_%28Gianluigi_Buffon%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg/500px-Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Icon",
    "info": "2006 World Cup-winning goalkeeper with a record 10 Serie A titles at Juventus.",
    "jerseyNumber": 1,
    "isIcon": true,
    "rating": 93,
    "rarity": "Icon",
    "clubsPlayed": [
      "Juventus",
      "PSG"
    ]
  },
  {
    "name": "Iker Casillas",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Goalkeeper",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Iker-Casillas-SportsTrade-2021-cropped.jpg/500px-Iker-Casillas-SportsTrade-2021-cropped.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Icon",
    "info": "Captained Spain to two Euros and a World Cup while winning three Champions Leagues.",
    "jerseyNumber": 1,
    "isIcon": true,
    "rating": 92,
    "rarity": "Icon",
    "clubsPlayed": [
      "Real Madrid",
      "Porto"
    ]
  },
  {
    "name": "Didier Drogba",
    "country": "Ivory Coast",
    "flagCode": "ci",
    "flagUrl": "https://flagcdn.com/w80/ci.png",
    "position": "Striker",
    "league": "Premier League",
    "club": "Chelsea",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Didier_Drogba_%282019%29_%28cropped2%29.jpg/500px-Didier_Drogba_%282019%29_%28cropped2%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/500px-Chelsea_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "Big-game Ivorian striker who scored the 2012 Champions League final equalizer and winning penalty.",
    "jerseyNumber": 11,
    "isIcon": true,
    "rating": 89,
    "rarity": "Icon",
    "clubsPlayed": [
      "Chelsea",
      "Galatasaray"
    ]
  },
  {
    "name": "Sergio Ramos",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Defender",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/4/4b/Sergio_Ramos_Interview_2021_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Icon",
    "info": "Four-time Champions League winner and Spain's most-capped player of all time.",
    "jerseyNumber": 4,
    "isIcon": true,
    "rating": 91,
    "rarity": "Icon",
    "clubsPlayed": [
      "Real Madrid",
      "PSG"
    ]
  },
  {
    "name": "Marcelo",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Defender",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Marcelo_Vieira_in_2022.jpg/500px-Marcelo_Vieira_in_2022.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Icon",
    "info": "Decorated Brazilian left-back who won 25 trophies during his Real Madrid career.",
    "jerseyNumber": 12,
    "isIcon": true,
    "rating": 89,
    "rarity": "Icon",
    "clubsPlayed": [
      "Real Madrid"
    ]
  },
  {
    "name": "Gareth Bale",
    "country": "Wales",
    "flagCode": "gb-wls",
    "flagUrl": "https://flagcdn.com/w80/gb-wls.png",
    "position": "Right Winger",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/1/1e/2022_FIFA_World_Cup_United_States_1%E2%80%931_Wales_-_%2832%29_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Icon",
    "info": "Welsh superstar who won five Champions Leagues and scored an iconic bicycle kick in the 2018 final.",
    "jerseyNumber": 11,
    "isIcon": true,
    "rating": 89,
    "rarity": "Icon",
    "clubsPlayed": [
      "Tottenham",
      "Real Madrid"
    ]
  },
  {
    "name": "Arjen Robben",
    "country": "Netherlands",
    "flagCode": "nl",
    "flagUrl": "https://flagcdn.com/w80/nl.png",
    "position": "Right Winger",
    "league": "Bundesliga",
    "club": "Bayern Munich",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/2019147183036_2019-05-27_Fussball_1.FC_Kaiserslautern_vs_FC_Bayern_M%C3%BCnchen_-_Sven_-_1D_X_MK_II_-_0196_-_B70I8495_%28cropped%29.jpg/500px-2019147183036_2019-05-27_Fussball_1.FC_Kaiserslautern_vs_FC_Bayern_M%C3%BCnchen_-_Sven_-_1D_X_MK_II_-_0196_-_B70I8495_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png",
    "status": "Icon",
    "info": "Dutch winger famous for cutting inside on his left foot and scoring the 2013 UCL winner.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 90,
    "rarity": "Icon",
    "clubsPlayed": [
      "Chelsea",
      "Real Madrid",
      "Bayern Munich"
    ]
  },
  {
    "name": "Franck Ribery",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Left Winger",
    "league": "Bundesliga",
    "club": "Bayern Munich",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Franck_Ribery_2019_%28cropped%29.jpg/500px-Franck_Ribery_2019_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png",
    "status": "Icon",
    "info": "2013 UEFA Best Player in Europe and key creator of Bayern Munich's treble team.",
    "jerseyNumber": 7,
    "isIcon": true,
    "rating": 89,
    "rarity": "Icon",
    "clubsPlayed": [
      "Galatasaray",
      "Bayern Munich"
    ]
  },
  {
    "name": "Robin van Persie",
    "country": "Netherlands",
    "flagCode": "nl",
    "flagUrl": "https://flagcdn.com/w80/nl.png",
    "position": "Striker",
    "league": "Premier League",
    "club": "Arsenal",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/6/65/Loco-Fener_%2810%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/500px-Arsenal_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "Two-time Premier League Golden Boot winner known for clinical left-footed volleys.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 88,
    "rarity": "Icon",
    "clubsPlayed": [
      "Arsenal",
      "Manchester United"
    ]
  },
  {
    "name": "Bastian Schweinsteiger",
    "country": "Germany",
    "flagCode": "de",
    "flagUrl": "https://flagcdn.com/w80/de.png",
    "position": "Midfielder",
    "league": "Bundesliga",
    "club": "Bayern Munich",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Re-publica_23_-_Tag_3_%2852957826298%29_%28cropped%29.jpg/500px-Re-publica_23_-_Tag_3_%2852957826298%29_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png",
    "status": "Icon",
    "info": "2014 World Cup winner and eight-time Bundesliga champion with Bayern Munich.",
    "jerseyNumber": 31,
    "isIcon": true,
    "rating": 88,
    "rarity": "Icon",
    "clubsPlayed": [
      "Bayern Munich",
      "Manchester United"
    ]
  },
  {
    "name": "Petr Cech",
    "country": "Czech Republic",
    "flagCode": "cz",
    "flagUrl": "https://flagcdn.com/w80/cz.png",
    "position": "Goalkeeper",
    "league": "Premier League",
    "club": "Chelsea",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/7/75/Arsenal_players_training_before_2019_UEFA_Europa_League_final_07_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/500px-Chelsea_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "Holds the all-time Premier League clean sheets record (202).",
    "jerseyNumber": 1,
    "isIcon": true,
    "rating": 89,
    "rarity": "Icon",
    "clubsPlayed": [
      "Chelsea",
      "Arsenal"
    ]
  },
  {
    "name": "Roberto Carlos",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Defender",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/LS3_1288_%2853332367864%29_%28cropped%29.jpg/500px-LS3_1288_%2853332367864%29_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Icon",
    "info": "2002 World Cup winner renowned for thunderous free kicks and overlapping pace.",
    "jerseyNumber": 3,
    "isIcon": true,
    "rating": 91,
    "rarity": "Icon",
    "clubsPlayed": [
      "Inter Milan",
      "Real Madrid"
    ]
  },
  {
    "name": "Cafu",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Defender",
    "league": "Serie A",
    "club": "AC Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Cafu_-_26.02.2026_-_Cerim%C3%B4nia_de_apresenta%C3%A7%C3%A3o_das_ta%C3%A7as_da_Copa_do_Mundo_de_2026.jpg/500px-Cafu_-_26.02.2026_-_Cerim%C3%B4nia_de_apresenta%C3%A7%C3%A3o_das_ta%C3%A7as_da_Copa_do_Mundo_de_2026.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/500px-Logo_of_AC_Milan.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Icon",
    "info": "The only player to appear in three consecutive FIFA World Cup finals (1994, 1998, 2002).",
    "jerseyNumber": 2,
    "isIcon": true,
    "rating": 91,
    "rarity": "Icon",
    "clubsPlayed": [
      "Roma",
      "AC Milan"
    ]
  },
  {
    "name": "Franz Beckenbauer",
    "country": "Germany",
    "flagCode": "de",
    "flagUrl": "https://flagcdn.com/w80/de.png",
    "position": "Defender",
    "league": "Bundesliga",
    "club": "Bayern Munich",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Franz_Beckenbauer_%281975%29.jpg/500px-Franz_Beckenbauer_%281975%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png",
    "status": "Icon",
    "info": "Der Kaiser, two-time Ballon d'Or winner who won the World Cup as player and manager.",
    "jerseyNumber": 5,
    "isIcon": true,
    "rating": 94,
    "rarity": "Icon",
    "clubsPlayed": [
      "Bayern Munich"
    ]
  },
  {
    "name": "Michel Platini",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Attacking Midfielder",
    "league": "Serie A",
    "club": "Juventus",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/6/66/Michel_Platini_2010_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg/500px-Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Icon",
    "info": "Three-time consecutive Ballon d'Or winner (1983-1985) and Euro 1984 top scorer.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 93,
    "rarity": "Icon",
    "clubsPlayed": [
      "Juventus"
    ]
  },
  {
    "name": "George Best",
    "country": "Northern Ireland",
    "flagCode": "gb-nir",
    "flagUrl": "https://flagcdn.com/w80/gb-nir.png",
    "position": "Winger",
    "league": "Premier League",
    "club": "Manchester United",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/George_best_1976.jpg/500px-George_best_1976.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/500px-Manchester_United_FC_crest.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "1968 European Cup and Ballon d'Or winner celebrated for dazzling dribbling.",
    "jerseyNumber": 7,
    "isIcon": true,
    "rating": 93,
    "rarity": "Icon",
    "clubsPlayed": [
      "Manchester United"
    ]
  },
  {
    "name": "Eusebio",
    "country": "Portugal",
    "flagCode": "pt",
    "flagUrl": "https://flagcdn.com/w80/pt.png",
    "position": "Striker",
    "league": "Liga Portugal",
    "club": "Benfica",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Eusebio_en_1973.jpg/500px-Eusebio_en_1973.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a2/SL_Benfica_logo.svg/500px-SL_Benfica_logo.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/3tgdke1782689102.png",
    "status": "Icon",
    "info": "1965 Ballon d'Or winner and 1966 World Cup Golden Boot winner nicknamed the Black Panther.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 94,
    "rarity": "Icon",
    "clubsPlayed": [
      "Benfica"
    ]
  },
  {
    "name": "Marco van Basten",
    "country": "Netherlands",
    "flagCode": "nl",
    "flagUrl": "https://flagcdn.com/w80/nl.png",
    "position": "Striker",
    "league": "Serie A",
    "club": "AC Milan",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/7/7e/Marco_van_Basten_%282%29_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/500px-Logo_of_AC_Milan.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Icon",
    "info": "Three-time Ballon d'Or winner famous for his volley in the Euro 1988 final.",
    "jerseyNumber": 9,
    "isIcon": true,
    "rating": 94,
    "rarity": "Icon",
    "clubsPlayed": [
      "Ajax",
      "AC Milan"
    ]
  },
  {
    "name": "Dennis Bergkamp",
    "country": "Netherlands",
    "flagCode": "nl",
    "flagUrl": "https://flagcdn.com/w80/nl.png",
    "position": "Forward",
    "league": "Premier League",
    "club": "Arsenal",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/7/75/Dennis_Bergkamp_2014_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/500px-Arsenal_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "Dutch master of first touch and creativity, integral to Arsenal's Invincibles.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 91,
    "rarity": "Icon",
    "clubsPlayed": [
      "Ajax",
      "Inter Milan",
      "Arsenal"
    ]
  },
  {
    "name": "Patrick Vieira",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Midfielder",
    "league": "Premier League",
    "club": "Arsenal",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Patrick_Vieira_NYCFC_%28cropped%29.JPG/500px-Patrick_Vieira_NYCFC_%28cropped%29.JPG",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/500px-Arsenal_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "Towering French midfielder who captained Arsenal to their unbeaten 2003-04 league campaign.",
    "jerseyNumber": 4,
    "isIcon": true,
    "rating": 90,
    "rarity": "Icon",
    "clubsPlayed": [
      "AC Milan",
      "Arsenal",
      "Juventus",
      "Inter Milan",
      "Manchester City"
    ]
  },
  {
    "name": "Roy Keane",
    "country": "Ireland",
    "flagCode": "ie",
    "flagUrl": "https://flagcdn.com/w80/ie.png",
    "position": "Midfielder",
    "league": "Premier League",
    "club": "Manchester United",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Roy_keane_2014.jpg/500px-Roy_keane_2014.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/500px-Manchester_United_FC_crest.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "Fierce Manchester United captain who led the club to the historic 1999 treble.",
    "jerseyNumber": 16,
    "isIcon": true,
    "rating": 89,
    "rarity": "Icon",
    "clubsPlayed": [
      "Manchester United"
    ]
  },
  {
    "name": "Paul Scholes",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Midfielder",
    "league": "Premier League",
    "club": "Manchester United",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/P_Scholes.jpg/500px-P_Scholes.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/500px-Manchester_United_FC_crest.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "Eleven-time Premier League winner revered by peers for passing range and vision.",
    "jerseyNumber": 18,
    "isIcon": true,
    "rating": 90,
    "rarity": "Icon",
    "clubsPlayed": [
      "Manchester United"
    ]
  },
  {
    "name": "Fabio Cannavaro",
    "country": "Italy",
    "flagCode": "it",
    "flagUrl": "https://flagcdn.com/w80/it.png",
    "position": "Defender",
    "league": "Serie A",
    "club": "Juventus",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Fabio_Cannavaro_2011.jpg/500px-Fabio_Cannavaro_2011.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg/500px-Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Icon",
    "info": "2006 Ballon d'Or winner after captaining Italy to FIFA World Cup glory.",
    "jerseyNumber": 28,
    "isIcon": true,
    "rating": 91,
    "rarity": "Icon",
    "clubsPlayed": [
      "Inter Milan",
      "Juventus",
      "Real Madrid"
    ]
  },
  {
    "name": "Carles Puyol",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Defender",
    "league": "La Liga",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Premios_Goya_2020_-_Carles_Pujol.jpg/500px-Premios_Goya_2020_-_Carles_Pujol.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Icon",
    "info": "Warrior captain of FC Barcelona's golden era and 2010 World Cup champion.",
    "jerseyNumber": 5,
    "isIcon": true,
    "rating": 91,
    "rarity": "Icon",
    "clubsPlayed": [
      "Barcelona"
    ]
  },
  {
    "name": "Philipp Lahm",
    "country": "Germany",
    "flagCode": "de",
    "flagUrl": "https://flagcdn.com/w80/de.png",
    "position": "Defender",
    "league": "Bundesliga",
    "club": "Bayern Munich",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Philipp_Lahm_auf_der_Berlinale_2024%2C_Ausschnitt.jpg/500px-Philipp_Lahm_auf_der_Berlinale_2024%2C_Ausschnitt.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png",
    "status": "Icon",
    "info": "Captained Germany to the 2014 World Cup and Bayern Munich to the 2013 treble.",
    "jerseyNumber": 21,
    "isIcon": true,
    "rating": 90,
    "rarity": "Icon",
    "clubsPlayed": [
      "Bayern Munich"
    ]
  },
  {
    "name": "Miroslav Klose",
    "country": "Germany",
    "flagCode": "de",
    "flagUrl": "https://flagcdn.com/w80/de.png",
    "position": "Striker",
    "league": "Bundesliga",
    "club": "Bayern Munich",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/2016209185719_2016-07-27_Champions_for_Charity_-_Sven_-_1D_X_-_0149_-_DV3P4742_mod.jpg/500px-2016209185719_2016-07-27_Champions_for_Charity_-_Sven_-_1D_X_-_0149_-_DV3P4742_mod.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png",
    "status": "Icon",
    "info": "All-time leading goalscorer in FIFA World Cup history with 16 goals.",
    "jerseyNumber": 11,
    "isIcon": true,
    "rating": 88,
    "rarity": "Icon",
    "clubsPlayed": [
      "Bayern Munich"
    ]
  },
  {
    "name": "Wesley Sneijder",
    "country": "Netherlands",
    "flagCode": "nl",
    "flagUrl": "https://flagcdn.com/w80/nl.png",
    "position": "Attacking Midfielder",
    "league": "Serie A",
    "club": "Inter Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Wesley_Sneijder_at_Sports_Festival_2025.jpg/500px-Wesley_Sneijder_at_Sports_Festival_2025.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/FC_Internazionale_Milano_2021.svg/500px-FC_Internazionale_Milano_2021.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png",
    "status": "Icon",
    "info": "Orchestrated Inter Milan's 2010 treble and reached the 2010 World Cup final.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 88,
    "rarity": "Icon",
    "clubsPlayed": [
      "Ajax",
      "Real Madrid",
      "Inter Milan",
      "Galatasaray"
    ]
  },
  {
    "name": "Samuel Eto'o",
    "country": "Cameroon",
    "flagCode": "cm",
    "flagUrl": "https://flagcdn.com/w80/cm.png",
    "position": "Striker",
    "league": "La Liga",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Sammuel_Eto%27o_Fils_02.jpg/500px-Sammuel_Eto%27o_Fils_02.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Icon",
    "info": "Four-time African Footballer of the Year who won back-to-back trebles with Barca and Inter.",
    "jerseyNumber": 9,
    "isIcon": true,
    "rating": 90,
    "rarity": "Icon",
    "clubsPlayed": [
      "Real Madrid",
      "Barcelona",
      "Inter Milan",
      "Chelsea"
    ]
  },
  {
    "name": "Sergio Aguero",
    "country": "Argentina",
    "flagCode": "ar",
    "flagUrl": "https://flagcdn.com/w80/ar.png",
    "position": "Striker",
    "league": "Premier League",
    "club": "Manchester City",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Ag%C3%BCero_in_2018.jpg/500px-Ag%C3%BCero_in_2018.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/e/eb/Manchester_City_FC_badge.svg/500px-Manchester_City_FC_badge.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "Manchester City's all-time top scorer famous for his iconic 93:20 title-winning goal.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 90,
    "rarity": "Icon",
    "clubsPlayed": [
      "Atletico Madrid",
      "Manchester City",
      "Barcelona"
    ]
  },
  {
    "name": "Luis Suarez",
    "country": "Uruguay",
    "flagCode": "uy",
    "flagUrl": "https://flagcdn.com/w80/uy.png",
    "position": "Striker",
    "league": "MLS",
    "club": "Inter Miami",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Luis_Su%C3%A1rez_2026_%28cropped%29.jpg/500px-Luis_Su%C3%A1rez_2026_%28cropped%29.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/5c/Inter_Miami_CF_logo.svg/500px-Inter_Miami_CF_logo.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/dqo6r91549878326.png",
    "status": "Current Star",
    "info": "Prolific Uruguayan striker and two-time European Golden Shoe winner playing alongside Messi at Inter Miami.",
    "jerseyNumber": 9,
    "isIcon": false,
    "rating": 82,
    "rarity": "Common",
    "clubsPlayed": [
      "Ajax",
      "Liverpool",
      "Barcelona",
      "Atletico Madrid",
      "Inter Miami"
    ]
  },
  {
    "name": "Eden Hazard",
    "country": "Belgium",
    "flagCode": "be",
    "flagUrl": "https://flagcdn.com/w80/be.png",
    "position": "Left Winger",
    "league": "Premier League",
    "club": "Chelsea",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/4/46/Eden_Hazard_at_Baku_before_2019_UEFA_Europe_League_Final.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/500px-Chelsea_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png",
    "status": "Icon",
    "info": "Electric Belgian dribbler who won two Premier League titles and PFA Player of the Year at Chelsea.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 89,
    "rarity": "Icon",
    "clubsPlayed": [
      "Chelsea",
      "Real Madrid"
    ]
  },
  {
    "name": "Mesut Ozil",
    "country": "Germany",
    "flagCode": "de",
    "flagUrl": "https://flagcdn.com/w80/de.png",
    "position": "Attacking Midfielder",
    "league": "La Liga",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Mesut_%C3%96zil_at_Baku_before_2019_UEFA_Europe_League_Final.jpg/500px-Mesut_%C3%96zil_at_Baku_before_2019_UEFA_Europe_League_Final.jpg",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png",
    "status": "Icon",
    "info": "2014 World Cup champion and assist maestro for Real Madrid and Arsenal.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 88,
    "rarity": "Icon",
    "clubsPlayed": [
      "Real Madrid",
      "Arsenal"
    ]
  },
  {
    "name": "Desire Doue",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Forward",
    "club": "PSG",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/Desire_Doue_France_v_Norway_26_June_26-032.jpg/500px-Desire_Doue_France_v_Norway_26_June_26-032.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Explosive French winger and UEFA Champions League standout for Paris Saint-Germain.",
    "jerseyNumber": 14,
    "isIcon": false,
    "rating": 86,
    "rarity": "Epic",
    "clubsPlayed": [
      "PSG"
    ],
    "league": "Ligue 1",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a7/Paris_Saint-Germain_F.C..svg/500px-Paris_Saint-Germain_F.C..svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/9f7z9d1742983155.png"
  },
  {
    "name": "Warren Zaire-Emery",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Midfielder",
    "club": "PSG",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Warren_Zaire-Emery_France_v_Senegal_16_June_2026-279.jpg/500px-Warren_Zaire-Emery_France_v_Senegal_16_June_2026-279.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Box-to-box French midfield prodigy anchoring PSG from his teenage years.",
    "jerseyNumber": 33,
    "isIcon": false,
    "rating": 84,
    "rarity": "Rare",
    "clubsPlayed": [
      "PSG"
    ],
    "league": "Ligue 1",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a7/Paris_Saint-Germain_F.C..svg/500px-Paris_Saint-Germain_F.C..svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/9f7z9d1742983155.png"
  },
  {
    "name": "Nuno Mendes",
    "country": "Portugal",
    "flagCode": "pt",
    "flagUrl": "https://flagcdn.com/w80/pt.png",
    "position": "Defender",
    "club": "PSG",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Nuno_Mendes_Croatia_v_Portugal_2_July_2026-135_%28cropped%29.jpg/500px-Nuno_Mendes_Croatia_v_Portugal_2_July_2026-135_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Relentless attacking left-back for Portugal and Paris Saint-Germain.",
    "jerseyNumber": 25,
    "isIcon": false,
    "rating": 87,
    "rarity": "Epic",
    "clubsPlayed": [
      "Sporting CP",
      "PSG"
    ],
    "league": "Ligue 1",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/a/a7/Paris_Saint-Germain_F.C..svg/500px-Paris_Saint-Germain_F.C..svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/9f7z9d1742983155.png"
  },
  {
    "name": "Marc Cucurella",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Defender",
    "club": "Chelsea",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Marc_Cucurella_Argentina_v_Spain_19_July_2026-064_%28cropped%29.jpg/500px-Marc_Cucurella_Argentina_v_Spain_19_July_2026-064_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "UEFA Euro 2024 winning Spanish left-back starring for Chelsea.",
    "jerseyNumber": 3,
    "isIcon": false,
    "rating": 84,
    "rarity": "Rare",
    "clubsPlayed": [
      "Barcelona",
      "Chelsea"
    ],
    "league": "Premier League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/500px-Chelsea_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  {
    "name": "Moises Caicedo",
    "country": "Ecuador",
    "flagCode": "ec",
    "flagUrl": "https://flagcdn.com/w80/ec.png",
    "position": "Midfielder",
    "club": "Chelsea",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Moises_Caicedo_Ecuador_v_Germany_25_June_2026-051_%28cropped%29.jpg/500px-Moises_Caicedo_Ecuador_v_Germany_25_June_2026-051_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Tenacious Ecuadorian ball-winning midfielder at the heart of Chelsea.",
    "jerseyNumber": 25,
    "isIcon": false,
    "rating": 86,
    "rarity": "Epic",
    "clubsPlayed": [
      "Chelsea"
    ],
    "league": "Premier League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/500px-Chelsea_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  {
    "name": "Morgan Rogers",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Midfielder",
    "club": "Chelsea",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Morgan_Rogers_England_v_Panama_27_June_26-144_%28cropped%29.jpg/500px-Morgan_Rogers_England_v_Panama_27_June_26-144_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Dynamic England attacking midfielder who joined Chelsea in 2026.",
    "jerseyNumber": 27,
    "isIcon": false,
    "rating": 83,
    "rarity": "Rare",
    "clubsPlayed": [
      "Manchester City",
      "Aston Villa",
      "Chelsea"
    ],
    "league": "Premier League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/500px-Chelsea_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  {
    "name": "Gabriel Magalhaes",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Defender",
    "club": "Arsenal",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Gabriel_Magalhaes_Brazil_V_Morocco_13_June_2026-132_%28cropped%29.jpg/500px-Gabriel_Magalhaes_Brazil_V_Morocco_13_June_2026-132_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Commanding Brazilian center-back and aerial set-piece threat for Arsenal.",
    "jerseyNumber": 6,
    "isIcon": false,
    "rating": 88,
    "rarity": "Epic",
    "clubsPlayed": [
      "Arsenal"
    ],
    "league": "Premier League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/500px-Arsenal_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  {
    "name": "David Raya",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Goalkeeper",
    "club": "Arsenal",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/David_Raya_Argentina_v_Spain_19_July_2026-003_%28cropped%29.jpg/500px-David_Raya_Argentina_v_Spain_19_July_2026-003_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Golden Glove winning Spanish goalkeeper known for sharp reflexes and distribution.",
    "jerseyNumber": 1,
    "isIcon": false,
    "rating": 86,
    "rarity": "Epic",
    "clubsPlayed": [
      "Arsenal"
    ],
    "league": "Premier League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/500px-Arsenal_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  {
    "name": "Dominik Szoboszlai",
    "country": "Hungary",
    "flagCode": "hu",
    "flagUrl": "https://flagcdn.com/w80/hu.png",
    "position": "Midfielder",
    "club": "Liverpool",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/Dominik_Szoboszlai_04012026_%281%29.jpg/500px-Dominik_Szoboszlai_04012026_%281%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Hungary captain and long-range specialist driving Liverpool from midfield.",
    "jerseyNumber": 8,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Liverpool"
    ],
    "league": "Premier League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/500px-Liverpool_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  {
    "name": "Ryan Gravenberch",
    "country": "Netherlands",
    "flagCode": "nl",
    "flagUrl": "https://flagcdn.com/w80/nl.png",
    "position": "Midfielder",
    "club": "Liverpool",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/2022-07-30_Fu%C3%9Fball%2C_M%C3%A4nner%2C_DFL-Supercup%2C_RB_Leipzig_-_FC_Bayern_M%C3%BCnchen_1DX_3342_by_Stepro_%28cropped%29.jpg/500px-2022-07-30_Fu%C3%9Fball%2C_M%C3%A4nner%2C_DFL-Supercup%2C_RB_Leipzig_-_FC_Bayern_M%C3%BCnchen_1DX_3342_by_Stepro_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Silky Dutch deep-lying midfielder excelling in Liverpool possession play.",
    "jerseyNumber": 38,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Ajax",
      "Bayern Munich",
      "Liverpool"
    ],
    "league": "Premier League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/500px-Liverpool_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  {
    "name": "Ronald Araujo",
    "country": "Uruguay",
    "flagCode": "uy",
    "flagUrl": "https://flagcdn.com/w80/uy.png",
    "position": "Defender",
    "club": "Liverpool",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/FC_Red_Bull_Salzburg_gegen_CF_Barcelona_%28Testspiel_4._August_2021%29_45_%28cropped%29.jpg/500px-FC_Red_Bull_Salzburg_gegen_CF_Barcelona_%28Testspiel_4._August_2021%29_45_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Powerful Uruguayan center-back playing for Liverpool in the 2026-27 campaign.",
    "jerseyNumber": 4,
    "isIcon": false,
    "rating": 86,
    "rarity": "Epic",
    "clubsPlayed": [
      "Barcelona",
      "Liverpool"
    ],
    "league": "Premier League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/500px-Liverpool_FC.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  {
    "name": "Marcus Rashford",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Forward",
    "club": "Manchester United",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Marcus_Rashford_England_v_Ghana_23_June_2026-073.jpg/500px-Marcus_Rashford_England_v_Ghana_23_June_2026-073.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Direct English forward back at Manchester United after his spell at Barcelona.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 83,
    "rarity": "Rare",
    "clubsPlayed": [
      "Manchester United",
      "Barcelona"
    ],
    "league": "Premier League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/500px-Manchester_United_FC_crest.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  {
    "name": "Kobbie Mainoo",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Midfielder",
    "club": "Manchester United",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Kobbie_Mainoo_England_v_Ghana_23_June_2026-042.jpg/500px-Kobbie_Mainoo_England_v_Ghana_23_June_2026-042.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Composed England central midfielder developed in the Manchester United academy.",
    "jerseyNumber": 37,
    "isIcon": false,
    "rating": 81,
    "rarity": "Common",
    "clubsPlayed": [
      "Manchester United"
    ],
    "league": "Premier League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/500px-Manchester_United_FC_crest.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  {
    "name": "Marc Guehi",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Defender",
    "club": "Manchester City",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Marc_Guehi_England_v_Panama_27_June_26-182.jpg/500px-Marc_Guehi_England_v_Panama_27_June_26-182.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Calm ball-playing England center-back who moved to Manchester City in 2026.",
    "jerseyNumber": 6,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Chelsea",
      "Manchester City"
    ],
    "league": "Premier League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/e/eb/Manchester_City_FC_badge.svg/500px-Manchester_City_FC_badge.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  {
    "name": "Jeremy Doku",
    "country": "Belgium",
    "flagCode": "be",
    "flagUrl": "https://flagcdn.com/w80/be.png",
    "position": "Forward",
    "club": "Manchester City",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/J%C3%A9r%C3%A9my_Doku_USMNT_v_Belgium_Mar_28_2026-27_%28cropped%29.jpg/500px-J%C3%A9r%C3%A9my_Doku_USMNT_v_Belgium_Mar_28_2026-27_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Electric Belgian dribbler stretching defenses on the flank for Manchester City.",
    "jerseyNumber": 11,
    "isIcon": false,
    "rating": 84,
    "rarity": "Rare",
    "clubsPlayed": [
      "Manchester City"
    ],
    "league": "Premier League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/e/eb/Manchester_City_FC_badge.svg/500px-Manchester_City_FC_badge.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  {
    "name": "Omar Marmoush",
    "country": "Egypt",
    "flagCode": "eg",
    "flagUrl": "https://flagcdn.com/w80/eg.png",
    "position": "Forward",
    "club": "Tottenham",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Omar_Marmoush_Argentina_v_Egypt_7_July_2026-018.jpg/500px-Omar_Marmoush_Argentina_v_Egypt_7_July_2026-018.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Versatile Egyptian forward leading Tottenham attacks on loan from Manchester City.",
    "jerseyNumber": 7,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Manchester City",
      "Tottenham"
    ],
    "league": "Premier League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/b/b4/Tottenham_Hotspur.svg/500px-Tottenham_Hotspur.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  {
    "name": "Dean Huijsen",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Defender",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Dean_Huijsen_2024.jpg/500px-Dean_Huijsen_2024.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Tall two-footed Spanish center-back thriving in Real Madrid defense.",
    "jerseyNumber": 24,
    "isIcon": false,
    "rating": 82,
    "rarity": "Common",
    "clubsPlayed": [
      "Juventus",
      "Roma",
      "Real Madrid"
    ],
    "league": "La Liga",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png"
  },
  {
    "name": "Arda Guler",
    "country": "Turkey",
    "flagCode": "tr",
    "flagUrl": "https://flagcdn.com/w80/tr.png",
    "position": "Midfielder",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Arda_G%C3%BCler_2025_%28cropped%29.jpg/500px-Arda_G%C3%BCler_2025_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Left-footed Turkish playmaker known for vision and dead-ball precision at Real Madrid.",
    "jerseyNumber": 15,
    "isIcon": false,
    "rating": 84,
    "rarity": "Rare",
    "clubsPlayed": [
      "Real Madrid"
    ],
    "league": "La Liga",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png"
  },
  {
    "name": "Endrick",
    "country": "Brazil",
    "flagCode": "br",
    "flagUrl": "https://flagcdn.com/w80/br.png",
    "position": "Forward",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Team_Brazil_at_2026_FIFA_World_Cup_by_YantsImages_%28Endrick%29.jpg/500px-Team_Brazil_at_2026_FIFA_World_Cup_by_YantsImages_%28Endrick%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Explosive Brazilian striker brought from Palmeiras to Real Madrid.",
    "jerseyNumber": 16,
    "isIcon": false,
    "rating": 81,
    "rarity": "Common",
    "clubsPlayed": [
      "Palmeiras",
      "Real Madrid"
    ],
    "league": "La Liga",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png"
  },
  {
    "name": "Jules Kounde",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Defender",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Jules_Kounde_France_v_Senegal_16_June_2026-449_%28cropped%29.jpg/500px-Jules_Kounde_France_v_Senegal_16_June_2026-449_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Athletic French defender locking down the right side for FC Barcelona.",
    "jerseyNumber": 23,
    "isIcon": false,
    "rating": 87,
    "rarity": "Epic",
    "clubsPlayed": [
      "Barcelona"
    ],
    "league": "La Liga",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png"
  },
  {
    "name": "Anthony Gordon",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Forward",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Anthony_Gordon_England_v_Ghana_23_June_2026-017_%28cropped%29.jpg/500px-Anthony_Gordon_England_v_Ghana_23_June_2026-017_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Rapid English wide forward bringing direct pace to FC Barcelona.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Newcastle United",
      "Barcelona"
    ],
    "league": "La Liga",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png"
  },
  {
    "name": "Joao Cancelo",
    "country": "Portugal",
    "flagCode": "pt",
    "flagUrl": "https://flagcdn.com/w80/pt.png",
    "position": "Defender",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Joao_Cancelo_Croatia_v_Portugal_2_July_2026-220.jpg/500px-Joao_Cancelo_Croatia_v_Portugal_2_July_2026-220.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Creative Portuguese full-back back permanently at FC Barcelona.",
    "jerseyNumber": 2,
    "isIcon": false,
    "rating": 85,
    "rarity": "Rare",
    "clubsPlayed": [
      "Benfica",
      "Inter Milan",
      "Juventus",
      "Manchester City",
      "Bayern Munich",
      "Barcelona",
      "Al Hilal"
    ],
    "league": "La Liga",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png"
  },
  {
    "name": "Kenan Yildiz",
    "country": "Turkey",
    "flagCode": "tr",
    "flagUrl": "https://flagcdn.com/w80/tr.png",
    "position": "Forward",
    "club": "Juventus",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Kenan_Y%C4%B1ld%C4%B1z_in_the_international_match_%28March_2025%29_%28cropped%29.jpg/500px-Kenan_Y%C4%B1ld%C4%B1z_in_the_international_match_%28March_2025%29_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Juventus number 10 and Turkish national team talisman.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 84,
    "rarity": "Rare",
    "clubsPlayed": [
      "Bayern Munich",
      "Juventus"
    ],
    "league": "Serie A",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg/500px-Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png"
  },
  {
    "name": "Scott McTominay",
    "country": "Scotland",
    "flagCode": "gb-sct",
    "flagUrl": "https://flagcdn.com/w80/gb-sct.png",
    "position": "Midfielder",
    "club": "Napoli",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Scott_McTominay_Scotland_v_Bolivia_6_June_2026-41.jpg/500px-Scott_McTominay_Scotland_v_Bolivia_6_June_2026-41.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Goal-scoring Scottish midfielder driving Napoli in Serie A.",
    "jerseyNumber": 8,
    "isIcon": false,
    "rating": 84,
    "rarity": "Rare",
    "clubsPlayed": [
      "Manchester United",
      "Napoli"
    ],
    "league": "Serie A",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/SSC_Napoli_2025_%28white_and_azure%29.svg/500px-SSC_Napoli_2025_%28white_and_azure%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png"
  },
  {
    "name": "Federico Dimarco",
    "country": "Italy",
    "flagCode": "it",
    "flagUrl": "https://flagcdn.com/w80/it.png",
    "position": "Defender",
    "club": "Inter Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Norway_Italy_-_June_2025_A_26_%28cropped%29.jpg/500px-Norway_Italy_-_June_2025_A_26_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Pinpoint crossing Italian wing-back for Inter Milan and the Azzurri.",
    "jerseyNumber": 32,
    "isIcon": false,
    "rating": 86,
    "rarity": "Epic",
    "clubsPlayed": [
      "Inter Milan"
    ],
    "league": "Serie A",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/FC_Internazionale_Milano_2021.svg/500px-FC_Internazionale_Milano_2021.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png"
  },
  {
    "name": "Hakan Calhanoglu",
    "country": "Turkey",
    "flagCode": "tr",
    "flagUrl": "https://flagcdn.com/w80/tr.png",
    "position": "Midfielder",
    "club": "Inter Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/AUT_vs._TUR_2016-03-29_%28342%29.jpg/500px-AUT_vs._TUR_2016-03-29_%28342%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "Deep-lying playmaker and set-piece specialist for Inter Milan.",
    "jerseyNumber": 20,
    "isIcon": false,
    "rating": 87,
    "rarity": "Epic",
    "clubsPlayed": [
      "Bayer Leverkusen",
      "AC Milan",
      "Inter Milan"
    ],
    "league": "Serie A",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/FC_Internazionale_Milano_2021.svg/500px-FC_Internazionale_Milano_2021.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png"
  },
  {
    "name": "Mike Maignan",
    "country": "France",
    "flagCode": "fr",
    "flagUrl": "https://flagcdn.com/w80/fr.png",
    "position": "Goalkeeper",
    "club": "AC Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Mike_Maignan_France_v_Norway_26_June_26-132_%28cropped%29.jpg/500px-Mike_Maignan_France_v_Norway_26_June_26-132_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "AC Milan captain and France starting goalkeeper with commanding reflexes.",
    "jerseyNumber": 16,
    "isIcon": false,
    "rating": 87,
    "rarity": "Epic",
    "clubsPlayed": [
      "PSG",
      "AC Milan"
    ],
    "league": "Serie A",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/500px-Logo_of_AC_Milan.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png"
  },
  {
    "name": "Sadio Mane",
    "country": "Senegal",
    "flagCode": "sn",
    "flagUrl": "https://flagcdn.com/w80/sn.png",
    "position": "Forward",
    "club": "Al Nassr",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Sadio_Mane_France_v_Senegal_16_June_2026-450.jpg/500px-Sadio_Mane_France_v_Senegal_16_June_2026-450.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Current Star",
    "info": "AFCON champion and UEFA Champions League winner starring for Al Nassr.",
    "jerseyNumber": 10,
    "isIcon": false,
    "rating": 84,
    "rarity": "Rare",
    "clubsPlayed": [
      "Liverpool",
      "Bayern Munich",
      "Al Nassr"
    ],
    "league": "Saudi Pro League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Nassr_FC_Logo.svg/500px-Nassr_FC_Logo.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/w67i621701772123.png"
  },
  {
    "name": "Franco Baresi",
    "country": "Italy",
    "flagCode": "it",
    "flagUrl": "https://flagcdn.com/w80/it.png",
    "position": "Defender",
    "club": "AC Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Franco_baresi_panini_card_1979.jpg/500px-Franco_baresi_panini_card_1979.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Icon",
    "info": "Legendary AC Milan captain and one of the greatest sweepers in football history.",
    "jerseyNumber": 6,
    "isIcon": true,
    "rating": 93,
    "rarity": "Icon",
    "clubsPlayed": [
      "AC Milan"
    ],
    "league": "Serie A",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/500px-Logo_of_AC_Milan.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png"
  },
  {
    "name": "Ruud Gullit",
    "country": "Netherlands",
    "flagCode": "nl",
    "flagUrl": "https://flagcdn.com/w80/nl.png",
    "position": "Midfielder",
    "club": "AC Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/25th_Laureus_World_Sports_Awards_-_Ruud_Gullit_-_240422_131911_%28cropped%29.jpg/500px-25th_Laureus_World_Sports_Awards_-_Ruud_Gullit_-_240422_131911_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Icon",
    "info": "1987 Ballon dOr winner and versatile powerhouse of Dutch and AC Milan history.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 93,
    "rarity": "Icon",
    "clubsPlayed": [
      "AC Milan",
      "Chelsea"
    ],
    "league": "Serie A",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/500px-Logo_of_AC_Milan.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png"
  },
  {
    "name": "Raul Gonzalez",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Forward",
    "club": "Real Madrid",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/25th_Laureus_World_Sports_Awards_-_Ra%C3%BAl_-_240422_132916-2_%28cropped%29.jpg/500px-25th_Laureus_World_Sports_Awards_-_Ra%C3%BAl_-_240422_132916-2_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Icon",
    "info": "Real Madrid icon and three-time UEFA Champions League winner.",
    "jerseyNumber": 7,
    "isIcon": true,
    "rating": 92,
    "rarity": "Icon",
    "clubsPlayed": [
      "Real Madrid"
    ],
    "league": "La Liga",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png"
  },
  {
    "name": "Fernando Torres",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Forward",
    "club": "Atletico Madrid",
    "playerImageUrl": "https://upload.wikimedia.org/wikipedia/commons/5/57/Fernando_Torres_2017.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
    "status": "Icon",
    "info": "World Cup and Euro winner famous as El Nino for Atletico Madrid and Liverpool.",
    "jerseyNumber": 9,
    "isIcon": true,
    "rating": 90,
    "rarity": "Icon",
    "clubsPlayed": [
      "Atletico Madrid",
      "Liverpool",
      "Chelsea",
      "AC Milan"
    ],
    "league": "La Liga",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/f/f9/Atletico_Madrid_Logo_2024.svg/500px-Atletico_Madrid_Logo_2024.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png"
  },
  {
    "name": "David Villa",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Forward",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Spain-Tahiti%2C_Confederations_Cup_2013_%2802%29_%28Villa_crop%29.jpg/500px-Spain-Tahiti%2C_Confederations_Cup_2013_%2802%29_%28Villa_crop%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Icon",
    "info": "Spain all-time top scorer and UEFA Champions League winner with Barcelona.",
    "jerseyNumber": 7,
    "isIcon": true,
    "rating": 90,
    "rarity": "Icon",
    "clubsPlayed": [
      "Barcelona",
      "Atletico Madrid"
    ],
    "league": "La Liga",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png"
  },
  {
    "name": "Gerard Pique",
    "country": "Spain",
    "flagCode": "es",
    "flagUrl": "https://flagcdn.com/w80/es.png",
    "position": "Defender",
    "club": "Barcelona",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Gerard_Piqu%C3%A9_Euro_2012_vs_France_01.jpg/500px-Gerard_Piqu%C3%A9_Euro_2012_vs_France_01.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Icon",
    "info": "World Cup, Euro, and treble-winning Barcelona center-back.",
    "jerseyNumber": 3,
    "isIcon": true,
    "rating": 89,
    "rarity": "Icon",
    "clubsPlayed": [
      "Manchester United",
      "Barcelona"
    ],
    "league": "La Liga",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/500px-FC_Barcelona_%28crest%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/ja4it51687628717.png"
  },
  {
    "name": "Rio Ferdinand",
    "country": "England",
    "flagCode": "gb-eng",
    "flagUrl": "https://flagcdn.com/w80/gb-eng.png",
    "position": "Defender",
    "club": "Manchester United",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Web_Summit_2015_-_Dublin%2C_Ireland_-_22183056474_%28cropped%29.jpg/500px-Web_Summit_2015_-_Dublin%2C_Ireland_-_22183056474_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Icon",
    "info": "Elegant Premier League and Champions League winning Manchester United defender.",
    "jerseyNumber": 5,
    "isIcon": true,
    "rating": 90,
    "rarity": "Icon",
    "clubsPlayed": [
      "West Ham",
      "Manchester United"
    ],
    "league": "Premier League",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/500px-Manchester_United_FC_crest.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png"
  },
  {
    "name": "Alessandro Del Piero",
    "country": "Italy",
    "flagCode": "it",
    "flagUrl": "https://flagcdn.com/w80/it.png",
    "position": "Forward",
    "club": "Juventus",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/25th_Laureus_World_Sports_Awards_-_Alessandro_Del_Piero_-_240421_155220_%28cropped%29_%28cropped%29.jpg/500px-25th_Laureus_World_Sports_Awards_-_Alessandro_Del_Piero_-_240421_155220_%28cropped%29_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Icon",
    "info": "Juventus all-time top scorer and 2006 World Cup champion.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 92,
    "rarity": "Icon",
    "clubsPlayed": [
      "Juventus"
    ],
    "league": "Serie A",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg/500px-Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png"
  },
  {
    "name": "Francesco Totti",
    "country": "Italy",
    "flagCode": "it",
    "flagUrl": "https://flagcdn.com/w80/it.png",
    "position": "Forward",
    "club": "Roma",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/KL-2018_%284%29.jpg/500px-KL-2018_%284%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Icon",
    "info": "One-club AS Roma legend and 2006 FIFA World Cup winner.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 92,
    "rarity": "Icon",
    "clubsPlayed": [
      "Roma"
    ],
    "league": "Serie A",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/en/thumb/f/f7/AS_Roma_logo_%282017%29.svg/500px-AS_Roma_logo_%282017%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png"
  },
  {
    "name": "Lothar Matthaus",
    "country": "Germany",
    "flagCode": "de",
    "flagUrl": "https://flagcdn.com/w80/de.png",
    "position": "Midfielder",
    "club": "Bayern Munich",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/2019_Lothar_Matth%C3%A4us.jpg/500px-2019_Lothar_Matth%C3%A4us.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Icon",
    "info": "1990 World Cup winning Germany captain and Ballon dOr legend.",
    "jerseyNumber": 10,
    "isIcon": true,
    "rating": 93,
    "rarity": "Icon",
    "clubsPlayed": [
      "Bayern Munich",
      "Inter Milan"
    ],
    "league": "Bundesliga",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png"
  },
  {
    "name": "Oliver Kahn",
    "country": "Germany",
    "flagCode": "de",
    "flagUrl": "https://flagcdn.com/w80/de.png",
    "position": "Goalkeeper",
    "club": "Bayern Munich",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/2022-07-30_Fu%C3%9Fball%2C_M%C3%A4nner%2C_DFL-Supercup%2C_RB_Leipzig_-_FC_Bayern_M%C3%BCnchen_1DX_3179_by_Stepro.jpg/500px-2022-07-30_Fu%C3%9Fball%2C_M%C3%A4nner%2C_DFL-Supercup%2C_RB_Leipzig_-_FC_Bayern_M%C3%BCnchen_1DX_3179_by_Stepro.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Icon",
    "info": "Der Titan — legendary Bayern Munich and Germany World Cup Golden Ball keeper.",
    "jerseyNumber": 1,
    "isIcon": true,
    "rating": 92,
    "rarity": "Icon",
    "clubsPlayed": [
      "Bayern Munich"
    ],
    "league": "Bundesliga",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg/500px-FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/teqh1b1679952008.png"
  },
  {
    "name": "Javier Zanetti",
    "country": "Argentina",
    "flagCode": "ar",
    "flagUrl": "https://flagcdn.com/w80/ar.png",
    "position": "Defender",
    "club": "Inter Milan",
    "playerImageUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Metalist-Inter_%282%29.jpg/500px-Metalist-Inter_%282%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    "status": "Icon",
    "info": "Inter Milan captain who lifted the historic 2010 European treble.",
    "jerseyNumber": 4,
    "isIcon": true,
    "rating": 91,
    "rarity": "Icon",
    "clubsPlayed": [
      "Inter Milan"
    ],
    "league": "Serie A",
    "clubLogoUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/FC_Internazionale_Milano_2021.svg/500px-FC_Internazionale_Milano_2021.svg.png",
    "leagueLogoUrl": "https://r2.thesportsdb.com/images/media/league/badge/67q3q21679951383.png"
  }
];

/* ==========================================================================
   FOOTBALL ULTIMATE — COMPLETE GAMING HUB ENGINE
   ========================================================================== */

// Normalize accent characters for lenient player/club matching
function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const ANSWER_ALIASES = {
  psg: 'paris saint germain',
  'paris saint germain': 'psg',
  'man city': 'manchester city',
  'man utd': 'manchester united',
  'man united': 'manchester united',
  inter: 'inter milan',
  milan: 'ac milan',
  barca: 'barcelona',
  atletico: 'atletico madrid',
  bayern: 'bayern munich',
  leverkusen: 'bayer leverkusen',
  dortmund: 'borussia dortmund',
  bvb: 'borussia dortmund',
  spurs: 'tottenham',
  'tottenham hotspur': 'tottenham',
  newcastle: 'newcastle united',
  athletic: 'athletic bilbao',
  bilbao: 'athletic bilbao',
  sporting: 'sporting cp',
  usa: 'united states',
  'us': 'united states',
  holland: 'netherlands',
  czechia: 'czech republic'
};

function matchesTriviaAnswer(userRaw, correctRaw) {
  const u = normalizeText(userRaw);
  const c = normalizeText(correctRaw);
  if (!u) return false;
  if (u === c) return true;
  if (ANSWER_ALIASES[u] === c || ANSWER_ALIASES[c] === u) return true;
  return false;
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function shuffleArray(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const CLUB_TO_LEAGUE = {
  'Real Madrid': 'La Liga',
  Barcelona: 'La Liga',
  'Atletico Madrid': 'La Liga',
  'Athletic Bilbao': 'La Liga',
  'Manchester City': 'Premier League',
  Arsenal: 'Premier League',
  Liverpool: 'Premier League',
  'Manchester United': 'Premier League',
  Chelsea: 'Premier League',
  Tottenham: 'Premier League',
  'Aston Villa': 'Premier League',
  'Newcastle United': 'Premier League',
  'West Ham': 'Premier League',
  'Bayern Munich': 'Bundesliga',
  'Bayer Leverkusen': 'Bundesliga',
  'Borussia Dortmund': 'Bundesliga',
  PSG: 'Ligue 1',
  'Inter Milan': 'Serie A',
  'AC Milan': 'Serie A',
  Juventus: 'Serie A',
  Napoli: 'Serie A',
  Roma: 'Serie A',
  'Inter Miami': 'MLS',
  LAFC: 'MLS',
  'Orlando City': 'MLS',
  'Chicago Fire': 'MLS',
  'Al Nassr': 'Saudi Pro League',
  'Al Hilal': 'Saudi Pro League',
  'Al-Ittihad': 'Saudi Pro League',
  Santos: 'Brazilian Serie A',
  Palmeiras: 'Brazilian Serie A',
  Flamengo: 'Brazilian Serie A',
  Ajax: 'Eredivisie',
  Benfica: 'Liga Portugal',
  'Sporting CP': 'Liga Portugal',
  Porto: 'Liga Portugal',
  Galatasaray: 'Turkish Super Lig',
  Trabzonspor: 'Turkish Super Lig'
};

function getLeagueLogo(leagueName) {
  const entry = LEAGUES[leagueName];
  if (typeof entry === 'string') return entry;
  if (entry && entry.logoUrl) return entry.logoUrl;
  return 'https://r2.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png';
}

function getClubInfo(clubName) {
  const entry = CLUBS[clubName];
  const logoUrl =
    typeof entry === 'string'
      ? entry
      : entry && entry.logoUrl
        ? entry.logoUrl
        : 'https://thumb.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/500px-Real_Madrid_CF.svg.png';
  const league =
    CLUB_TO_LEAGUE[clubName] ||
    (entry && typeof entry === 'object' && entry.league ? entry.league : null) ||
    'International';
  return { league, logoUrl };
}

function shortPosition(pos) {
  if (pos === 'Goalkeeper') return 'GK';
  if (pos === 'Defender') return 'DEF';
  if (pos === 'Midfielder') return 'MID';
  return 'FWD';
}

// Visually verified eye & hair crop coordinates ([xPct, yPct, zoom]) on 3:4 top-aligned portraits
const VERIFIED_PLAYER_CROPS = {
  'Kylian Mbappe': { eye: [0.52, 0.195, 1.85], hair: [0.52, 0.095, 1.65] },
  'Erling Haaland': { eye: [0.64, 0.215, 2.1], hair: [0.62, 0.115, 1.95] },
  'Lionel Messi': { eye: [0.48, 0.215, 1.95], hair: [0.48, 0.125, 1.75] },
  'Neymar Jr': { eye: [0.54, 0.285, 1.75], hair: null },
  'Lamine Yamal': { eye: [0.5, 0.235, 1.85], hair: [0.5, 0.135, 1.65] },
  'Cristiano Ronaldo': { eye: [0.54, 0.21, 1.85], hair: [0.54, 0.115, 1.65] },
  'Vinicius Junior': { eye: [0.48, 0.285, 1.8], hair: [0.48, 0.155, 1.65] },
  'Jude Bellingham': { eye: [0.5, 0.275, 1.85], hair: [0.5, 0.175, 1.7] },
  'Bukayo Saka': { eye: [0.52, 0.275, 1.85], hair: [0.52, 0.165, 1.7] },
  'Harry Kane': { eye: [0.5, 0.245, 1.85], hair: [0.5, 0.135, 1.7] },
  'Mohamed Salah': { eye: [0.48, 0.28, 1.75], hair: [0.48, 0.175, 1.65] },
  'Robert Lewandowski': { eye: [0.51, 0.245, 1.85], hair: [0.51, 0.14, 1.7] },
  'Kevin De Bruyne': { eye: [0.5, 0.265, 1.9], hair: [0.5, 0.165, 1.7] },
  'Phil Foden': { eye: [0.51, 0.265, 1.85], hair: [0.51, 0.165, 1.7] },
  'Bruno Fernandes': { eye: [0.5, 0.285, 1.85], hair: [0.5, 0.175, 1.7] },
  'Cole Palmer': { eye: [0.4, 0.38, 1.85], hair: [0.42, 0.255, 1.7] },
  Rodri: { eye: [0.5, 0.22, 2.05], hair: [0.5, 0.105, 1.85] },
  'Virgil van Dijk': { eye: [0.44, 0.275, 1.65], hair: [0.5, 0.17, 1.5] },
  Pedri: { eye: [0.5, 0.28, 1.9], hair: [0.5, 0.165, 1.75] },
  Raphinha: { eye: [0.49, 0.285, 1.9], hair: [0.5, 0.155, 1.75] },
  'Thibaut Courtois': { eye: [0.5, 0.22, 2.05], hair: [0.5, 0.105, 1.85] },
  'Federico Valverde': { eye: [0.37, 0.318, 1.6], hair: [0.42, 0.155, 1.45] },
  'Declan Rice': { eye: [0.5, 0.23, 2.1], hair: [0.5, 0.12, 1.85] },
  'Antoine Griezmann': { eye: [0.47, 0.328, 1.65], hair: [0.44, 0.19, 1.5] },
  'William Saliba': { eye: [0.48, 0.265, 2.1], hair: [0.49, 0.16, 1.9] },
  'Alexander Isak': { eye: [0.43, 0.275, 1.9], hair: [0.44, 0.165, 1.75] },
  'Lautaro Martinez': { eye: [0.42, 0.29, 1.8], hair: [0.44, 0.145, 1.65] },
  'Jamal Musiala': { eye: [0.5, 0.265, 1.9], hair: [0.5, 0.125, 1.75] },
  'Florian Wirtz': { eye: [0.47, 0.295, 1.95], hair: [0.47, 0.165, 1.75] },
  'Victor Osimhen': { eye: [0.5, 0.245, 1.8], hair: [0.5, 0.115, 1.65] },
  Gavi: { eye: [0.48, 0.265, 1.95], hair: [0.49, 0.155, 1.75] },
  'Martin Odegaard': { eye: [0.49, 0.275, 1.9], hair: [0.5, 0.155, 1.75] },
  'Luka Modric': { eye: [0.54, 0.275, 1.95], hair: [0.53, 0.165, 1.7] },
  'Toni Kroos': { eye: [0.49, 0.295, 1.85], hair: [0.49, 0.185, 1.7] },
  Ronaldinho: { eye: [0.46, 0.425, 1.55], hair: null },
  'Carles Puyol': { eye: [0.47, 0.27, 2.05], hair: [0.47, 0.145, 1.45] },
  'Ruud Gullit': { eye: [0.49, 0.275, 1.8], hair: null },
  'David Beckham': { eye: [0.48, 0.385, 1.85], hair: [0.49, 0.235, 1.7] },
  'Diego Maradona': { eye: [0.46, 0.315, 2.15], hair: null },
  'Zinedine Zidane': { eye: [0.42, 0.345, 1.7], hair: null },
  'Marc Cucurella': { eye: [0.5, 0.245, 1.95], hair: [0.5, 0.13, 1.45] }
};

function applyVisorTransform(viewportEl, canvasEl, coords, type, attempt, resolved) {
  if (!viewportEl || !canvasEl) return;
  const baseClass = `visor-viewport ${type === 'hair' ? 'is-hair' : 'is-eyes'}`;
  if (resolved) {
    viewportEl.className = `${baseClass} is-resolved`;
    canvasEl.style.transform = 'none';
    return;
  }
  const stage = Math.min(3, Math.max(1, attempt));
  viewportEl.className = `${baseClass} crop-stage-${stage}`;
  const [xPct, yPct, baseZoom] = coords || [0.5, type === 'hair' ? 0.14 : 0.26, 1.85];
  const zoom = baseZoom * (1 - 0.1 * (stage - 1));
  const vw = type === 'hair' ? 240 : 260;
  const vh =
    type === 'hair'
      ? stage === 1
        ? 96
        : stage === 2
          ? 106
          : 114
      : stage === 1
        ? 74
        : stage === 2
          ? 82
          : 90;
  const refW = 260;
  const refH = 346.67;
  const scaledW = refW * zoom;
  const scaledH = refH * zoom;
  const rawTx = vw / 2 - xPct * scaledW;
  const rawTy = vh / 2 - yPct * scaledH;
  const tx = Math.min(0, Math.max(vw - scaledW, rawTx));
  const ty = Math.min(0, Math.max(vh - scaledH, rawTy));
  canvasEl.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${zoom.toFixed(3)})`;
}

function renderVisorClues(containerEl, player, attempt, resolved) {
  if (!containerEl) return;
  if (!resolved && attempt < 2) {
    containerEl.classList.add('hidden');
    containerEl.innerHTML = '';
    return;
  }

  containerEl.innerHTML = '';
  const chips = [];

  if (attempt >= 2 || resolved) {
    const flag = document.createElement('img');
    applySafeImage(flag, player.flagUrl, FLAG_FALLBACK_SVG, player.country);
    chips.push({ img: flag, text: player.country });
  }
  if (attempt >= 3 || resolved) {
    chips.push({ img: null, text: player.position });
  }
  if (resolved) {
    const club = document.createElement('img');
    applySafeImage(club, player.clubLogoUrl, CREST_FALLBACK_SVG, player.club);
    chips.push({ img: club, text: `${player.club} #${player.jerseyNumber}` });
  }

  for (const item of chips) {
    const chip = document.createElement('span');
    chip.className = 'visor-clue-chip';
    if (item.img) chip.appendChild(item.img);
    const txt = document.createElement('span');
    txt.textContent = item.text;
    chip.appendChild(txt);
    containerEl.appendChild(chip);
  }
  containerEl.classList.remove('hidden');
}

// Inline SVG Fallbacks
const PLAYER_FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#1d2d3e"/><stop offset="100%" stop-color="#0f1722"/></linearGradient></defs>' +
      '<rect width="200" height="240" fill="url(#g)"/>' +
      '<circle cx="100" cy="78" r="34" fill="#32485f"/>' +
      '<path d="M36 226c0-41 29-68 64-68s64 27 64 68" fill="#32485f"/>' +
    '</svg>'
  );

const FLAG_FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 24">' +
      '<rect width="36" height="24" rx="3" fill="#233245"/>' +
      '<circle cx="18" cy="12" r="5" fill="#9fb0c4"/>' +
    '</svg>'
  );

const CREST_FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">' +
      '<path d="M20 4L34 10V20C34 28.5 27.6 34.8 20 37C12.4 34.8 6 28.5 6 20V10L20 4Z" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>' +
    '</svg>'
  );

function applySafeImage(imgEl, src, fallbackSrc, altText) {
  if (!imgEl) return;
  imgEl.referrerPolicy = 'no-referrer';
  imgEl.alt = altText || '';
  imgEl.onerror = function () {
    imgEl.onerror = null;
    imgEl.src = fallbackSrc;
  };
  imgEl.src = src || fallbackSrc;
}

/* ==========================================================================
   SCORE-BASED PRIZE ENGINE FOR ARENA GAMES
   ========================================================================== */
function calculateArenaPrize(gameId, score, won = false) {
  const s = Math.max(0, Math.round(score));
  if (s <= 0) {
    return {
      baseCoins: 0,
      bonusCoins: 0,
      totalCoins: 0,
      tierLabel: 'No Score',
      summaryText: '0 Coins (score points to win coin prizes)'
    };
  }

  let baseCoins = 0;
  let bonusCoins = 0;
  let tierLabel = 'Match Prize';

  if (gameId === 'guess-player') {
    baseCoins = Math.round(s / 5);
    if (s >= 1500) {
      bonusCoins = 250;
      tierLabel = 'Gold Trophy';
    } else if (s >= 900) {
      bonusCoins = 120;
      tierLabel = 'Silver Trophy';
    } else if (s >= 450) {
      bonusCoins = 50;
      tierLabel = 'Bronze Trophy';
    }
  } else if (gameId === 'tictactoe') {
    baseCoins = Math.round(s / 3);
    if (won) {
      bonusCoins = 150;
      tierLabel = 'Victory Bonus';
    } else if (s >= 400) {
      bonusCoins = 50;
      tierLabel = 'Grid Bonus';
    }
  } else if (gameId === 'better') {
    baseCoins = Math.round(s / 4);
    if (s >= 1000) {
      bonusCoins = 180;
      tierLabel = 'Gold Trophy';
    } else if (s >= 650) {
      bonusCoins = 90;
      tierLabel = 'Silver Trophy';
    } else if (s >= 350) {
      bonusCoins = 40;
      tierLabel = 'Bronze Trophy';
    }
  } else {
    baseCoins = Math.round(s / 4);
    if (s >= 900) {
      bonusCoins = 150;
      tierLabel = 'Gold Trophy';
    } else if (s >= 600) {
      bonusCoins = 75;
      tierLabel = 'Silver Trophy';
    } else if (s >= 300) {
      bonusCoins = 30;
      tierLabel = 'Bronze Trophy';
    }
  }

  const totalCoins = baseCoins + bonusCoins;
  const summaryText =
    bonusCoins > 0
      ? `+${baseCoins} Score Prize + ${bonusCoins} ${tierLabel} = +${totalCoins} Coins!`
      : `+${totalCoins} Score Prize Coins earned!`;

  return { baseCoins, bonusCoins, totalCoins, tierLabel, summaryText };
}

/* ==========================================================================
   PERSISTENT HUB STATE (localStorage + Firebase Auth & Cloud Sync)
   ========================================================================== */
const STORAGE_KEY = 'footballUltimate_hub_v1';

const AVATAR_CHOICES = ['⚽', '🏆', '🧤', '⚡', '🔥', '👑', '🦁', '🦅', '⭐', '🎯'];

const ACHIEVEMENTS_CATALOG = [
  { id: 'first_pack', title: 'Pack Opener', desc: 'Open your very first football pack.' },
  { id: 'ten_cards', title: 'Squad Collector', desc: 'Collect at least 10 unique players.' },
  { id: 'twentyfive_cards', title: 'Club Archive', desc: 'Collect at least 25 unique players.' },
  { id: 'legendary_pull', title: 'Golden Ticket', desc: 'Collect a Legendary or Icon player card.' },
  { id: 'full_lineup', title: 'Matchday Ready', desc: 'Fill all 11 slots in your Starting 11 lineup.' },
  { id: 'power_90', title: 'Galactico Squad', desc: 'Reach 90.0+ Average Team Power in Starting 11.' },
  { id: 'guess_500', title: 'Sharp Scout', desc: 'Score 500+ points in Guess the Player.' },
  { id: 'ttt_win', title: 'Grid Master', desc: 'Complete or win a Football Tic-Tac-Toe match.' },
  { id: 'auction_win', title: 'Transfer King', desc: 'Win a $50 Football Bidding Auction.' },
  { id: 'better_streak', title: 'Scout Instinct', desc: 'Reach a 5+ streak in Who Is Better.' }
];

function createDefaultState() {
  return {
    username: 'Manager',
    avatar: '⚽',
    coins: 1000,
    inventory: {
      'Kylian Mbappe': 1,
      'Jude Bellingham': 1,
      'Bukayo Saka': 1,
      Pedri: 1,
      'Declan Rice': 1
    },
    lineup: ['Kylian Mbappe', 'Jude Bellingham', 'Bukayo Saka'],
    stats: {
      bestGuessScore: 0,
      guessGamesPlayed: 0,
      totalPoints: 0,
      gamesPlayed: 0,
      gamesWon: 0,
      auctionWins: 0,
      auctionPlayed: 0,
      tttWins: 0,
      tttPlayed: 0,
      bestTeamPower: 0,
      packsOpened: 0,
      bestStreak: 0
    },
    achievements: {},
    dailyRewardLastDate: '',
    dailyChallenges: {
      date: new Date().toDateString(),
      tasks: { pack: false, guess: false, ttt: false },
      claimed: { pack: false, guess: false, ttt: false }
    },
    matchHistory: [],
    muted: false
  };
}

function normalizeLoadedState(parsed) {
  const base = createDefaultState();
  const merged = {
    ...base,
    ...parsed,
    stats: { ...base.stats, ...(parsed?.stats || {}) },
    inventory: { ...(parsed?.inventory || base.inventory) },
    achievements: { ...(parsed?.achievements || {}) },
    lineup: Array.isArray(parsed?.lineup) ? parsed.lineup.slice(0, 11) : base.lineup,
    matchHistory: Array.isArray(parsed?.matchHistory) ? parsed.matchHistory.slice(0, 20) : []
  };
  const today = new Date().toDateString();
  if (!merged.dailyChallenges || merged.dailyChallenges.date !== today) {
    merged.dailyChallenges = {
      date: today,
      tasks: { pack: false, guess: false, ttt: false },
      claimed: { pack: false, guess: false, ttt: false }
    };
  }
  return merged;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return normalizeLoadedState(JSON.parse(raw));
  } catch (err) {
    return createDefaultState();
  }
}

let hubState = loadState();
let currentAuthUser = null;
let cloudSyncTimer = null;
let cloudLeaderboardRows = [];

function saveState(skipCloud = false) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(hubState));
  } catch (err) {
    // Ignore storage quota restrictions
  }
  if (!skipCloud && currentAuthUser) {
    if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
    cloudSyncTimer = window.setTimeout(() => {
      cloudSyncTimer = null;
      if (!currentAuthUser) return;
      syncCloudSave(currentAuthUser.uid, hubState, computeLineupMetrics().avg).catch((err) => {
        console.warn('Cloud sync failed:', err);
      });
    }, 1100);
  }
}

function refreshCloudLeaderboard() {
  if (!currentAuthUser) {
    cloudLeaderboardRows = [];
    return Promise.resolve();
  }
  return fetchCloudLeaderboard()
    .then((rows) => {
      cloudLeaderboardRows = Array.isArray(rows) ? rows : [];
      if (currentView === 'home') renderHomeDashboard();
      if (currentView === 'leaderboard') renderLeaderboardView();
    })
    .catch((err) => {
      console.warn('Leaderboard fetch failed:', err);
    });
}

function updateAuthUi() {
  const signedIn = Boolean(currentAuthUser);
  const label = currentAuthUser?.displayName || currentAuthUser?.email || 'Cloud Account';

  const headerAuthBtn = document.getElementById('headerAuthBtn');
  if (headerAuthBtn) {
    headerAuthBtn.textContent = signedIn ? 'Cloud ✓' : 'Sign In';
    headerAuthBtn.classList.toggle('is-signed-in', signedIn);
  }

  const modalTitle = document.getElementById('authModalTitle');
  const modalStatus = document.getElementById('authModalStatus');
  const googleBtn = document.getElementById('authGoogleLoginBtn');
  const modalLogoutBtn = document.getElementById('authLogoutBtn');
  if (modalTitle) modalTitle.textContent = signedIn ? 'Cloud Sync Active' : 'Player Account';
  if (modalStatus) {
    modalStatus.textContent = signedIn
      ? `Signed in as ${label}. Your coins, inventory, Starting 11, and leaderboard rank sync automatically.`
      : 'Sign in with Google to save your Starting 11, coins, packs, and leaderboard rank across devices.';
  }
  googleBtn?.classList.toggle('hidden', signedIn);
  modalLogoutBtn?.classList.toggle('hidden', !signedIn);

  const profStatus = document.getElementById('profileAuthStatus');
  const profLogin = document.getElementById('profileLoginBtn');
  const profLogout = document.getElementById('profileLogoutBtn');
  if (profStatus) {
    profStatus.textContent = signedIn
      ? `Signed in as ${label}. Cloud sync and global leaderboard posting are active.`
      : 'Playing locally as Guest. Sign in with Google to sync your squad, coins, and leaderboard rank.';
  }
  profLogin?.classList.toggle('hidden', signedIn);
  profLogout?.classList.toggle('hidden', !signedIn);
}

async function handleGoogleLogin() {
  try {
    const user = await loginWithGoogle();
    closeAllModals();
    showToast(`Signed in as ${user.displayName || user.email || 'Manager'}`);
  } catch (err) {
    const code = err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
    if (code === 'auth/popup-closed-by-user') {
      showToast('Sign-in popup closed before completing.');
    } else if (code === 'auth/unauthorized-domain') {
      showToast('Sign-in unavailable on this domain yet.');
    } else {
      showToast('Could not complete Google sign-in.');
    }
  }
}

async function handleLogout() {
  try {
    await logoutUser();
    cloudLeaderboardRows = [];
    closeAllModals();
    showToast('Signed out. Local save remains active.');
  } catch (err) {
    showToast('Could not sign out cleanly.');
  }
}

function initFirebaseAuth() {
  updateAuthUi();
  subscribeAuth(async (user) => {
    currentAuthUser = user || null;
    updateAuthUi();
    if (!user) {
      cloudLeaderboardRows = [];
      if (currentView === 'home') renderHomeDashboard();
      if (currentView === 'leaderboard') renderLeaderboardView();
      return;
    }

    try {
      const cloudSave = await loadUserSave(user.uid);
      if (cloudSave) {
        hubState = normalizeLoadedState(cloudSave);
        saveState(true);
      } else {
        if (hubState.username === 'Manager' && user.displayName) {
          hubState.username = user.displayName.trim().slice(0, 20) || 'Manager';
        }
        saveState(true);
        await syncCloudSave(user.uid, hubState, computeLineupMetrics().avg);
      }
      await refreshCloudLeaderboard();
    } catch (err) {
      console.warn('Cloud profile sync warning:', err);
    }

    checkAndUnlockAchievements();
    syncGlobalHeader();
    if (currentView === 'home') renderHomeDashboard();
    if (currentView === 'inventory') renderInventoryView();
    if (currentView === 'leaderboard') renderLeaderboardView();
    if (currentView === 'profile') renderProfileView();
  });
}

function getPlayerByName(name) {
  return PLAYERS_DATABASE.find((p) => p.name === name) || null;
}

function computeLineupMetrics() {
  const players = hubState.lineup.map(getPlayerByName).filter(Boolean);
  const sum = players.reduce((acc, p) => acc + p.rating, 0);
  const avg = sum / 11;
  if (players.length === 11 && avg > hubState.stats.bestTeamPower) {
    hubState.stats.bestTeamPower = Number(avg.toFixed(1));
  }
  return { players, sum, avg };
}

function awardCoins(amount) {
  hubState.coins = Math.max(0, hubState.coins + Math.round(amount));
  saveState();
  syncGlobalHeader();
}

function recordMatchResult(mode, resultLabel, points, coinsEarned, won) {
  hubState.stats.gamesPlayed += 1;
  if (won) hubState.stats.gamesWon += 1;
  hubState.stats.totalPoints += Math.max(0, Math.round(points));
  hubState.matchHistory.unshift({
    date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    mode,
    result: resultLabel,
    score: Math.round(points),
    coins: Math.round(coinsEarned),
    won: Boolean(won)
  });
  hubState.matchHistory = hubState.matchHistory.slice(0, 20);
  if (coinsEarned > 0) {
    hubState.coins += Math.round(coinsEarned);
  }
  saveState();
  checkAndUnlockAchievements();
  syncGlobalHeader();
  if (currentAuthUser) {
    window.setTimeout(() => {
      refreshCloudLeaderboard();
    }, 900);
  }
}

function markDailyTask(taskKey) {
  const today = new Date().toDateString();
  if (hubState.dailyChallenges.date !== today) {
    hubState.dailyChallenges = {
      date: today,
      tasks: { pack: false, guess: false, ttt: false },
      claimed: { pack: false, guess: false, ttt: false }
    };
  }
  if (!hubState.dailyChallenges.tasks[taskKey]) {
    hubState.dailyChallenges.tasks[taskKey] = true;
    if (!hubState.dailyChallenges.claimed[taskKey]) {
      hubState.dailyChallenges.claimed[taskKey] = true;
      hubState.coins += 100;
      showToast('Daily Challenge complete! +100 Coins');
    }
    saveState();
    syncGlobalHeader();
  }
}

function checkAndUnlockAchievements() {
  const uniqueNames = Object.keys(hubState.inventory).filter((n) => hubState.inventory[n] > 0);
  const uniqueCount = uniqueNames.length;
  const hasHighCard = uniqueNames.some((n) => {
    const p = getPlayerByName(n);
    return p && (p.rarity === 'Legendary' || p.rarity === 'Icon');
  });
  const lineupMetrics = computeLineupMetrics();

  const rules = {
    first_pack: hubState.stats.packsOpened >= 1,
    ten_cards: uniqueCount >= 10,
    twentyfive_cards: uniqueCount >= 25,
    legendary_pull: hasHighCard,
    full_lineup: lineupMetrics.players.length === 11,
    power_90: lineupMetrics.players.length === 11 && lineupMetrics.avg >= 90,
    guess_500: hubState.stats.bestGuessScore >= 500,
    ttt_win: hubState.stats.tttWins >= 1,
    auction_win: hubState.stats.auctionWins >= 1,
    better_streak: hubState.stats.bestStreak >= 5
  };

  let newlyUnlocked = null;
  for (const ach of ACHIEVEMENTS_CATALOG) {
    if (rules[ach.id] && !hubState.achievements[ach.id]) {
      hubState.achievements[ach.id] = Date.now();
      newlyUnlocked = ach.title;
    }
  }
  if (newlyUnlocked) {
    saveState();
    showToast(`Achievement Unlocked: ${newlyUnlocked}`);
  }
}

/* ==========================================================================
   TOASTS & WEB AUDIO SOUND ENGINE
   ========================================================================== */
let toastTimer = null;
function showToast(message) {
  const el = document.getElementById('toastBanner');
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.classList.add('hidden');
  }, 3000);
}

const SoundEffects = {
  ctx: null,
  getCtx() {
    if (hubState.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  },
  tone(freq, dur, type = 'sine', vol = 0.08, delay = 0) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  },
  correct() {
    this.tone(523.25, 0.14, 'triangle', 0.09, 0);
    this.tone(659.25, 0.16, 'triangle', 0.09, 0.08);
    this.tone(783.99, 0.24, 'triangle', 0.09, 0.16);
  },
  wrong() {
    this.tone(220, 0.16, 'sawtooth', 0.05, 0);
    this.tone(175, 0.22, 'sawtooth', 0.05, 0.12);
  },
  click() {
    this.tone(420, 0.06, 'sine', 0.04, 0);
  },
  packOpen() {
    this.tone(330, 0.15, 'triangle', 0.08, 0);
    this.tone(440, 0.15, 'triangle', 0.08, 0.12);
    this.tone(554, 0.18, 'triangle', 0.08, 0.24);
    this.tone(659, 0.28, 'triangle', 0.1, 0.36);
  },
  rareReveal() {
    this.tone(587.33, 0.15, 'triangle', 0.1, 0);
    this.tone(739.99, 0.18, 'triangle', 0.1, 0.1);
    this.tone(880, 0.35, 'triangle', 0.11, 0.2);
  },
  bid() {
    this.tone(480, 0.09, 'sine', 0.07, 0);
  }
};

/* ==========================================================================
   WEBSOCKET REAL-TIME CLIENT (TTT Online PvP & Auction Online PvP)
   ========================================================================== */
const MultiplayerClient = {
  /** @type {WebSocket | null} */
  ws: null,
  connecting: false,
  /** @type {any[]} */
  queue: [],
  openTttRooms: [],

  connect() {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    this.connecting = true;
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${proto}//${window.location.host}/ws`;
    const sock = new WebSocket(url);
    this.ws = sock;

    sock.addEventListener('open', () => {
      this.connecting = false;
      while (this.queue.length > 0) {
        const msg = this.queue.shift();
        sock.send(JSON.stringify(msg));
      }
      sock.send(JSON.stringify({ type: 'ttt:list_rooms' }));
    });

    sock.addEventListener('message', (evt) => {
      let msg;
      try {
        msg = JSON.parse(evt.data);
      } catch {
        return;
      }
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'ttt:rooms_list') {
        this.openTttRooms = Array.isArray(msg.rooms) ? msg.rooms : [];
        renderTttOpenRoomsList();
      } else if (msg.type === 'ttt:state') {
        handleTttServerState(msg);
      } else if (msg.type === 'ttt:tick') {
        if (tttState.mode === 'online' && tttState.onlineRoom) {
          tttState.timeLeft = msg.timeLeft;
          updateTttStatus();
        }
      } else if (msg.type === 'ttt:error') {
        showToast(msg.message || 'Room error');
        SoundEffects.wrong();
      } else if (msg.type === 'auc:state') {
        handleAuctionServerState(msg);
      } else if (msg.type === 'auc:tick') {
        if (auctionState.mode === 'online') {
          auctionState.timerLeft = msg.timerLeft;
          const timerEl = document.getElementById('aucTurnTimer');
          if (timerEl) timerEl.textContent = `${auctionState.timerLeft}s`;
        }
      } else if (msg.type === 'auc:error') {
        showToast(msg.message || 'Auction room error');
        SoundEffects.wrong();
      }
    });

    sock.addEventListener('close', () => {
      this.connecting = false;
      this.ws = null;
    });
  },

  send(payload) {
    this.connect();
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    } else {
      this.queue.push(payload);
    }
  }
};

/* ==========================================================================
   REUSABLE COLLECTIBLE PLAYER CARD BUILDER
   ========================================================================== */
function createPlayerCardElement(player, options = {}) {
  const card = document.createElement('article');
  card.className = `fut-card rarity-${player.rarity}`;
  if (options.animateReveal) card.classList.add('pack-reveal-anim');

  if (options.showOwnedBadge) {
    const count = hubState.inventory[player.name] || 0;
    const badge = document.createElement('span');
    badge.className = `fut-owned-tag${count === 0 ? ' is-new' : ''}`;
    badge.textContent = count > 0 ? `Owned x${count}` : 'New!';
    card.appendChild(badge);
  }

  const top = document.createElement('div');
  top.className = 'fut-card-top';

  const ratingCol = document.createElement('div');
  ratingCol.className = 'fut-rating-col';
  const ovr = document.createElement('span');
  ovr.className = 'fut-ovr tabular-nums';
  ovr.textContent = options.hideRating ? '??' : String(player.rating);
  const pos = document.createElement('span');
  pos.className = 'fut-pos-short';
  pos.textContent = `${shortPosition(player.position)} #${player.jerseyNumber}`;
  ratingCol.append(ovr, pos);

  const badgesCol = document.createElement('div');
  badgesCol.className = 'fut-badges-col';

  const flagImg = document.createElement('img');
  flagImg.className = 'fut-flag';
  applySafeImage(flagImg, player.flagUrl, FLAG_FALLBACK_SVG, player.country);

  const clubWrap = document.createElement('div');
  clubWrap.className = 'fut-crest-wrap';
  const clubImg = document.createElement('img');
  clubImg.className = 'fut-crest';
  applySafeImage(clubImg, player.clubLogoUrl, CREST_FALLBACK_SVG, player.club);
  clubWrap.appendChild(clubImg);

  const leagueWrap = document.createElement('div');
  leagueWrap.className = 'fut-crest-wrap';
  const leagueImg = document.createElement('img');
  leagueImg.className = 'fut-crest';
  applySafeImage(leagueImg, player.leagueLogoUrl, CREST_FALLBACK_SVG, player.league);
  leagueWrap.appendChild(leagueImg);

  badgesCol.append(flagImg, clubWrap, leagueWrap);
  top.append(ratingCol, badgesCol);

  const portraitFrame = document.createElement('div');
  portraitFrame.className = 'fut-portrait-frame';
  const photo = document.createElement('img');
  photo.className = 'fut-portrait-img';
  photo.loading = 'lazy';
  applySafeImage(photo, player.playerImageUrl, PLAYER_FALLBACK_SVG, player.name);
  portraitFrame.appendChild(photo);

  const nameEl = document.createElement('h3');
  nameEl.className = 'fut-card-name';
  nameEl.textContent = player.name;

  const meta = document.createElement('div');
  meta.className = 'fut-card-meta';
  const rarityEl = document.createElement('span');
  rarityEl.className = 'fut-rarity-label';
  rarityEl.textContent = player.rarity;
  const clubText = document.createElement('span');
  clubText.textContent = options.dupCount && options.dupCount > 1 ? `x${options.dupCount} · ${player.club}` : player.club;
  meta.append(rarityEl, clubText);

  card.append(top, portraitFrame, nameEl, meta);

  if (options.showLineupAction) {
    const actions = document.createElement('div');
    actions.className = 'fut-card-actions';
    const inLineup = hubState.lineup.includes(player.name);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `fut-mini-btn${inLineup ? ' is-in-lineup' : ''}`;
    btn.textContent = inLineup ? 'In Starting 11 ✓' : 'Add to Starting 11';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePlayerInLineup(player.name);
    });
    actions.appendChild(btn);
    card.appendChild(actions);
  }

  if (!options.disableModal) {
    card.addEventListener('click', () => openCardDetailModal(player));
  }
  return card;
}

/* ==========================================================================
   MODALS: CARD DETAIL, PACK PREVIEW, LINEUP COMPARE, RESET CONFIRMATION
   ========================================================================== */
function openCardDetailModal(player) {
  const modal = document.getElementById('cardDetailModal');
  const host = document.getElementById('modalCardHost');
  const title = document.getElementById('modalPlayerTitle');
  const meta = document.getElementById('modalPlayerMeta');
  const clubsRow = document.getElementById('modalClubsPlayed');
  const toggleBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('modalToggleLineupBtn'));
  if (!modal || !host || !title || !meta || !clubsRow || !toggleBtn) return;

  host.innerHTML = '';
  host.appendChild(createPlayerCardElement(player, { disableModal: true }));
  title.textContent = `${player.name} (#${player.jerseyNumber})`;
  meta.textContent = `${player.rarity} · OVR ${player.rating} · ${player.position} · ${player.country} · ${player.league}`;

  clubsRow.innerHTML = '';
  for (const clubName of player.clubsPlayed || [player.club]) {
    const chip = document.createElement('span');
    chip.className = 'modal-club-chip';
    const img = document.createElement('img');
    applySafeImage(img, getClubInfo(clubName).logoUrl, CREST_FALLBACK_SVG, clubName);
    const txt = document.createElement('span');
    txt.textContent = clubName;
    chip.append(img, txt);
    clubsRow.appendChild(chip);
  }

  const owned = (hubState.inventory[player.name] || 0) > 0;
  const inLineup = hubState.lineup.includes(player.name);
  toggleBtn.classList.toggle('hidden', !owned);
  toggleBtn.textContent = inLineup ? 'Remove from Starting 11' : 'Add to Starting 11';
  toggleBtn.onclick = () => {
    togglePlayerInLineup(player.name);
    openCardDetailModal(player);
  };

  modal.classList.remove('hidden');
}

function closeAllModals() {
  document.getElementById('packPreviewModal')?.classList.add('hidden');
  document.getElementById('cardDetailModal')?.classList.add('hidden');
  document.getElementById('compareModal')?.classList.add('hidden');
  document.getElementById('tttPickerModal')?.classList.add('hidden');
  document.getElementById('authModal')?.classList.add('hidden');
  document.getElementById('resetConfirmModal')?.classList.add('hidden');
}

/* ==========================================================================
   NAVIGATION & GLOBAL HEADER SYNC
   ========================================================================== */
let currentView = 'home';
let activeGameId = null;
let packOpenTimerId = null;

function syncGlobalHeader() {
  const uniqueCount = Object.keys(hubState.inventory).filter((k) => hubState.inventory[k] > 0).length;
  const lineupMetrics = computeLineupMetrics();

  const headerCoins = document.getElementById('headerCoinsValue');
  const headerUser = document.getElementById('headerUsername');
  const headerAvatar = document.getElementById('headerAvatarBadge');
  if (headerCoins) headerCoins.textContent = hubState.coins.toLocaleString();
  if (headerUser) headerUser.textContent = hubState.username;
  if (headerAvatar) headerAvatar.textContent = hubState.avatar;

  const soundBtn = document.getElementById('headerSoundBtn');
  const soundOn = document.getElementById('soundOnIcon');
  const soundOff = document.getElementById('soundOffIcon');
  const settingsSound = document.getElementById('settingsSoundBtn');
  if (soundBtn) soundBtn.classList.toggle('is-muted', hubState.muted);
  if (soundOn) soundOn.classList.toggle('hidden', hubState.muted);
  if (soundOff) soundOff.classList.toggle('hidden', !hubState.muted);
  if (settingsSound) settingsSound.textContent = hubState.muted ? 'Sound: Off' : 'Sound: On';

  const homeAvatar = document.getElementById('homeAvatarDisplay');
  const homeUser = document.getElementById('homeUsername');
  const homeCoins = document.getElementById('homeCoinsValue');
  const homeCards = document.getElementById('homeCardsValue');
  const homePower = document.getElementById('homeTeamPowerValue');
  const homeBest = document.getElementById('homeBestScoreValue');
  if (homeAvatar) homeAvatar.textContent = hubState.avatar;
  if (homeUser) homeUser.textContent = hubState.username;
  if (homeCoins) homeCoins.textContent = hubState.coins.toLocaleString();
  if (homeCards) homeCards.textContent = `${uniqueCount} / ${PLAYERS_DATABASE.length}`;
  if (homePower) homePower.textContent = lineupMetrics.avg.toFixed(1);
  if (homeBest) homeBest.textContent = hubState.stats.bestGuessScore.toLocaleString();
}

function stopRunningTimers() {
  if (gtpTimerId) {
    clearInterval(gtpTimerId);
    gtpTimerId = null;
  }
  if (tttTimerId) {
    clearInterval(tttTimerId);
    tttTimerId = null;
  }
  if (tttAiThinkTimerId) {
    clearTimeout(tttAiThinkTimerId);
    tttAiThinkTimerId = null;
  }
  if (aucTimerId) {
    clearInterval(aucTimerId);
    aucTimerId = null;
  }
  if (packOpenTimerId) {
    clearTimeout(packOpenTimerId);
    packOpenTimerId = null;
  }
}

function navigateTo(viewName) {
  if (currentView !== viewName) {
    stopRunningTimers();
  }
  currentView = viewName;

  document.querySelectorAll('.page-view').forEach((sec) => sec.classList.add('hidden'));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.main-nav .nav-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-nav') === viewName);
  });

  if (viewName === 'home') renderHomeDashboard();
  if (viewName === 'games' && !activeGameId) showGamesMenu();
  if (viewName === 'packs') renderPackStore();
  if (viewName === 'inventory') renderInventoryView();
  if (viewName === 'auction') renderAuctionLobby();
  if (viewName === 'leaderboard') renderLeaderboardView();
  if (viewName === 'profile') renderProfileView();

  syncGlobalHeader();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ==========================================================================
   HOME DASHBOARD & GAMES CATALOG
   ========================================================================== */
const GAMES_CATALOG = [
  {
    id: 'guess-player',
    tag: 'Prize: Score ÷ 5 + Trophy Bonus',
    title: 'Guess the Player',
    desc: `Country, position & jersey number upfront. Reveal league or club hints across ${PLAYERS_DATABASE.length} stars & Icons.`
  },
  {
    id: 'tictactoe',
    tag: 'Solo · Vs AI · 2P · Online PvP',
    title: 'Football Tic-Tac-Toe',
    desc: 'Fill every cell of a pre-validated 3×3 club and flag grid. Prize: Score ÷ 3 + 150 Win Bonus.'
  },
  {
    id: 'eyes',
    tag: 'Prize: Score ÷ 4 + Trophy Bonus',
    title: 'Guess from the Eyes',
    desc: 'Identify football stars from an eye-only visor strip with progressive clue unlocks.'
  },
  {
    id: 'guess-hair',
    tag: 'Prize: Score ÷ 4 + Trophy Bonus',
    title: 'Guess the Player by Hair',
    desc: 'Spot iconic footballers from a tight hairstyle-only crop before full portrait reveal.'
  },
  {
    id: 'better',
    tag: 'Prize: Score ÷ 4 + Trophy Bonus',
    title: 'Who Is Better?',
    desc: 'Compare two players head-to-head and predict who holds the higher overall rating.'
  },
  {
    id: 'guess-club',
    tag: 'Prize: Score ÷ 4 + Trophy Bonus',
    title: 'Guess the Club',
    desc: 'Identify real football club badges in Standard multiple-choice or Pro typed mode.'
  },
  {
    id: 'guess-country',
    tag: 'Prize: Score ÷ 4 + Trophy Bonus',
    title: 'Guess the Country',
    desc: 'Match national flags to footballing nations across 10 rapid rounds.'
  },
  {
    id: 'career-quiz',
    tag: 'Prize: Score ÷ 4 + Trophy Bonus',
    title: 'Player Career Quiz',
    desc: 'Test your knowledge on jersey numbers, clubs played, positions, and Icon legends.'
  },
  {
    id: 'auction',
    tag: '$50 Budget · 5 Rounds · AI / 2P / Online',
    title: 'Bidding Auction',
    desc: 'Outbid your AI, local, or online rival to draft a 5-player squad with the highest average power.'
  }
];

function createGameSelectionCard(game) {
  const card = document.createElement('div');
  card.className = 'game-select-card';
  card.innerHTML =
    `<div>` +
      `<span class="game-card-tag">${escapeHtml(game.tag)}</span>` +
      `<h3 class="game-card-title">${escapeHtml(game.title)}</h3>` +
      `<p class="game-card-desc">${escapeHtml(game.desc)}</p>` +
    `</div>` +
    `<button type="button" class="primary-action-btn" data-launch-game="${escapeHtml(game.id)}">Play Now</button>`;
  return card;
}

function renderHomeDashboard() {
  syncGlobalHeader();

  const claimBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('claimDailyBtn'));
  const rewardDesc = document.getElementById('dailyRewardDesc');
  const today = new Date().toDateString();
  const alreadyClaimed = hubState.dailyRewardLastDate === today;
  if (claimBtn && rewardDesc) {
    claimBtn.disabled = alreadyClaimed;
    claimBtn.textContent = alreadyClaimed ? 'Claimed Today ✓' : 'Claim +250 Coins';
    rewardDesc.textContent = alreadyClaimed
      ? 'Come back tomorrow for another +250 coin login bonus.'
      : 'Claim +250 coins every day to open new player packs.';
  }

  const challengesEl = document.getElementById('homeDailyChallenges');
  if (challengesEl) {
    const ch = hubState.dailyChallenges.tasks;
    const rows = [
      { key: 'pack', label: 'Open 1 Football Pack (+100 coins)', done: ch.pack },
      { key: 'guess', label: 'Finish a Guess the Player match (+100 coins)', done: ch.guess },
      { key: 'ttt', label: 'Complete a Football Tic-Tac-Toe board (+100 coins)', done: ch.ttt }
    ];
    challengesEl.innerHTML = '';
    for (const r of rows) {
      const div = document.createElement('div');
      div.className = `challenge-row${r.done ? ' is-done' : ''}`;
      div.innerHTML = `<span>${escapeHtml(r.label)}</span><strong>${r.done ? 'Done ✓' : 'Pending'}</strong>`;
      challengesEl.appendChild(div);
    }
  }

  const homeGames = document.getElementById('homeGamesGrid');
  if (homeGames) {
    homeGames.innerHTML = '';
    for (const g of GAMES_CATALOG.slice(0, 6)) {
      homeGames.appendChild(createGameSelectionCard(g));
    }
  }

  const achEl = document.getElementById('homeAchievementsList');
  const achCountEl = document.getElementById('homeAchCount');
  const unlockedIds = Object.keys(hubState.achievements);
  if (achCountEl) {
    achCountEl.textContent = `${unlockedIds.length} / ${ACHIEVEMENTS_CATALOG.length} badges unlocked`;
  }
  if (achEl) {
    achEl.innerHTML = '';
    const displayList = ACHIEVEMENTS_CATALOG.slice(0, 4);
    for (const ach of displayList) {
      const unlocked = Boolean(hubState.achievements[ach.id]);
      const row = document.createElement('div');
      row.className = 'compact-row';
      row.innerHTML = `<span><strong>${escapeHtml(ach.title)}</strong> — ${escapeHtml(ach.desc)}</span><span class="${unlocked ? 'accent' : ''}">${unlocked ? 'Unlocked ✓' : 'Locked'}</span>`;
      achEl.appendChild(row);
    }
  }

  const lbPrev = document.getElementById('homeLeaderboardPreview');
  if (lbPrev) {
    const rows = buildLeaderboardRows('overall').slice(0, 4);
    lbPrev.innerHTML = '';
    rows.forEach((entry, idx) => {
      const row = document.createElement('div');
      row.className = 'compact-row';
      row.innerHTML = `<span>#${idx + 1} ${escapeHtml(entry.avatar)} <strong>${escapeHtml(entry.name)}</strong></span><strong class="tabular-nums accent">${entry.points.toLocaleString()} pts</strong>`;
      lbPrev.appendChild(row);
    });
  }
}

/* ==========================================================================
   PACK STORE, PACK CARD PREVIEW & PACK OPENING SYSTEM
   ========================================================================== */
const PACK_CONFIGS = [
  {
    id: 'standard',
    cssClass: 'pack-standard',
    name: 'Standard Pack',
    price: 150,
    count: 3,
    guarantee: null,
    weights: { Common: 58, Rare: 32, Epic: 8, Legendary: 1.5, Icon: 0.5 }
  },
  {
    id: 'premium',
    cssClass: 'pack-premium',
    name: 'Premium Pack',
    price: 400,
    count: 4,
    guarantee: ['Rare', 'Epic', 'Legendary', 'Icon'],
    weights: { Common: 25, Rare: 48, Epic: 20, Legendary: 5, Icon: 2 }
  },
  {
    id: 'rare',
    cssClass: 'pack-rare',
    name: 'Rare Player Pack',
    price: 750,
    count: 4,
    guarantee: ['Epic', 'Legendary', 'Icon'],
    weights: { Common: 0, Rare: 55, Epic: 32, Legendary: 9, Icon: 4 }
  },
  {
    id: 'legendary',
    cssClass: 'pack-legendary',
    name: 'Legendary Pack',
    price: 1400,
    count: 5,
    guarantee: ['Legendary', 'Icon'],
    weights: { Common: 0, Rare: 20, Epic: 42, Legendary: 28, Icon: 10 }
  },
  {
    id: 'icon',
    cssClass: 'pack-icon',
    name: 'Special Icon Pack',
    price: 2200,
    count: 5,
    guarantee: ['Icon'],
    weights: { Common: 0, Rare: 10, Epic: 25, Legendary: 20, Icon: 45 }
  }
];

let packPullQueue = [];
let packRevealIndex = 0;

function rollRarityByWeights(weights, allowedRarities = null) {
  const entries = Object.entries(weights).filter(([rarity, w]) => {
    if (w <= 0) return false;
    return !allowedRarities || allowedRarities.includes(rarity);
  });
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let r = Math.random() * total;
  for (const [rarity, w] of entries) {
    r -= w;
    if (r <= 0) return rarity;
  }
  return entries[entries.length - 1][0];
}

function pickRandomPlayerOfRarity(rarity, excludeSet) {
  let pool = PLAYERS_DATABASE.filter((p) => p.rarity === rarity && !excludeSet.has(p.name));
  if (pool.length === 0) {
    pool = PLAYERS_DATABASE.filter((p) => p.rarity === rarity);
  }
  const picked = pool[Math.floor(Math.random() * pool.length)];
  excludeSet.add(picked.name);
  return picked;
}

function openPackPreviewModal(pack) {
  const modal = document.getElementById('packPreviewModal');
  const title = document.getElementById('packPreviewTitle');
  const sub = document.getElementById('packPreviewSubtitle');
  const oddsBox = document.getElementById('packPreviewOdds');
  const tabsBox = document.getElementById('packPreviewRarityTabs');
  const openBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('packPreviewOpenBtn'));
  if (!modal || !title || !sub || !oddsBox || !tabsBox || !openBtn) return;

  const allowedRarities = Object.entries(pack.weights)
    .filter(([, w]) => w > 0)
    .map(([r]) => r);
  const poolPlayers = PLAYERS_DATABASE
    .filter((p) => allowedRarities.includes(p.rarity))
    .sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name));

  title.textContent = `${pack.name} — Card Preview`;
  sub.textContent = `${pack.count} cards per pack · ${poolPlayers.length} possible players${pack.guarantee ? ` · Guaranteed ${pack.guarantee[0]}+` : ''}`;

  openBtn.textContent = `Open · ${pack.price.toLocaleString()} Coins`;
  openBtn.onclick = () => {
    modal.classList.add('hidden');
    openPack(pack);
  };

  oddsBox.innerHTML = Object.entries(pack.weights)
    .filter(([, pct]) => pct > 0)
    .map(([r, pct]) => `<span class="pack-odd-badge">${escapeHtml(r)}: <strong class="accent tabular-nums">${pct}%</strong></span>`)
    .join('');

  let selectedFilter = 'all';
  const renderGrid = () => {
    const grid = document.getElementById('packPreviewGrid');
    if (!grid) return;
    grid.innerHTML = '';
    const filtered = selectedFilter === 'all' ? poolPlayers : poolPlayers.filter((p) => p.rarity === selectedFilter);
    for (const p of filtered) {
      grid.appendChild(createPlayerCardElement(p, { showOwnedBadge: true }));
    }
  };

  tabsBox.innerHTML = '';
  const tabOptions = ['all', ...allowedRarities.slice().reverse()];
  for (const opt of tabOptions) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `nav-tab${opt === 'all' ? ' is-active' : ''}`;
    btn.textContent = opt === 'all' ? `All (${poolPlayers.length})` : `${opt} (${poolPlayers.filter((p) => p.rarity === opt).length})`;
    btn.addEventListener('click', () => {
      selectedFilter = opt;
      tabsBox.querySelectorAll('.nav-tab').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderGrid();
    });
    tabsBox.appendChild(btn);
  }

  renderGrid();
  modal.classList.remove('hidden');
}

function renderPackStore() {
  const grid = document.getElementById('packStoreGrid');
  if (!grid) return;
  grid.innerHTML = '';

  for (const pack of PACK_CONFIGS) {
    const card = document.createElement('div');
    card.className = `pack-card ${pack.cssClass}`;

    const oddsItems = Object.entries(pack.weights)
      .filter(([, pct]) => pct > 0)
      .map(([rarity, pct]) => `<li><span>${rarity}</span><strong class="tabular-nums">${pct}%</strong></li>`)
      .join('');

    card.innerHTML =
      `<div class="pack-visual-box">` +
        `<strong>${escapeHtml(pack.name)}</strong>` +
        `<span>${pack.count} Players${pack.guarantee ? ` · Guaranteed ${pack.guarantee[0]}+` : ''}</span>` +
      `</div>` +
      `<ul class="pack-odds-list">${oddsItems}</ul>` +
      `<div class="pack-card-actions">` +
        `<button type="button" class="secondary-btn" data-preview-pack="${pack.id}">Preview Cards</button>` +
        `<button type="button" class="primary-action-btn" data-buy-pack="${pack.id}">Open · ${pack.price.toLocaleString()} Coins</button>` +
      `</div>`;

    const prevBtn = card.querySelector('[data-preview-pack]');
    const buyBtn = card.querySelector('[data-buy-pack]');
    prevBtn?.addEventListener('click', () => openPackPreviewModal(pack));
    buyBtn?.addEventListener('click', () => openPack(pack));
    grid.appendChild(card);
  }
}

function openPack(pack) {
  if (hubState.coins < pack.price) {
    showToast(`Not enough coins! Need ${pack.price.toLocaleString()} coins.`);
    SoundEffects.wrong();
    return;
  }

  hubState.coins -= pack.price;
  hubState.stats.packsOpened += 1;

  const pickedNames = new Set();
  const pulled = [];
  for (let i = 0; i < pack.count; i += 1) {
    const allowed = i === 0 && pack.guarantee ? pack.guarantee : null;
    const rarity = rollRarityByWeights(pack.weights, allowed);
    pulled.push(pickRandomPlayerOfRarity(rarity, pickedNames));
  }
  const rarityRank = { Common: 1, Rare: 2, Epic: 3, Legendary: 4, Icon: 5 };
  pulled.sort((a, b) => rarityRank[a.rarity] - rarityRank[b.rarity]);

  for (const p of pulled) {
    hubState.inventory[p.name] = (hubState.inventory[p.name] || 0) + 1;
  }
  saveState();
  syncGlobalHeader();
  markDailyTask('pack');
  checkAndUnlockAchievements();

  packPullQueue = pulled;
  packRevealIndex = 0;

  const storeGrid = document.getElementById('packStoreGrid');
  const stage = document.getElementById('packOpenStage');
  const animBox = document.getElementById('packAnimationBox');
  const animVisual = document.getElementById('animatedPackVisual');
  const animStatus = document.getElementById('packOpeningStatus');
  const resultsBox = document.getElementById('packRevealResults');
  const revealGrid = document.getElementById('packRevealGrid');
  const heading = document.getElementById('packRevealHeading');
  const nextBtn = document.getElementById('revealNextCardBtn');
  const allBtn = document.getElementById('revealAllCardsBtn');
  const closeBtn = document.getElementById('closePackStageBtn');

  if (!storeGrid || !stage || !animBox || !animVisual || !animStatus || !resultsBox || !revealGrid || !heading || !nextBtn || !allBtn || !closeBtn) return;

  storeGrid.classList.add('hidden');
  stage.classList.remove('hidden');
  animBox.classList.remove('hidden');
  resultsBox.classList.add('hidden');
  revealGrid.innerHTML = '';
  animVisual.textContent = pack.name.replace(' Pack', '').toUpperCase();
  animStatus.textContent = `Opening ${pack.name}...`;
  heading.textContent = `${pack.name} Opened!`;
  nextBtn.classList.remove('hidden');
  allBtn.classList.remove('hidden');
  closeBtn.classList.add('hidden');

  SoundEffects.packOpen();
  if (packOpenTimerId) clearTimeout(packOpenTimerId);
  packOpenTimerId = window.setTimeout(() => {
    packOpenTimerId = null;
    animBox.classList.add('hidden');
    resultsBox.classList.remove('hidden');
    revealNextPackCard();
  }, 850);
}

function revealNextPackCard() {
  if (packRevealIndex >= packPullQueue.length) return;
  const player = packPullQueue[packRevealIndex];
  packRevealIndex += 1;

  const revealGrid = document.getElementById('packRevealGrid');
  if (revealGrid) {
    revealGrid.appendChild(createPlayerCardElement(player, { animateReveal: true }));
  }

  if (player.rarity === 'Epic' || player.rarity === 'Legendary' || player.rarity === 'Icon') {
    SoundEffects.rareReveal();
  } else {
    SoundEffects.click();
  }

  const done = packRevealIndex >= packPullQueue.length;
  document.getElementById('revealNextCardBtn')?.classList.toggle('hidden', done);
  document.getElementById('revealAllCardsBtn')?.classList.toggle('hidden', done);
  document.getElementById('closePackStageBtn')?.classList.toggle('hidden', !done);
}

function revealAllPackCards() {
  while (packRevealIndex < packPullQueue.length) {
    revealNextPackCard();
  }
}

/* ==========================================================================
   INVENTORY & STARTING 5 LINEUP BUILDER
   ========================================================================== */
let invFiltersPopulated = false;

function populateInventoryFilters() {
  if (invFiltersPopulated) return;
  invFiltersPopulated = true;

  const posSelect = document.getElementById('invPositionSelect');
  const countrySelect = document.getElementById('invCountrySelect');
  const leagueSelect = document.getElementById('invLeagueSelect');
  const clubSelect = document.getElementById('invClubSelect');

  const positions = [...new Set(PLAYERS_DATABASE.map((p) => p.position))].sort();
  const countries = [...new Set(PLAYERS_DATABASE.map((p) => p.country))].sort();
  const leagues = [...new Set(PLAYERS_DATABASE.map((p) => p.league))].sort();
  const clubs = [...new Set(PLAYERS_DATABASE.map((p) => p.club))].sort();

  for (const v of positions) posSelect?.insertAdjacentHTML('beforeend', `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`);
  for (const v of countries) countrySelect?.insertAdjacentHTML('beforeend', `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`);
  for (const v of leagues) leagueSelect?.insertAdjacentHTML('beforeend', `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`);
  for (const v of clubs) clubSelect?.insertAdjacentHTML('beforeend', `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`);
}

function togglePlayerInLineup(playerName) {
  if (!(hubState.inventory[playerName] > 0)) {
    showToast('You do not own this card yet.');
    return;
  }
  const idx = hubState.lineup.indexOf(playerName);
  if (idx >= 0) {
    hubState.lineup.splice(idx, 1);
    SoundEffects.click();
  } else {
    if (hubState.lineup.length >= 11) {
      showToast('Starting 11 is full! Remove a player before adding another.');
      SoundEffects.wrong();
      return;
    }
    hubState.lineup.push(playerName);
    SoundEffects.correct();
  }
  computeLineupMetrics();
  saveState();
  checkAndUnlockAchievements();
  syncGlobalHeader();
  if (currentView === 'inventory') renderInventoryView();
}

function renderInventoryView() {
  populateInventoryFilters();

  const ownedNames = Object.keys(hubState.inventory).filter((n) => hubState.inventory[n] > 0);
  const progressSub = document.getElementById('invProgressSubtitle');
  if (progressSub) {
    progressSub.textContent = `${ownedNames.length} / ${PLAYERS_DATABASE.length} unique players collected (${Math.round((ownedNames.length / PLAYERS_DATABASE.length) * 100)}%)`;
  }

  const { players: lineupPlayers, sum, avg } = computeLineupMetrics();
  const totalEl = document.getElementById('lineupTotalPower');
  const avgEl = document.getElementById('lineupAvgPower');
  if (totalEl) totalEl.textContent = String(sum);
  if (avgEl) avgEl.textContent = avg.toFixed(1);

  const slotsGrid = document.getElementById('lineupSlotsGrid');
  if (slotsGrid) {
    slotsGrid.innerHTML = '';
    for (let i = 0; i < 11; i += 1) {
      const p = lineupPlayers[i];
      if (p) {
        slotsGrid.appendChild(createPlayerCardElement(p, { showLineupAction: true }));
      } else {
        const empty = document.createElement('div');
        empty.className = 'lineup-empty-slot';
        empty.innerHTML = `<strong>Slot ${i + 1}</strong><span>Select a player from your collection below</span>`;
        slotsGrid.appendChild(empty);
      }
    }
  }

  const query = normalizeText(/** @type {HTMLInputElement | null} */ (document.getElementById('invSearchInput'))?.value || '');
  const rarity = /** @type {HTMLSelectElement | null} */ (document.getElementById('invRaritySelect'))?.value || 'all';
  const position = /** @type {HTMLSelectElement | null} */ (document.getElementById('invPositionSelect'))?.value || 'all';
  const country = /** @type {HTMLSelectElement | null} */ (document.getElementById('invCountrySelect'))?.value || 'all';
  const league = /** @type {HTMLSelectElement | null} */ (document.getElementById('invLeagueSelect'))?.value || 'all';
  const club = /** @type {HTMLSelectElement | null} */ (document.getElementById('invClubSelect'))?.value || 'all';
  const sortMode = /** @type {HTMLSelectElement | null} */ (document.getElementById('invSortSelect'))?.value || 'power-desc';

  const ownedPlayers = ownedNames
    .map((n) => getPlayerByName(n))
    .filter((p) => {
      if (!p) return false;
      if (rarity !== 'all' && p.rarity !== rarity) return false;
      if (position !== 'all' && p.position !== position) return false;
      if (country !== 'all' && p.country !== country) return false;
      if (league !== 'all' && p.league !== league) return false;
      if (club !== 'all' && p.club !== club) return false;
      if (query) {
        const blob = normalizeText(`${p.name} ${p.club} ${p.country} ${p.league}`);
        if (!blob.includes(query)) return false;
      }
      return true;
    });

  ownedPlayers.sort((a, b) => {
    if (sortMode === 'power-asc') return a.rating - b.rating;
    if (sortMode === 'name-asc') return a.name.localeCompare(b.name);
    if (sortMode === 'dups-desc') return (hubState.inventory[b.name] || 1) - (hubState.inventory[a.name] || 1);
    return b.rating - a.rating;
  });

  const showingCount = document.getElementById('invShowingCount');
  const resetBtn = document.getElementById('invResetFiltersBtn');
  const cardsGrid = document.getElementById('inventoryCardsGrid');
  const emptyState = document.getElementById('inventoryEmptyState');

  const isFiltered = query || rarity !== 'all' || position !== 'all' || country !== 'all' || league !== 'all' || club !== 'all';
  if (resetBtn) resetBtn.classList.toggle('hidden', !isFiltered);
  if (showingCount) showingCount.textContent = `Showing ${ownedPlayers.length} of ${ownedNames.length} collected cards`;

  if (cardsGrid && emptyState) {
    cardsGrid.innerHTML = '';
    emptyState.classList.toggle('hidden', ownedPlayers.length > 0);
    for (const p of ownedPlayers) {
      cardsGrid.appendChild(
        createPlayerCardElement(p, {
          dupCount: hubState.inventory[p.name] || 1,
          showLineupAction: true
        })
      );
    }
  }
}

const COMPARE_RIVAL_SQUADS = [
  {
    id: 'galacticos',
    name: 'Galacticos XI',
    players: [
      'Kylian Mbappe', 'Vinicius Junior', 'Jude Bellingham', 'Federico Valverde',
      'Thibaut Courtois', 'Rodrygo', 'Trent Alexander-Arnold', 'Eduardo Camavinga',
      'Aurelien Tchouameni', 'Dean Huijsen', 'Arda Guler'
    ]
  },
  {
    id: 'premier',
    name: 'Premier Titans XI',
    players: [
      'Erling Haaland', 'Bukayo Saka', 'Cole Palmer', 'Declan Rice',
      'Virgil van Dijk', 'Mohamed Salah', 'Rodri', 'Kevin De Bruyne',
      'Phil Foden', 'William Saliba', 'Alisson Becker'
    ]
  },
  {
    id: 'icons',
    name: 'Icon Legends XI',
    players: [
      'Pele', 'Diego Maradona', 'Zinedine Zidane', 'Johan Cruyff',
      'Paolo Maldini', 'Lionel Messi', 'Cristiano Ronaldo', 'Ronaldinho',
      'Lothar Matthaus', 'Oliver Kahn', 'Cafu'
    ]
  },
  {
    id: 'europe',
    name: 'European Challengers XI',
    players: [
      'Lamine Yamal', 'Pedri', 'Jamal Musiala', 'Florian Wirtz',
      'Gianluigi Donnarumma', 'Raphinha', 'Harry Kane', 'Lautaro Martinez',
      'Achraf Hakimi', 'Alessandro Bastoni', 'Joshua Kimmich'
    ]
  }
];

function openCompareLineupModal() {
  const modal = document.getElementById('compareModal');
  const select = /** @type {HTMLSelectElement | null} */ (document.getElementById('compareOpponentSelect'));
  if (!modal || !select) return;

  if (select.options.length === 0) {
    for (const rival of COMPARE_RIVAL_SQUADS) {
      select.insertAdjacentHTML('beforeend', `<option value="${rival.id}">${escapeHtml(rival.name)}</option>`);
    }
  }
  renderCompareResult();
  modal.classList.remove('hidden');
}

function renderCompareResult() {
  const select = /** @type {HTMLSelectElement | null} */ (document.getElementById('compareOpponentSelect'));
  const box = document.getElementById('compareResultContent');
  if (!select || !box) return;

  const rival = COMPARE_RIVAL_SQUADS.find((r) => r.id === select.value) || COMPARE_RIVAL_SQUADS[0];
  const rivalPlayers = rival.players.map(getPlayerByName).filter(Boolean);
  const rivalSum = rivalPlayers.reduce((s, p) => s + p.rating, 0);
  const rivalAvg = rivalSum / 11;

  const user = computeLineupMetrics();
  const verdict =
    user.players.length < 11
      ? `Fill all 11 slots in your Starting 11 (${user.players.length}/11 ready).`
      : user.avg > rivalAvg
        ? `Victory! Your Starting 11 leads by +${(user.avg - rivalAvg).toFixed(1)} avg power.`
        : user.avg < rivalAvg
          ? `${rival.name} leads by +${(rivalAvg - user.avg).toFixed(1)} avg power. Open packs to upgrade!`
          : `Dead even at ${user.avg.toFixed(1)} avg power!`;

  box.innerHTML =
    `<p class="new-best-notice" style="margin-bottom:12px;">${escapeHtml(verdict)}</p>` +
    `<div class="auc-final-squads">` +
      `<div class="auc-final-col">` +
        `<h4>${escapeHtml(hubState.username)} (${user.avg.toFixed(1)} avg)</h4>` +
        `<ul class="auc-squad-list">${user.players.map((p) => `<li class="auc-squad-item"><span>${escapeHtml(p.name)}</span><strong>${p.rating}</strong></li>`).join('') || '<li class="auc-squad-item">No players selected</li>'}</ul>` +
      `</div>` +
      `<div class="auc-final-col">` +
        `<h4>${escapeHtml(rival.name)} (${rivalAvg.toFixed(1)} avg)</h4>` +
        `<ul class="auc-squad-list">${rivalPlayers.map((p) => `<li class="auc-squad-item"><span>${escapeHtml(p.name)}</span><strong>${p.rating}</strong></li>`).join('')}</ul>` +
      `</div>` +
    `</div>`;
}

/* ==========================================================================
   FOOTBALL BIDDING AUCTION (AI, 2P LOCAL, AND ONLINE PVP WEBSOCKET)
   ========================================================================== */
let aucTimerId = null;
const auctionState = {
  mode: 'ai',
  onlineSlot: 1,
  onlineRoomCode: '',
  onlineStatus: '',
  onlineRecorded: false,
  p1: { name: 'Player 1', budget: 50, squad: [] },
  p2: { name: 'AI Rival', budget: 50, squad: [] },
  round: 1,
  maxRounds: 5,
  lots: [],
  currentLot: null,
  currentBid: 0,
  highestBidder: 0,
  turn: 1,
  timerLeft: 15,
  roundResolved: false,
  history: []
};

function renderAuctionLobby() {
  if (aucTimerId) clearInterval(aucTimerId);
  document.getElementById('auctionSetupPanel')?.classList.remove('hidden');
  document.getElementById('auctionArena')?.classList.add('hidden');
  document.getElementById('auctionResultScreen')?.classList.add('hidden');
  const p1Input = /** @type {HTMLInputElement | null} */ (document.getElementById('p1NameInput'));
  if (p1Input && p1Input.value === 'Player 1' && hubState.username !== 'Manager') {
    p1Input.value = hubState.username;
  }
}

function getMaxAffordableBid(manager) {
  const remainingFutureSlots = Math.max(0, 5 - manager.squad.length - 1);
  return Math.max(0, manager.budget - remainingFutureSlots);
}

function startAuctionMatch(mode) {
  if (aucTimerId) clearInterval(aucTimerId);
  const p1Input = /** @type {HTMLInputElement | null} */ (document.getElementById('p1NameInput'));
  const p2Input = /** @type {HTMLInputElement | null} */ (document.getElementById('p2NameInput'));

  auctionState.mode = mode;
  auctionState.onlineRoomCode = '';
  auctionState.p1 = {
    name: mode === 'ai' ? hubState.username : (p1Input?.value.trim() || 'Player 1'),
    budget: 50,
    squad: []
  };
  auctionState.p2 = {
    name: mode === 'ai' ? 'AI Rival' : (p2Input?.value.trim() || 'Player 2'),
    budget: 50,
    squad: []
  };
  auctionState.round = 1;
  auctionState.lots = shuffleArray(PLAYERS_DATABASE.filter((p) => p.rating >= 82)).slice(0, 5);
  auctionState.history = [];

  const modeBadge = document.getElementById('aucModeBadge');
  if (modeBadge) modeBadge.textContent = mode === 'ai' ? 'Single Player vs AI' : '2 Players Local Auction';

  document.getElementById('auctionSetupPanel')?.classList.add('hidden');
  document.getElementById('auctionResultScreen')?.classList.add('hidden');
  document.getElementById('auctionArena')?.classList.remove('hidden');

  beginAuctionRound();
}

function handleAuctionServerState(msg) {
  if (aucTimerId) clearInterval(aucTimerId);
  auctionState.mode = 'online';
  auctionState.onlineSlot = msg.yourSlot;
  auctionState.onlineRoomCode = msg.code;
  auctionState.onlineStatus = msg.status;
  auctionState.p1 = msg.p1;
  auctionState.p2 = msg.p2 || { name: 'Waiting for opponent...', budget: 50, squad: [] };
  auctionState.round = msg.round;
  auctionState.maxRounds = msg.maxRounds;
  auctionState.currentLot = msg.currentLot;
  auctionState.currentBid = msg.currentBid;
  auctionState.highestBidder = msg.highestBidder;
  auctionState.turn = msg.turn;
  auctionState.timerLeft = msg.timerLeft;
  auctionState.roundResolved = msg.roundResolved;
  auctionState.history = msg.history || [];

  const lobbyStatus = document.getElementById('onlineLobbyStatus');
  if (msg.status === 'waiting') {
    auctionState.onlineRecorded = false;
    if (lobbyStatus) {
      lobbyStatus.textContent = `Room ${msg.code} ready! Share code "${msg.code}" with another player to start bidding.`;
      lobbyStatus.classList.remove('hidden');
    }
    return;
  }

  if (lobbyStatus) lobbyStatus.classList.add('hidden');
  const modeBadge = document.getElementById('aucModeBadge');
  if (modeBadge) modeBadge.textContent = `Online Room ${msg.code} · You are ${msg.yourSlot === 1 ? msg.p1.name : msg.p2.name}`;

  if (msg.status === 'finished') {
    document.getElementById('auctionSetupPanel')?.classList.add('hidden');
    document.getElementById('auctionArena')?.classList.add('hidden');
    const resScreen = document.getElementById('auctionResultScreen');
    const winnerHead = document.getElementById('aucWinnerHeading');
    const winnerSub = document.getElementById('aucWinnerSub');
    const finalGrid = document.getElementById('aucFinalSquadsGrid');

    const p1Avg = msg.p1.squad.reduce((s, item) => s + item.player.rating, 0) / 5;
    const p2Avg = msg.p2.squad.reduce((s, item) => s + item.player.rating, 0) / 5;
    const youWon = (msg.yourSlot === 1 && p1Avg > p2Avg) || (msg.yourSlot === 2 && p2Avg > p1Avg);
    const coinsEarned = youWon ? 350 : 120;

    if (!auctionState.onlineRecorded) {
      auctionState.onlineRecorded = true;
      hubState.stats.auctionPlayed += 1;
      if (youWon) hubState.stats.auctionWins += 1;
      const yourSum = Math.round((msg.yourSlot === 1 ? p1Avg : p2Avg) * 5);
      recordMatchResult('Online Auction', msg.winnerSub, yourSum, coinsEarned, youWon);
    }

    if (resScreen && winnerHead && winnerSub && finalGrid) {
      winnerHead.textContent = msg.winnerHeading;
      winnerSub.textContent = `${msg.winnerSub} · +${coinsEarned} Coins earned`;
      const renderFinalCol = (mgr, avg) =>
        `<div class="auc-final-col">` +
          `<h3>${escapeHtml(mgr.name)} — ${avg.toFixed(1)} Avg Power</h3>` +
          `<ul class="auc-squad-list">${mgr.squad
            .map((s) => `<li class="auc-squad-item"><span>${escapeHtml(s.player.name)}${s.autoDrafted ? ' (Auto-Draft)' : ''}</span><strong>${s.player.rating} OVR · $${s.price}</strong></li>`)
            .join('')}</ul>` +
        `</div>`;
      finalGrid.innerHTML = renderFinalCol(msg.p1, p1Avg) + renderFinalCol(msg.p2, p2Avg);
      resScreen.classList.remove('hidden');
    }
    return;
  }

  document.getElementById('auctionSetupPanel')?.classList.add('hidden');
  document.getElementById('auctionResultScreen')?.classList.add('hidden');
  document.getElementById('auctionArena')?.classList.remove('hidden');
  renderAuctionArena();
}

function beginAuctionRound() {
  auctionState.currentLot = auctionState.lots[auctionState.round - 1];
  auctionState.currentBid = 0;
  auctionState.highestBidder = 0;
  auctionState.turn = auctionState.round % 2 === 1 ? 1 : 2;
  auctionState.timerLeft = 15;
  auctionState.roundResolved = false;

  addAuctionLog(`Round ${auctionState.round}: ${auctionState.currentLot.name} (${auctionState.currentLot.rating} OVR) enters the auction.`);
  renderAuctionArena();
  startAuctionTurnTimer();
  maybeTriggerAiTurn();
}

function addAuctionLog(text) {
  auctionState.history.unshift(text);
  auctionState.history = auctionState.history.slice(0, 14);
}

function startAuctionTurnTimer() {
  if (aucTimerId) clearInterval(aucTimerId);
  aucTimerId = window.setInterval(() => {
    if (auctionState.roundResolved || auctionState.mode === 'online') return;
    auctionState.timerLeft -= 1;
    const timerEl = document.getElementById('aucTurnTimer');
    if (timerEl) timerEl.textContent = `${auctionState.timerLeft}s`;
    if (auctionState.timerLeft <= 0) {
      if (auctionState.currentBid === 0) {
        submitAuctionOpenBid(1);
      } else {
        passAuctionTurn();
      }
    }
  }, 1000);
}

function submitAuctionOpenBid(amount) {
  if (auctionState.mode === 'online') {
    MultiplayerClient.send({ type: 'auc:open_bid', amount });
    SoundEffects.bid();
    return;
  }
  if (auctionState.roundResolved || auctionState.currentBid > 0) return;
  const active = auctionState.turn === 1 ? auctionState.p1 : auctionState.p2;
  const maxAllowed = getMaxAffordableBid(active);
  if (amount > maxAllowed) {
    showToast(`Cannot bid $${amount}. Max allowed bid with slot reserve is $${maxAllowed}.`);
    return;
  }

  SoundEffects.bid();
  auctionState.currentBid = amount;
  auctionState.highestBidder = auctionState.turn;
  addAuctionLog(`${active.name} opened bidding at $${amount}.`);
  auctionState.turn = auctionState.turn === 1 ? 2 : 1;
  auctionState.timerLeft = 15;
  renderAuctionArena();
  maybeTriggerAiTurn();
}

function raiseAuctionBid() {
  if (auctionState.mode === 'online') {
    MultiplayerClient.send({ type: 'auc:raise' });
    SoundEffects.bid();
    return;
  }
  if (auctionState.roundResolved || auctionState.currentBid === 0) return;
  const active = auctionState.turn === 1 ? auctionState.p1 : auctionState.p2;
  const nextBid = auctionState.currentBid + 2;
  const maxAllowed = getMaxAffordableBid(active);
  if (nextBid > maxAllowed) {
    passAuctionTurn();
    return;
  }

  SoundEffects.bid();
  auctionState.currentBid = nextBid;
  auctionState.highestBidder = auctionState.turn;
  addAuctionLog(`${active.name} raised to $${nextBid}.`);
  auctionState.turn = auctionState.turn === 1 ? 2 : 1;
  auctionState.timerLeft = 15;
  renderAuctionArena();
  maybeTriggerAiTurn();
}

function passAuctionTurn() {
  if (auctionState.mode === 'online') {
    MultiplayerClient.send({ type: 'auc:pass' });
    return;
  }
  if (auctionState.roundResolved || auctionState.currentBid === 0) return;
  const passing = auctionState.turn === 1 ? auctionState.p1 : auctionState.p2;
  const winnerNum = auctionState.highestBidder;
  const winner = winnerNum === 1 ? auctionState.p1 : auctionState.p2;

  auctionState.roundResolved = true;
  if (aucTimerId) clearInterval(aucTimerId);

  winner.budget -= auctionState.currentBid;
  winner.squad.push({ player: auctionState.currentLot, price: auctionState.currentBid });
  addAuctionLog(`${passing.name} passed. ${winner.name} wins ${auctionState.currentLot.name} for $${auctionState.currentBid}!`);
  SoundEffects.correct();

  renderAuctionArena();
}

function maybeTriggerAiTurn() {
  if (auctionState.mode !== 'ai' || auctionState.turn !== 2 || auctionState.roundResolved) return;

  window.setTimeout(() => {
    if (auctionState.mode !== 'ai' || auctionState.turn !== 2 || auctionState.roundResolved) return;
    const lot = auctionState.currentLot;
    const maxAllowed = getMaxAffordableBid(auctionState.p2);
    const valuation = Math.min(
      maxAllowed,
      Math.max(3, Math.round((lot.rating - 78) * 1.1) + Math.floor(Math.random() * 4))
    );

    if (auctionState.currentBid === 0) {
      const openAmt = Math.min(maxAllowed, lot.rating >= 90 ? 5 : 3);
      submitAuctionOpenBid(Math.max(1, openAmt));
    } else if (auctionState.currentBid + 2 <= valuation && auctionState.currentBid + 2 <= maxAllowed) {
      raiseAuctionBid();
    } else {
      passAuctionTurn();
    }
  }, 650);
}

function advanceAuctionOrFinish() {
  if (auctionState.mode === 'online') {
    MultiplayerClient.send({ type: 'auc:next_round' });
    return;
  }
  if (auctionState.round < auctionState.maxRounds) {
    auctionState.round += 1;
    beginAuctionRound();
    return;
  }

  const draftedSet = new Set([
    ...auctionState.p1.squad.map((s) => s.player.name),
    ...auctionState.p2.squad.map((s) => s.player.name)
  ]);

  const fillSquad = (manager) => {
    while (manager.squad.length < 5) {
      const slotsLeft = 5 - manager.squad.length;
      const spendPerSlot = Math.max(1, Math.floor(manager.budget / slotsLeft));
      const targetMaxRating = Math.min(93, 76 + spendPerSlot * 1.4);
      const candidates = PLAYERS_DATABASE.filter(
        (p) => !draftedSet.has(p.name) && p.rating <= targetMaxRating
      ).sort((a, b) => b.rating - a.rating);
      const fallbackPool = PLAYERS_DATABASE.filter((p) => !draftedSet.has(p.name)).sort((a, b) => a.rating - b.rating);
      const picked = candidates[0] || fallbackPool[0];
      if (!picked) break;
      draftedSet.add(picked.name);
      const price = Math.min(manager.budget - Math.max(0, slotsLeft - 1), Math.max(1, spendPerSlot));
      manager.budget -= price;
      manager.squad.push({ player: picked, price, autoDrafted: true });
    }
  };

  fillSquad(auctionState.p1);
  fillSquad(auctionState.p2);

  const p1Sum = auctionState.p1.squad.reduce((s, item) => s + item.player.rating, 0);
  const p2Sum = auctionState.p2.squad.reduce((s, item) => s + item.player.rating, 0);
  const p1Avg = p1Sum / 5;
  const p2Avg = p2Sum / 5;

  let winnerText = 'Auction Draw!';
  let p1Won = false;
  if (p1Avg > p2Avg) {
    winnerText = `${auctionState.p1.name} Wins!`;
    p1Won = true;
  } else if (p2Avg > p1Avg) {
    winnerText = `${auctionState.p2.name} Wins!`;
  }

  hubState.stats.auctionPlayed += 1;
  if (p1Won) hubState.stats.auctionWins += 1;
  const coinsEarned = p1Won ? 300 : 100;
  recordMatchResult('Bidding Auction', `${p1Avg.toFixed(1)} vs ${p2Avg.toFixed(1)}`, Math.round(p1Sum), coinsEarned, p1Won);

  document.getElementById('auctionArena')?.classList.add('hidden');
  const resScreen = document.getElementById('auctionResultScreen');
  const winnerHead = document.getElementById('aucWinnerHeading');
  const winnerSub = document.getElementById('aucWinnerSub');
  const finalGrid = document.getElementById('aucFinalSquadsGrid');

  if (resScreen && winnerHead && winnerSub && finalGrid) {
    winnerHead.textContent = winnerText;
    winnerSub.textContent = `${auctionState.p1.name}: ${p1Avg.toFixed(1)} avg power · ${auctionState.p2.name}: ${p2Avg.toFixed(1)} avg power · +${coinsEarned} Coins earned`;

    const renderFinalCol = (mgr, avg) =>
      `<div class="auc-final-col">` +
        `<h3>${escapeHtml(mgr.name)} — ${avg.toFixed(1)} Avg Power</h3>` +
        `<ul class="auc-squad-list">${mgr.squad
          .map(
            (s) =>
              `<li class="auc-squad-item"><span>${escapeHtml(s.player.name)}${s.autoDrafted ? ' (Auto-Draft)' : ''}</span><strong>${s.player.rating} OVR · $${s.price}</strong></li>`
          )
          .join('')}</ul>` +
      `</div>`;

    finalGrid.innerHTML = renderFinalCol(auctionState.p1, p1Avg) + renderFinalCol(auctionState.p2, p2Avg);
    resScreen.classList.remove('hidden');
  }
}

function renderAuctionArena() {
  const p1Box = document.getElementById('aucP1Box');
  const p2Box = document.getElementById('aucP2Box');
  const p1Badge = document.getElementById('aucP1TurnBadge');
  const p2Badge = document.getElementById('aucP2TurnBadge');

  p1Box?.classList.toggle('is-turn', !auctionState.roundResolved && auctionState.turn === 1);
  p2Box?.classList.toggle('is-turn', !auctionState.roundResolved && auctionState.turn === 2);
  p1Badge?.classList.toggle('hidden', auctionState.roundResolved || auctionState.turn !== 1);
  p2Badge?.classList.toggle('hidden', auctionState.roundResolved || auctionState.turn !== 2);

  const setTxt = (id, txt) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  };

  setTxt('aucP1Name', auctionState.p1.name);
  setTxt('aucP2Name', auctionState.p2.name);
  setTxt('aucP1Budget', `$${auctionState.p1.budget}`);
  setTxt('aucP2Budget', `$${auctionState.p2.budget}`);
  setTxt('aucP1Count', `${auctionState.p1.squad.length} / 5`);
  setTxt('aucP2Count', `${auctionState.p2.squad.length} / 5`);
  setTxt('aucRoundLabel', `Round ${auctionState.round} / ${auctionState.maxRounds}`);
  setTxt('aucCurrentBidDisplay', `$${auctionState.currentBid}`);
  setTxt('aucTurnTimer', `${auctionState.timerLeft}s`);

  const leaderName =
    auctionState.highestBidder === 1
      ? auctionState.p1.name
      : auctionState.highestBidder === 2
        ? auctionState.p2.name
        : 'Place opening bid';
  setTxt(
    'aucLeaderLabel',
    auctionState.highestBidder
      ? auctionState.roundResolved
        ? `Sold to ${leaderName}`
        : `High bidder: ${leaderName}`
      : 'Place opening bid'
  );

  const cardHost = document.getElementById('aucFeaturedCardHost');
  if (cardHost && auctionState.currentLot) {
    cardHost.innerHTML = '';
    cardHost.appendChild(createPlayerCardElement(auctionState.currentLot));
  }

  const controls = document.getElementById('aucBidControls');
  const openRow = document.getElementById('aucOpeningBids');
  const replyRow = document.getElementById('aucReplyBids');
  const nextRow = document.getElementById('aucRoundResultRow');
  const noteEl = document.getElementById('aucConstraintNote');
  const raiseBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('aucRaiseBtn'));
  const passBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('aucPassBtn'));
  const nextBtn = document.getElementById('aucNextRoundBtn');

  if (controls && openRow && replyRow && nextRow) {
    controls.classList.toggle('hidden', auctionState.roundResolved);
    nextRow.classList.toggle('hidden', !auctionState.roundResolved);

    const isWaitingOpponent =
      (auctionState.mode === 'ai' && auctionState.turn === 2) ||
      (auctionState.mode === 'online' && auctionState.turn !== auctionState.onlineSlot);
    const activeMgr = auctionState.turn === 1 ? auctionState.p1 : auctionState.p2;
    const maxBid = getMaxAffordableBid(activeMgr);

    openRow.classList.toggle('hidden', auctionState.currentBid > 0);
    replyRow.classList.toggle('hidden', auctionState.currentBid === 0);

    openRow.querySelectorAll('.auc-open-btn').forEach((btn) => {
      const amt = Number(btn.getAttribute('data-bid') || 1);
      /** @type {HTMLButtonElement} */ (btn).disabled = isWaitingOpponent || amt > maxBid;
    });

    const nextBid = auctionState.currentBid + 2;
    if (raiseBtn) {
      raiseBtn.textContent = `Raise +$2 ($${nextBid})`;
      raiseBtn.disabled = isWaitingOpponent || nextBid > maxBid;
    }
    if (passBtn) {
      passBtn.disabled = isWaitingOpponent;
    }
    if (noteEl) {
      noteEl.textContent = isWaitingOpponent
        ? `Waiting for ${activeMgr.name}'s move...`
        : `${activeMgr.name}'s turn · Max bid allowed: $${maxBid} ($1 reserved per remaining slot)`;
    }
    if (nextBtn) {
      nextBtn.textContent = auctionState.round < auctionState.maxRounds ? 'Next Auction Round →' : 'View Final Squads →';
    }
  }

  const histEl = document.getElementById('aucBidHistory');
  if (histEl) {
    histEl.innerHTML = auctionState.history.map((h) => `<div class="bid-log-item">${escapeHtml(h)}</div>`).join('');
  }

  setTxt('aucP1SquadTitle', `${auctionState.p1.name} (${auctionState.p1.squad.length}/5)`);
  setTxt('aucP2SquadTitle', `${auctionState.p2.name} (${auctionState.p2.squad.length}/5)`);
  const p1List = document.getElementById('aucP1SquadList');
  const p2List = document.getElementById('aucP2SquadList');
  const renderList = (mgr) =>
    mgr.squad.map((s) => `<li class="auc-squad-item"><span>${escapeHtml(s.player.name)}</span><strong>${s.player.rating} · $${s.price}</strong></li>`).join('') ||
    '<li class="auc-squad-item"><span>No players yet</span><span>—</span></li>';
  if (p1List) p1List.innerHTML = renderList(auctionState.p1);
  if (p2List) p2List.innerHTML = renderList(auctionState.p2);
}

/* ==========================================================================
   GAMES HUB ROUTER & SHARED AUTOCOMPLETE ENGINE
   ========================================================================== */
function showGamesMenu() {
  stopRunningTimers();
  activeGameId = null;
  document.getElementById('gamesMenuSection')?.classList.remove('hidden');
  document.getElementById('activeGameContainer')?.classList.add('hidden');
  const grid = document.getElementById('allGamesGrid');
  if (grid) {
    grid.innerHTML = '';
    for (const g of GAMES_CATALOG) {
      grid.appendChild(createGameSelectionCard(g));
    }
  }
}

function launchGame(gameId) {
  if (gameId === 'auction') {
    navigateTo('auction');
    return;
  }

  stopRunningTimers();
  navigateTo('games');
  activeGameId = gameId;

  document.getElementById('gamesMenuSection')?.classList.add('hidden');
  document.getElementById('activeGameContainer')?.classList.remove('hidden');
  document.querySelectorAll('.game-module').forEach((m) => m.classList.add('hidden'));

  const titleEl = document.getElementById('activeGameTitle');
  const info = GAMES_CATALOG.find((g) => g.id === gameId);
  if (titleEl && info) titleEl.textContent = info.title;

  if (gameId === 'guess-player') {
    document.getElementById('panel-guess-player')?.classList.remove('hidden');
    startGuessThePlayerGame();
  } else if (gameId === 'tictactoe') {
    document.getElementById('panel-tictactoe')?.classList.remove('hidden');
    startTttGame();
  } else if (gameId === 'eyes') {
    document.getElementById('panel-eyes')?.classList.remove('hidden');
    startEyesGame();
  } else if (gameId === 'guess-hair') {
    document.getElementById('panel-hair')?.classList.remove('hidden');
    startHairGame();
  } else if (gameId === 'better') {
    document.getElementById('panel-better')?.classList.remove('hidden');
    startBetterGame();
  } else if (gameId === 'guess-club' || gameId === 'guess-country' || gameId === 'career-quiz') {
    document.getElementById('panel-trivia')?.classList.remove('hidden');
    startTriviaGame(gameId);
  }
}

function setupAutocomplete(inputEl, listEl, onPick) {
  let highlightIdx = -1;
  let currentMatches = [];

  function findSuggestions(raw) {
    const q = normalizeText(raw);
    if (!q) return [];
    const prefix = [];
    const word = [];
    const sub = [];
    for (const p of PLAYERS_DATABASE) {
      const norm = normalizeText(p.name);
      const parts = norm.split(' ');
      if (norm.startsWith(q)) prefix.push(p);
      else if (parts.some((w) => w.startsWith(q))) word.push(p);
      else if (norm.includes(q)) sub.push(p);
    }
    return [...prefix, ...word, ...sub].slice(0, 8);
  }

  function renderDropdown() {
    if (!listEl) return;
    const raw = inputEl.value;
    currentMatches = findSuggestions(raw);
    highlightIdx = -1;
    if (currentMatches.length === 0) {
      listEl.classList.add('hidden');
      listEl.innerHTML = '';
      return;
    }

    listEl.innerHTML = '';
    const qNorm = normalizeText(raw);
    currentMatches.forEach((player, idx) => {
      const item = document.createElement('div');
      item.className = 'suggestion-item';
      item.setAttribute('role', 'option');

      const left = document.createElement('div');
      left.className = 'suggestion-left';
      const flag = document.createElement('img');
      flag.className = 'sugg-flag';
      applySafeImage(flag, player.flagUrl, FLAG_FALLBACK_SVG, player.country);
      const crestWrap = document.createElement('div');
      crestWrap.className = 'sugg-crest-wrap';
      const crest = document.createElement('img');
      crest.className = 'sugg-crest';
      applySafeImage(crest, player.clubLogoUrl, CREST_FALLBACK_SVG, player.club);
      crestWrap.appendChild(crest);

      const nameSpan = document.createElement('span');
      nameSpan.className = 'sugg-name';
      const matchIdx = normalizeText(player.name).indexOf(qNorm);
      if (matchIdx >= 0) {
        const before = escapeHtml(player.name.slice(0, matchIdx));
        const mid = escapeHtml(player.name.slice(matchIdx, matchIdx + raw.trim().length));
        const after = escapeHtml(player.name.slice(matchIdx + raw.trim().length));
        nameSpan.innerHTML = `${before}<mark>${mid}</mark>${after}`;
      } else {
        nameSpan.textContent = player.name;
      }

      left.append(flag, crestWrap, nameSpan);
      const posSpan = document.createElement('span');
      posSpan.className = 'sugg-pos';
      posSpan.textContent = `${shortPosition(player.position)} #${player.jerseyNumber}`;
      item.append(left, posSpan);

      item.addEventListener('mousedown', (e) => {
        e.preventDefault();
        inputEl.value = player.name;
        listEl.classList.add('hidden');
        if (onPick) onPick(player);
      });
      item.addEventListener('mouseenter', () => {
        highlightIdx = idx;
        listEl.querySelectorAll('.suggestion-item').forEach((n, i) => n.classList.toggle('is-highlighted', i === idx));
      });
      listEl.appendChild(item);
    });
    listEl.classList.remove('hidden');
  }

  inputEl.addEventListener('input', renderDropdown);
  inputEl.addEventListener('keydown', (e) => {
    if (!listEl || listEl.classList.contains('hidden')) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      highlightIdx = (highlightIdx + 1) % currentMatches.length;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      highlightIdx = (highlightIdx - 1 + currentMatches.length) % currentMatches.length;
    } else if (e.key === 'Escape') {
      listEl.classList.add('hidden');
      return;
    } else if (e.key === 'Enter' && highlightIdx >= 0) {
      e.preventDefault();
      const picked = currentMatches[highlightIdx];
      inputEl.value = picked.name;
      listEl.classList.add('hidden');
      if (onPick) onPick(picked);
      return;
    }
    listEl.querySelectorAll('.suggestion-item').forEach((n, i) => n.classList.toggle('is-highlighted', i === highlightIdx));
  });
  document.addEventListener('click', (e) => {
    if (!inputEl.contains(/** @type {Node} */ (e.target)) && !listEl.contains(/** @type {Node} */ (e.target))) {
      listEl.classList.add('hidden');
    }
  });
}

function resolveTypedPlayer(raw, expectedPlayer = null) {
  const q = normalizeText(raw);
  if (!q) return null;
  const exact = PLAYERS_DATABASE.find((p) => normalizeText(p.name) === q);
  if (exact) return exact;
  if (expectedPlayer && normalizeText(expectedPlayer.name).split(' ').some((w) => w === q)) {
    return expectedPlayer;
  }
  return PLAYERS_DATABASE.find((p) => normalizeText(p.name).split(' ').some((w) => w === q)) || null;
}

/* ==========================================================================
   GAME A: GUESS THE PLAYER (Preserved + Directory + Score Prize)
   ========================================================================== */
const GTP_ROUND_TIME = 30;
let gtpTimerId = null;
const gtpState = {
  score: 0,
  correct: 0,
  wrong: 0,
  streak: 0,
  bestStreak: 0,
  totalHintsUsed: 0,
  roundIndex: 0,
  roundsPerGame: 25,
  poolMode: 'all',
  roundPool: [],
  currentPlayer: null,
  hintsThisRound: 0,
  attemptsThisRound: 0,
  timeLeft: GTP_ROUND_TIME,
  roundResolved: false
};

function getGtpFilteredPool() {
  if (gtpState.poolMode === 'stars') return PLAYERS_DATABASE.filter((p) => !p.isIcon);
  if (gtpState.poolMode === 'icons') return PLAYERS_DATABASE.filter((p) => p.isIcon);
  return PLAYERS_DATABASE;
}

function startGuessThePlayerGame() {
  const poolSel = /** @type {HTMLSelectElement | null} */ (document.getElementById('gtpPoolModeSelect'));
  const roundSel = /** @type {HTMLSelectElement | null} */ (document.getElementById('gtpRoundCountSelect'));
  const countLbl = document.getElementById('gtpCountLabel');
  if (countLbl) countLbl.textContent = `(${PLAYERS_DATABASE.length})`;

  gtpState.poolMode = poolSel?.value || 'all';
  const filtered = getGtpFilteredPool();
  const rawRounds = roundSel?.value || '25';
  gtpState.roundsPerGame = rawRounds === 'all' ? filtered.length : Math.min(Number(rawRounds), filtered.length);

  gtpState.score = 0;
  gtpState.correct = 0;
  gtpState.wrong = 0;
  gtpState.streak = 0;
  gtpState.bestStreak = 0;
  gtpState.totalHintsUsed = 0;
  gtpState.roundIndex = 0;
  gtpState.roundPool = shuffleArray(filtered);

  document.getElementById('gtpStage')?.classList.remove('hidden');
  document.getElementById('gtpGameOver')?.classList.add('hidden');
  switchGtpTab('play');
  loadNextGtpRound();
}

function switchGtpTab(tab) {
  const isBrowse = tab === 'browse';
  document.getElementById('gtpPlayTab')?.classList.toggle('is-active', !isBrowse);
  document.getElementById('gtpBrowseTab')?.classList.toggle('is-active', isBrowse);
  document.getElementById('gtpPlayArea')?.classList.toggle('hidden', isBrowse);
  document.getElementById('gtpBrowseArea')?.classList.toggle('hidden', !isBrowse);
  if (isBrowse) renderPlayerDirectory();
}

function loadNextGtpRound() {
  if (gtpTimerId) clearInterval(gtpTimerId);
  if (gtpState.roundIndex >= gtpState.roundsPerGame) {
    finishGuessThePlayerGame();
    return;
  }
  if (gtpState.roundPool.length === 0) {
    gtpState.roundPool = shuffleArray(getGtpFilteredPool());
  }

  gtpState.currentPlayer = gtpState.roundPool.pop();
  gtpState.roundIndex += 1;
  gtpState.hintsThisRound = 0;
  gtpState.attemptsThisRound = 0;
  gtpState.timeLeft = GTP_ROUND_TIME;
  gtpState.roundResolved = false;

  const p = gtpState.currentPlayer;
  const portraitCard = document.getElementById('gtpPortraitCard');
  const mystery = document.getElementById('gtpPortraitMystery');
  const mysteryLbl = document.getElementById('gtpMysteryLabel');
  const img = /** @type {HTMLImageElement | null} */ (document.getElementById('gtpPlayerImg'));
  const title = document.getElementById('gtpPlayerTitle');

  if (portraitCard) {
    portraitCard.className = `portrait-card is-hidden${p.isIcon ? ' is-icon-card' : ''}`;
  }
  mystery?.classList.remove('hidden');
  if (mysteryLbl) mysteryLbl.textContent = p.isIcon ? 'Football Icon — Mystery' : 'Who is this player?';
  img?.classList.add('hidden');
  if (title) title.textContent = 'Mystery Player';

  applySafeImage(document.getElementById('gtpFlagImg'), p.flagUrl, FLAG_FALLBACK_SVG, p.country);
  document.getElementById('gtpCountryText').textContent = p.country;
  document.getElementById('gtpPositionText').textContent = p.position;
  document.getElementById('gtpJerseyText').textContent = `#${p.jerseyNumber}`;

  document.getElementById('gtpLeagueCard')?.classList.add('is-locked');
  document.getElementById('gtpLeagueLocked')?.classList.remove('hidden');
  document.getElementById('gtpLeagueRevealed')?.classList.add('hidden');

  document.getElementById('gtpClubCard')?.classList.add('is-locked');
  document.getElementById('gtpClubLocked')?.classList.remove('hidden');
  document.getElementById('gtpClubRevealed')?.classList.add('hidden');

  const input = /** @type {HTMLInputElement | null} */ (document.getElementById('gtpGuessInput'));
  if (input) {
    input.value = '';
    input.disabled = false;
  }
  document.getElementById('gtpSuggestions')?.classList.add('hidden');
  const submitBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('gtpSubmitBtn'));
  if (submitBtn) submitBtn.disabled = false;

  const hintBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('gtpHintBtn'));
  if (hintBtn) {
    hintBtn.disabled = false;
    hintBtn.textContent = 'Reveal League Hint (-25 pts)';
  }
  document.getElementById('gtpSkipBtn')?.classList.remove('hidden');
  document.getElementById('gtpNextBtn')?.classList.add('hidden');
  document.getElementById('gtpFeedback')?.classList.add('hidden');

  updateGtpHud();
  gtpTimerId = window.setInterval(() => {
    gtpState.timeLeft -= 1;
    updateGtpHud();
    if (gtpState.timeLeft <= 0) {
      clearInterval(gtpTimerId);
      revealGtpPlayer(false, `Time expired! The player was ${p.name}.`);
    }
  }, 1000);
}

function updateGtpHud() {
  const potential = Math.max(20, 100 - gtpState.hintsThisRound * 25 - gtpState.attemptsThisRound * 10);
  const set = (id, v) => {
    const el = document.getElementById(id);
    if (el) el.textContent = v;
  };
  set('gtpRoundVal', `${gtpState.roundIndex} / ${gtpState.roundsPerGame}`);
  set('gtpScoreVal', gtpState.score.toLocaleString());
  set('gtpBestVal', hubState.stats.bestGuessScore.toLocaleString());
  set('gtpStreakVal', String(gtpState.streak));
  set('gtpRecordVal', `${gtpState.correct} / ${gtpState.wrong}`);
  set('gtpTimerVal', `${gtpState.timeLeft}s`);
  set('gtpPoolMeta', `${gtpState.roundPool.length} unseen in pool`);
  set('gtpStatsMeta', `Attempts: ${gtpState.attemptsThisRound} · Hints: ${gtpState.hintsThisRound} / 2`);
  set('gtpPotentialPts', `${gtpState.roundResolved ? 0 : potential} pts available`);

  const progBar = document.getElementById('gtpProgressBar');
  if (progBar) progBar.style.transform = `scaleX(${gtpState.roundIndex / Math.max(1, gtpState.roundsPerGame)})`;
  const tBar = document.getElementById('gtpTimerBar');
  if (tBar) {
    tBar.style.transform = `scaleX(${Math.max(0, gtpState.timeLeft) / GTP_ROUND_TIME})`;
    tBar.classList.toggle('is-warning', gtpState.timeLeft <= 12 && gtpState.timeLeft > 6);
    tBar.classList.toggle('is-danger', gtpState.timeLeft <= 6);
  }
}

function revealGtpLeague() {
  const p = gtpState.currentPlayer;
  document.getElementById('gtpLeagueCard')?.classList.remove('is-locked');
  document.getElementById('gtpLeagueLocked')?.classList.add('hidden');
  document.getElementById('gtpLeagueRevealed')?.classList.remove('hidden');
  applySafeImage(document.getElementById('gtpLeagueLogo'), p.leagueLogoUrl, CREST_FALLBACK_SVG, p.league);
  document.getElementById('gtpLeagueText').textContent = p.league;
}

function revealGtpClub() {
  const p = gtpState.currentPlayer;
  document.getElementById('gtpClubCard')?.classList.remove('is-locked');
  document.getElementById('gtpClubLocked')?.classList.add('hidden');
  document.getElementById('gtpClubRevealed')?.classList.remove('hidden');
  applySafeImage(document.getElementById('gtpClubLogo'), p.clubLogoUrl, CREST_FALLBACK_SVG, p.club);
  document.getElementById('gtpClubText').textContent = p.club;
}

function useGtpHint() {
  if (gtpState.roundResolved || gtpState.hintsThisRound >= 2) return;
  SoundEffects.click();
  gtpState.hintsThisRound += 1;
  gtpState.totalHintsUsed += 1;
  const hintBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('gtpHintBtn'));
  if (gtpState.hintsThisRound === 1) {
    revealGtpLeague();
    if (hintBtn) hintBtn.textContent = 'Reveal Club Hint (-25 pts)';
  } else {
    revealGtpClub();
    if (hintBtn) {
      hintBtn.textContent = 'All Hints Used';
      hintBtn.disabled = true;
    }
  }
  updateGtpHud();
}

function submitGtpGuess(rawGuess) {
  if (gtpState.roundResolved) return;
  const p = gtpState.currentPlayer;
  const matched = resolveTypedPlayer(rawGuess, p);
  const fb = document.getElementById('gtpFeedback');
  const fbIcon = document.getElementById('gtpFeedbackIcon');
  const fbText = document.getElementById('gtpFeedbackText');

  if (matched && matched.name === p.name) {
    const base = Math.max(20, 100 - gtpState.hintsThisRound * 25 - gtpState.attemptsThisRound * 10);
    const speedBonus = Math.floor(gtpState.timeLeft / 3);
    const earned = base + speedBonus;
    gtpState.score += earned;
    gtpState.correct += 1;
    gtpState.streak += 1;
    if (gtpState.streak > gtpState.bestStreak) gtpState.bestStreak = gtpState.streak;
    SoundEffects.correct();
    revealGtpPlayer(true, `Correct! ${p.name} (+${earned} pts)`);
  } else {
    gtpState.attemptsThisRound += 1;
    gtpState.wrong += 1;
    gtpState.streak = 0;
    SoundEffects.wrong();
    if (fb && fbIcon && fbText) {
      fb.className = 'feedback-banner is-error';
      fbIcon.textContent = '✕';
      fbText.textContent = matched ? `${matched.name} is incorrect. Try again!` : 'Incorrect guess. Try again or use a hint.';
      fb.classList.remove('hidden');
    }
    updateGtpHud();
  }
}

function revealGtpPlayer(isSuccess, message) {
  gtpState.roundResolved = true;
  if (gtpTimerId) clearInterval(gtpTimerId);

  const p = gtpState.currentPlayer;
  revealGtpLeague();
  revealGtpClub();

  const portraitCard = document.getElementById('gtpPortraitCard');
  portraitCard?.classList.remove('is-hidden');
  portraitCard?.classList.add(isSuccess ? 'is-revealed' : 'is-skipped');
  document.getElementById('gtpPortraitMystery')?.classList.add('hidden');
  const img = /** @type {HTMLImageElement | null} */ (document.getElementById('gtpPlayerImg'));
  if (img) {
    img.classList.remove('hidden');
    applySafeImage(img, p.playerImageUrl, PLAYER_FALLBACK_SVG, p.name);
  }

  document.getElementById('gtpPlayerTitle').textContent = `${p.name} (#${p.jerseyNumber}) · ${p.rating} OVR`;

  const input = /** @type {HTMLInputElement | null} */ (document.getElementById('gtpGuessInput'));
  if (input) input.disabled = true;
  document.getElementById('gtpSuggestions')?.classList.add('hidden');
  const submitBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('gtpSubmitBtn'));
  if (submitBtn) submitBtn.disabled = true;
  const hintBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('gtpHintBtn'));
  if (hintBtn) hintBtn.disabled = true;
  document.getElementById('gtpSkipBtn')?.classList.add('hidden');

  const nextBtn = document.getElementById('gtpNextBtn');
  if (nextBtn) {
    nextBtn.classList.remove('hidden');
    nextBtn.textContent = gtpState.roundIndex >= gtpState.roundsPerGame ? 'View Final Score →' : 'Next Player →';
  }

  const fb = document.getElementById('gtpFeedback');
  const fbIcon = document.getElementById('gtpFeedbackIcon');
  const fbText = document.getElementById('gtpFeedbackText');
  if (fb && fbIcon && fbText) {
    fb.className = `feedback-banner ${isSuccess ? 'is-success' : 'is-error'}`;
    fbIcon.textContent = isSuccess ? '✓' : '!';
    fbText.textContent = message;
    fb.classList.remove('hidden');
  }
  updateGtpHud();
}

function finishGuessThePlayerGame() {
  if (gtpTimerId) clearInterval(gtpTimerId);
  document.getElementById('gtpStage')?.classList.add('hidden');
  const over = document.getElementById('gtpGameOver');
  if (!over) return;

  const isNewBest = gtpState.score > hubState.stats.bestGuessScore;
  if (isNewBest) hubState.stats.bestGuessScore = gtpState.score;
  hubState.stats.guessGamesPlayed += 1;
  const prize = calculateArenaPrize('guess-player', gtpState.score, gtpState.correct > 0);
  recordMatchResult('Guess the Player', `${gtpState.correct}/${gtpState.roundsPerGame} solved`, gtpState.score, prize.totalCoins, gtpState.correct > 0);
  markDailyTask('guess');

  document.getElementById('gtpFinalScore').textContent = gtpState.score.toLocaleString();
  document.getElementById('gtpCoinsEarnedMsg').textContent = `${isNewBest ? 'New Best Score! · ' : ''}${prize.summaryText}`;

  const grid = document.getElementById('gtpFinalStatsGrid');
  if (grid) {
    grid.innerHTML =
      `<div class="summary-stat"><span class="summary-label">Correct</span><strong class="summary-val">${gtpState.correct}</strong></div>` +
      `<div class="summary-stat"><span class="summary-label">Wrong Attempts</span><strong class="summary-val">${gtpState.wrong}</strong></div>` +
      `<div class="summary-stat"><span class="summary-label">Prize Won</span><strong class="summary-val accent">+${prize.totalCoins} c</strong></div>`;
  }
  over.classList.remove('hidden');
}

// Alphabetical Player Directory inside Guess the Player
let dirSelectedLetter = 'ALL';
let dirPopulated = false;

function initPlayerDirectoryControls() {
  if (dirPopulated) return;
  dirPopulated = true;

  const leagueSelect = document.getElementById('dirLeagueSelect');
  const leagues = [...new Set(PLAYERS_DATABASE.map((p) => p.league))].sort();
  for (const l of leagues) {
    leagueSelect?.insertAdjacentHTML('beforeend', `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`);
  }

  const alphaBar = document.getElementById('dirAlphabetBar');
  if (alphaBar) {
    const counts = {};
    for (const p of PLAYERS_DATABASE) {
      const ch = normalizeText(p.name).charAt(0).toUpperCase();
      counts[ch] = (counts[ch] || 0) + 1;
    }
    const letters = ['ALL', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];
    alphaBar.innerHTML = '';
    for (const ltr of letters) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `alpha-btn${ltr === 'ALL' ? ' is-active' : ''}`;
      btn.textContent = ltr === 'ALL' ? 'All' : ltr;
      btn.disabled = ltr !== 'ALL' && !counts[ltr];
      btn.addEventListener('click', () => {
        dirSelectedLetter = ltr;
        alphaBar.querySelectorAll('.alpha-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        renderPlayerDirectory();
      });
      alphaBar.appendChild(btn);
    }
  }
}

function renderPlayerDirectory() {
  initPlayerDirectoryControls();
  const search = normalizeText(/** @type {HTMLInputElement | null} */ (document.getElementById('dirSearchInput'))?.value || '');
  const status = /** @type {HTMLSelectElement | null} */ (document.getElementById('dirStatusSelect'))?.value || 'all';
  const league = /** @type {HTMLSelectElement | null} */ (document.getElementById('dirLeagueSelect'))?.value || 'all';

  const matches = PLAYERS_DATABASE.filter((p) => {
    if (status === 'stars' && p.isIcon) return false;
    if (status === 'icons' && !p.isIcon) return false;
    if (league !== 'all' && p.league !== league) return false;
    if (dirSelectedLetter !== 'ALL' && normalizeText(p.name).charAt(0).toUpperCase() !== dirSelectedLetter) return false;
    if (search) {
      const blob = normalizeText(`${p.name} ${p.club} ${p.league} ${p.country} #${p.jerseyNumber}`);
      if (!blob.includes(search)) return false;
    }
    return true;
  }).sort((a, b) => a.name.localeCompare(b.name));

  document.getElementById('dirMatchCount').textContent = `Showing ${matches.length} of ${PLAYERS_DATABASE.length} players`;
  document.getElementById('dirResetBtn')?.classList.toggle('hidden', !search && status === 'all' && league === 'all' && dirSelectedLetter === 'ALL');

  const grid = document.getElementById('dirGrid');
  if (!grid) return;
  grid.innerHTML = '';
  for (const p of matches) {
    const card = document.createElement('article');
    card.className = `player-dir-card${p.isIcon ? ' is-icon-dir' : ''}`;

    const pWrap = document.createElement('div');
    pWrap.className = 'dir-portrait-wrap';
    const pImg = document.createElement('img');
    pImg.className = 'dir-portrait';
    pImg.loading = 'lazy';
    applySafeImage(pImg, p.playerImageUrl, PLAYER_FALLBACK_SVG, p.name);
    pWrap.appendChild(pImg);

    const info = document.createElement('div');
    info.className = 'dir-info';
    const title = document.createElement('h3');
    title.className = 'dir-name';
    title.textContent = `${p.name} (#${p.jerseyNumber})`;

    const meta = document.createElement('div');
    meta.className = 'dir-meta-line';
    const flag = document.createElement('img');
    flag.className = 'dir-flag';
    applySafeImage(flag, p.flagUrl, FLAG_FALLBACK_SVG, p.country);
    meta.append(flag, document.createTextNode(`${p.country} · ${p.position} · ${p.rating} OVR`));

    const clubLine = document.createElement('div');
    clubLine.className = 'dir-club-line';
    const cWrap = document.createElement('div');
    cWrap.className = 'dir-crest-wrap';
    const cImg = document.createElement('img');
    cImg.className = 'dir-crest';
    applySafeImage(cImg, p.clubLogoUrl, CREST_FALLBACK_SVG, p.club);
    cWrap.appendChild(cImg);
    const cTxt = document.createElement('span');
    cTxt.className = 'dir-club-text';
    cTxt.textContent = `${p.club} (${p.league})`;
    clubLine.append(cWrap, cTxt);

    info.append(title, meta, clubLine);
    card.append(pWrap, info);
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => openCardDetailModal(p));
    grid.appendChild(card);
  }
}

/* ==========================================================================
   GAME B: FOOTBALL TIC-TAC-TOE (Solo, Vs AI, 2P Local, Online PvP)
   ========================================================================== */
let tttTimerId = null;
let tttAiThinkTimerId = null;

const tttState = {
  mode: 'solo', // 'solo' | 'ai' | '2p' | 'online'
  turn: 1,
  timeLeft: 120,
  score: 0,
  aiScore: 0,
  rows: [],
  cols: [],
  cells: Array(9).fill(null),
  usedPlayers: new Set(),
  activeCellIndex: -1,
  finished: false,
  onlineRoom: null,
  onlineRecorded: false
};

function matchesTttCat(player, cat) {
  if (cat.type === 'club') return (player.clubsPlayed || [player.club]).includes(cat.value);
  if (cat.type === 'country') return player.country === cat.value;
  if (cat.type === 'league') return player.league === cat.value;
  return false;
}

function buildTttCategoryPool() {
  const clubCounts = {};
  const countryCounts = {};
  const leagueCounts = {};
  for (const p of PLAYERS_DATABASE) {
    for (const c of p.clubsPlayed || [p.club]) {
      clubCounts[c] = (clubCounts[c] || 0) + 1;
    }
    countryCounts[p.country] = (countryCounts[p.country] || 0) + 1;
    leagueCounts[p.league] = (leagueCounts[p.league] || 0) + 1;
  }

  const cats = [];
  for (const [c, cnt] of Object.entries(clubCounts)) {
    if (cnt >= 5) cats.push({ type: 'club', value: c, img: getClubInfo(c).logoUrl, isFlag: false });
  }
  for (const [country, cnt] of Object.entries(countryCounts)) {
    if (cnt >= 5) {
      const sample = PLAYERS_DATABASE.find((p) => p.country === country);
      cats.push({ type: 'country', value: country, img: sample?.flagUrl || FLAG_FALLBACK_SVG, isFlag: true });
    }
  }
  for (const [league, cnt] of Object.entries(leagueCounts)) {
    if (cnt >= 8) cats.push({ type: 'league', value: league, img: getLeagueLogo(league), isFlag: false });
  }
  return cats;
}

function generateValidTttBoard() {
  const allCats = shuffleArray(buildTttCategoryPool());
  const rows = [];
  const cols = [];
  const used = new Set();

  function validPair(r, c) {
    if (r.value === c.value) return false;
    if (r.type === 'country' && c.type === 'country') return false;
    if (r.type === 'league' && c.type === 'league') return false;
    return PLAYERS_DATABASE.some((p) => matchesTttCat(p, r) && matchesTttCat(p, c));
  }

  function backtrack(step) {
    if (step === 6) {
      const union = new Set();
      for (const r of rows) {
        for (const c of cols) {
          const matches = PLAYERS_DATABASE.filter((p) => matchesTttCat(p, r) && matchesTttCat(p, c));
          if (matches.length === 0) return false;
          for (const m of matches) union.add(m.name);
        }
      }
      return union.size >= 9;
    }
    for (const cat of allCats) {
      if (used.has(cat.value)) continue;
      if (step < 3) {
        rows.push(cat);
        used.add(cat.value);
        if (backtrack(step + 1)) return true;
        rows.pop();
        used.delete(cat.value);
      } else {
        if (rows.every((r) => validPair(r, cat))) {
          cols.push(cat);
          used.add(cat.value);
          if (backtrack(step + 1)) return true;
          cols.pop();
          used.delete(cat.value);
        }
      }
    }
    return false;
  }

  backtrack(0);
  return { rows, cols };
}

function updateTttModeTabs() {
  document.getElementById('tttSoloBtn')?.classList.toggle('is-active', tttState.mode === 'solo');
  document.getElementById('tttAiBtn')?.classList.toggle('is-active', tttState.mode === 'ai');
  document.getElementById('ttt2PBtn')?.classList.toggle('is-active', tttState.mode === '2p');
  document.getElementById('tttOnlineBtn')?.classList.toggle('is-active', tttState.mode === 'online');
  document.getElementById('tttOnlineLobby')?.classList.toggle('hidden', tttState.mode !== 'online');
}

function renderTttOpenRoomsList() {
  const host = document.getElementById('tttOpenRoomsList');
  if (!host) return;
  const rooms = MultiplayerClient.openTttRooms || [];
  if (rooms.length === 0) {
    host.innerHTML = '';
    return;
  }
  host.innerHTML = rooms
    .map(
      (r) =>
        `<button type="button" class="open-room-chip" data-join-ttt-room="${escapeHtml(r.code)}">Join ${escapeHtml(r.code)} (${escapeHtml(r.host)})</button>`
    )
    .join('');
  host.querySelectorAll('[data-join-ttt-room]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-join-ttt-room');
      if (code) MultiplayerClient.send({ type: 'ttt:join', roomCode: code, name: hubState.username });
    });
  });
}

function handleTttServerState(msg) {
  if (tttState.mode !== 'online') return;
  tttState.onlineRoom = msg;
  tttState.rows = msg.rows;
  tttState.cols = msg.cols;
  tttState.cells = msg.cells.map((entry) =>
    entry ? { owner: entry.owner, player: { name: entry.playerName } } : null
  );
  tttState.usedPlayers = new Set(msg.usedPlayers || []);
  tttState.turn = msg.turn;
  tttState.timeLeft = msg.timeLeft;
  tttState.score = msg.yourSlot === 1 ? msg.p1.score : (msg.p2?.score || 0);
  tttState.finished = msg.status === 'finished';

  const statusBox = document.getElementById('tttOnlineStatus');
  const leaveBtn = document.getElementById('tttLeaveRoomBtn');
  if (leaveBtn) leaveBtn.classList.remove('hidden');

  if (statusBox) {
    if (msg.status === 'waiting') {
      tttState.onlineRecorded = false;
      statusBox.textContent = `Room ${msg.code} active · Waiting for another player to join...`;
    } else if (msg.status === 'playing') {
      const oppName = msg.yourSlot === 1 ? msg.p2?.name : msg.p1.name;
      statusBox.textContent = `Connected in ${msg.code} vs ${oppName} · ${msg.turn === msg.yourSlot ? 'YOUR TURN' : `${oppName}'s turn`}`;
    } else {
      statusBox.textContent = `Room ${msg.code} · ${msg.winnerText}`;
    }
  }

  if (msg.lastFeedback) {
    const fb = document.getElementById('tttFeedback');
    const fbIcon = document.getElementById('tttFeedbackIcon');
    const fbText = document.getElementById('tttFeedbackText');
    if (fb && fbIcon && fbText) {
      fb.className = `feedback-banner ${msg.lastFeedback.isError ? 'is-error' : 'is-success'}`;
      fbIcon.textContent = msg.lastFeedback.isError ? '✕' : '✓';
      fbText.textContent = msg.lastFeedback.text;
      fb.classList.remove('hidden');
    }
  }

  if (msg.status === 'finished') {
    const box = document.getElementById('tttResultBox');
    const title = document.getElementById('tttResultTitle');
    const txt = document.getElementById('tttResultText');
    const youName = msg.yourSlot === 1 ? msg.p1.name : (msg.p2?.name || '');
    const won = msg.winnerText.includes(`${youName} Wins`);
    const prize = calculateArenaPrize('tictactoe', tttState.score, won);

    if (!tttState.onlineRecorded && msg.p2) {
      tttState.onlineRecorded = true;
      hubState.stats.tttPlayed += 1;
      if (won) hubState.stats.tttWins += 1;
      recordMatchResult('Tic-Tac-Toe Online', msg.winnerText, tttState.score, prize.totalCoins, won);
      markDailyTask('ttt');
    }
    if (box && title && txt) {
      title.textContent = msg.winnerText;
      txt.textContent = `Your Score: ${tttState.score} · ${prize.summaryText}`;
      box.classList.remove('hidden');
    }
  } else {
    document.getElementById('tttResultBox')?.classList.add('hidden');
  }

  renderTttBoard();
  updateTttStatus();
}

function startTttGame() {
  if (tttTimerId) clearInterval(tttTimerId);
  if (tttAiThinkTimerId) clearTimeout(tttAiThinkTimerId);
  updateTttModeTabs();

  if (tttState.mode === 'online') {
    MultiplayerClient.connect();
    const statusBox = document.getElementById('tttOnlineStatus');
    const leaveBtn = document.getElementById('tttLeaveRoomBtn');
    if (leaveBtn) leaveBtn.classList.toggle('hidden', !tttState.onlineRoom);
    if (!tttState.onlineRoom) {
      const board = generateValidTttBoard();
      tttState.rows = board.rows;
      tttState.cols = board.cols;
      tttState.cells = Array(9).fill(null);
      tttState.usedPlayers = new Set();
      tttState.turn = 1;
      tttState.timeLeft = 120;
      tttState.score = 0;
      tttState.finished = true;
      if (statusBox) statusBox.textContent = 'Create a room, click Quick Match, or join an open room below.';
    }
    document.getElementById('tttFeedback')?.classList.add('hidden');
    document.getElementById('tttResultBox')?.classList.add('hidden');
    renderTttBoard();
    updateTttStatus();
    return;
  }

  const board = generateValidTttBoard();
  tttState.rows = board.rows;
  tttState.cols = board.cols;
  tttState.cells = Array(9).fill(null);
  tttState.usedPlayers = new Set();
  tttState.turn = 1;
  tttState.timeLeft = 120;
  tttState.score = 0;
  tttState.aiScore = 0;
  tttState.finished = false;
  tttState.activeCellIndex = -1;

  document.getElementById('tttFeedback')?.classList.add('hidden');
  document.getElementById('tttResultBox')?.classList.add('hidden');

  renderTttBoard();
  updateTttStatus();
  tttTimerId = window.setInterval(() => {
    if (tttState.finished) return;
    tttState.timeLeft -= 1;
    updateTttStatus();
    if (tttState.timeLeft <= 0) {
      finishTttBoard('Time Expired!');
    }
  }, 1000);
}

function updateTttStatus() {
  const turnEl = document.getElementById('tttTurnDisplay');
  const timerEl = document.getElementById('tttTimerDisplay');
  const scoreEl = document.getElementById('tttScoreDisplay');
  const mins = String(Math.floor(Math.max(0, tttState.timeLeft) / 60)).padStart(2, '0');
  const secs = String(Math.max(0, tttState.timeLeft) % 60).padStart(2, '0');
  if (timerEl) timerEl.textContent = `${mins}:${secs}`;
  if (scoreEl) scoreEl.textContent = `Score: ${tttState.score}`;
  if (turnEl) {
    if (tttState.mode === 'solo') {
      turnEl.textContent = `Solo · ${tttState.cells.filter(Boolean).length} / 9 solved`;
    } else if (tttState.mode === 'ai') {
      turnEl.textContent = tttState.turn === 1 ? 'Your Turn (Blue)' : 'AI Rival Thinking (Lime)...';
    } else if (tttState.mode === 'online') {
      const room = tttState.onlineRoom;
      if (!room) turnEl.textContent = 'Online PvP · Join or create a room';
      else if (room.status === 'waiting') turnEl.textContent = `Room ${room.code} · Waiting`;
      else turnEl.textContent = room.turn === room.yourSlot ? 'Online · Your Turn' : 'Online · Opponent Turn';
    } else {
      turnEl.textContent = `Player ${tttState.turn}'s Turn (${tttState.turn === 1 ? 'Blue' : 'Lime'})`;
    }
  }
}

function createTttCornerLogo() {
  const cell = document.createElement('div');
  cell.className = 'ttt-cell ttt-header-cell';
  cell.innerHTML =
    `<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">` +
      `<path d="M31 11C21 11 13 18 13 28C13 33 15 37 18 40C16 44 19 52 27 53C29 53 31 52 31 49V11Z" fill="#f5a5b8" stroke="#0b1118" stroke-width="2"/>` +
      `<path d="M23 21C20 21 18 24 20 27M24 33C20 33 19 37 22 40" stroke="#0b1118" stroke-width="2" stroke-linecap="round" fill="none"/>` +
      `<path d="M33 11C45 11 53 20 53 32C53 44 45 53 33 53V11Z" fill="#f8fafc" stroke="#0b1118" stroke-width="2"/>` +
      `<polygon points="33,24 41,28 38,37 33,37" fill="#0b1118"/>` +
      `<polygon points="44,16 50,22 46,27" fill="#0b1118"/>` +
      `<polygon points="45,39 51,42 44,49" fill="#0b1118"/>` +
    `</svg>`;
  return cell;
}

function createTttHeaderCell(cat) {
  const cell = document.createElement('div');
  cell.className = 'ttt-cell ttt-header-cell';
  if (cat.isFlag) {
    const img = document.createElement('img');
    img.className = 'ttt-header-flag';
    applySafeImage(img, cat.img, FLAG_FALLBACK_SVG, cat.value);
    cell.appendChild(img);
  } else {
    const wrap = document.createElement('div');
    wrap.className = 'ttt-header-logo-wrap';
    const img = document.createElement('img');
    img.className = 'ttt-header-logo';
    applySafeImage(img, cat.img, CREST_FALLBACK_SVG, cat.value);
    wrap.appendChild(img);
    cell.appendChild(wrap);
  }
  const sub = document.createElement('span');
  sub.className = 'ttt-header-sub';
  sub.textContent = cat.value;
  cell.appendChild(sub);
  return cell;
}

function renderTttBoard() {
  const grid = document.getElementById('tttGrid');
  if (!grid || tttState.rows.length < 3 || tttState.cols.length < 3) return;
  grid.innerHTML = '';

  grid.appendChild(createTttCornerLogo());
  for (const col of tttState.cols) {
    grid.appendChild(createTttHeaderCell(col));
  }

  const isLockedOnline =
    tttState.mode === 'online' &&
    (!tttState.onlineRoom || tttState.onlineRoom.status !== 'playing' || tttState.onlineRoom.turn !== tttState.onlineRoom.yourSlot);
  const isLockedAi = tttState.mode === 'ai' && tttState.turn === 2;

  for (let r = 0; r < 3; r += 1) {
    grid.appendChild(createTttHeaderCell(tttState.rows[r]));
    for (let c = 0; c < 3; c += 1) {
      const idx = r * 3 + c;
      const entry = tttState.cells[idx];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ttt-cell ttt-play-cell';
      if (entry) {
        btn.disabled = true;
        btn.classList.add(entry.owner === 1 ? 'is-solved-p1' : 'is-solved-p2');
        const lastName = entry.player.name.split(' ').slice(-1)[0];
        btn.innerHTML = `<span class="ttt-solved-check">✓</span><span class="ttt-solved-name">${escapeHtml(lastName)}</span>`;
      } else {
        btn.disabled = tttState.finished || isLockedOnline || isLockedAi;
        btn.innerHTML = '<span class="ttt-plus-circle">+</span>';
        btn.addEventListener('click', () => openTttCellPicker(idx));
      }
      grid.appendChild(btn);
    }
  }
}

function openTttCellPicker(cellIdx) {
  if (tttState.finished || tttState.cells[cellIdx]) return;
  if (tttState.mode === 'ai' && tttState.turn === 2) return;
  if (tttState.mode === 'online') {
    if (!tttState.onlineRoom || tttState.onlineRoom.status !== 'playing' || tttState.onlineRoom.turn !== tttState.onlineRoom.yourSlot) {
      return;
    }
  }
  tttState.activeCellIndex = cellIdx;
  const r = Math.floor(cellIdx / 3);
  const c = cellIdx % 3;
  const rowCat = tttState.rows[r];
  const colCat = tttState.cols[c];

  const modal = document.getElementById('tttPickerModal');
  const criteria = document.getElementById('tttPickerCriteria');
  const input = /** @type {HTMLInputElement | null} */ (document.getElementById('tttPickerInput'));
  if (!modal || !criteria || !input) return;

  criteria.textContent = `Must match ${rowCat.value} AND ${colCat.value}`;
  input.value = '';
  renderTttPickerList('');
  modal.classList.remove('hidden');
  input.focus();
}

function renderTttPickerList(rawQuery) {
  const listEl = document.getElementById('tttPickerList');
  if (!listEl) return;
  const q = normalizeText(rawQuery);
  const pool = q
    ? PLAYERS_DATABASE.filter((p) => normalizeText(p.name).includes(q))
    : shuffleArray(PLAYERS_DATABASE).slice(0, 16);

  listEl.innerHTML = '';
  for (const player of pool.slice(0, 18)) {
    const item = document.createElement('div');
    item.className = 'suggestion-item';
    const alreadyUsed = tttState.usedPlayers.has(player.name);
    item.innerHTML =
      `<div class="suggestion-left">` +
        `<img class="sugg-flag" src="${escapeHtml(player.flagUrl)}" alt="${escapeHtml(player.country)}" referrerpolicy="no-referrer" />` +
        `<span class="sugg-name">${escapeHtml(player.name)}</span>` +
      `</div>` +
      `<span class="sugg-pos">${alreadyUsed ? 'Already Used' : escapeHtml(player.club)}</span>`;

    if (!alreadyUsed) {
      item.setAttribute('data-available-player', player.name);
      item.addEventListener('click', () => submitTttChoice(player));
    } else {
      item.style.opacity = '0.45';
      item.style.cursor = 'not-allowed';
    }
    listEl.appendChild(item);
  }
}

function checkTttLineWin(owner) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  return lines.some((line) => line.every((i) => tttState.cells[i]?.owner === owner));
}

function findBestTttAiMove() {
  const emptyIndices = [];
  for (let i = 0; i < 9; i += 1) {
    if (!tttState.cells[i]) emptyIndices.push(i);
  }
  if (emptyIndices.length === 0) return null;

  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  const findWinningCell = (owner) => {
    for (const line of lines) {
      const owned = line.filter((i) => tttState.cells[i]?.owner === owner);
      const empty = line.filter((i) => !tttState.cells[i]);
      if (owned.length === 2 && empty.length === 1) return empty[0];
    }
    return -1;
  };

  let targetCell = findWinningCell(2);
  if (targetCell < 0) targetCell = findWinningCell(1);
  if (targetCell < 0 && !tttState.cells[4]) targetCell = 4;
  if (targetCell < 0) {
    const corners = [0, 2, 6, 8].filter((i) => !tttState.cells[i]);
    if (corners.length > 0) targetCell = corners[Math.floor(Math.random() * corners.length)];
  }
  if (targetCell < 0) {
    targetCell = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }

  const r = Math.floor(targetCell / 3);
  const c = targetCell % 3;
  const validPlayers = PLAYERS_DATABASE.filter(
    (p) => !tttState.usedPlayers.has(p.name) && matchesTttCat(p, tttState.rows[r]) && matchesTttCat(p, tttState.cols[c])
  );
  if (validPlayers.length === 0) return null;

  // 88% chance AI picks a valid match; 12% chance AI guesses a realistic miss so PvE is engaging
  const pickWrong = Math.random() < 0.12;
  let pickedPlayer = validPlayers[Math.floor(Math.random() * validPlayers.length)];
  if (pickWrong) {
    const wrongPool = PLAYERS_DATABASE.filter(
      (p) => !tttState.usedPlayers.has(p.name) && (!matchesTttCat(p, tttState.rows[r]) || !matchesTttCat(p, tttState.cols[c]))
    );
    if (wrongPool.length > 0) pickedPlayer = wrongPool[Math.floor(Math.random() * wrongPool.length)];
  }

  return { cellIndex: targetCell, player: pickedPlayer };
}

function triggerTttAiTurn() {
  if (tttState.mode !== 'ai' || tttState.turn !== 2 || tttState.finished) return;
  if (tttAiThinkTimerId) clearTimeout(tttAiThinkTimerId);
  renderTttBoard();
  updateTttStatus();

  tttAiThinkTimerId = window.setTimeout(() => {
    if (tttState.mode !== 'ai' || tttState.turn !== 2 || tttState.finished) return;
    const move = findBestTttAiMove();
    if (!move) {
      finishTttBoard('Board Locked — Match Ended!');
      return;
    }

    const r = Math.floor(move.cellIndex / 3);
    const c = move.cellIndex % 3;
    const rowCat = tttState.rows[r];
    const colCat = tttState.cols[c];
    const fb = document.getElementById('tttFeedback');
    const fbIcon = document.getElementById('tttFeedbackIcon');
    const fbText = document.getElementById('tttFeedbackText');

    if (matchesTttCat(move.player, rowCat) && matchesTttCat(move.player, colCat)) {
      tttState.usedPlayers.add(move.player.name);
      tttState.cells[move.cellIndex] = { owner: 2, player: move.player };
      tttState.aiScore += 100;
      SoundEffects.click();

      if (fb && fbIcon && fbText) {
        fb.className = 'feedback-banner is-success';
        fbIcon.textContent = '✓';
        fbText.textContent = `AI Rival placed ${move.player.name} (${rowCat.value} × ${colCat.value}).`;
        fb.classList.remove('hidden');
      }

      if (checkTttLineWin(2)) {
        renderTttBoard();
        finishTttBoard('AI Rival Wins with 3-in-a-row!');
        return;
      }
      if (tttState.cells.every(Boolean)) {
        renderTttBoard();
        finishTttBoard(tttState.score >= tttState.aiScore ? 'You Win on Points!' : 'AI Rival Wins on Points!');
        return;
      }
    } else {
      SoundEffects.click();
      if (fb && fbIcon && fbText) {
        fb.className = 'feedback-banner is-error';
        fbIcon.textContent = '!';
        fbText.textContent = `AI Rival missed with ${move.player.name}! Your turn.`;
        fb.classList.remove('hidden');
      }
    }

    tttState.turn = 1;
    renderTttBoard();
    updateTttStatus();
  }, 850);
}

function submitTttChoice(player) {
  const idx = tttState.activeCellIndex;
  if (idx < 0 || tttState.finished) return;

  document.getElementById('tttPickerModal')?.classList.add('hidden');

  if (tttState.mode === 'online') {
    MultiplayerClient.send({ type: 'ttt:move', cellIndex: idx, playerName: player.name });
    return;
  }

  const r = Math.floor(idx / 3);
  const c = idx % 3;
  const rowCat = tttState.rows[r];
  const colCat = tttState.cols[c];
  const fb = document.getElementById('tttFeedback');
  const fbIcon = document.getElementById('tttFeedbackIcon');
  const fbText = document.getElementById('tttFeedbackText');

  if (tttState.usedPlayers.has(player.name)) {
    SoundEffects.wrong();
    return;
  }

  if (matchesTttCat(player, rowCat) && matchesTttCat(player, colCat)) {
    tttState.usedPlayers.add(player.name);
    tttState.cells[idx] = { owner: tttState.turn, player };
    if (tttState.turn === 1) tttState.score += 100;
    SoundEffects.correct();

    if (fb && fbIcon && fbText) {
      fb.className = 'feedback-banner is-success';
      fbIcon.textContent = '✓';
      fbText.textContent = `${player.name} fits ${rowCat.value} × ${colCat.value}!`;
      fb.classList.remove('hidden');
    }

    if (tttState.mode === '2p' || tttState.mode === 'ai') {
      if (checkTttLineWin(tttState.turn)) {
        if (tttState.turn === 1) tttState.score += 200;
        renderTttBoard();
        finishTttBoard(tttState.mode === 'ai' ? 'You Win with 3-in-a-row!' : `Player ${tttState.turn} Wins with 3-in-a-row!`);
        return;
      }
      if (tttState.cells.every(Boolean)) {
        renderTttBoard();
        finishTttBoard('Board Full — Match Complete!');
        return;
      }
      tttState.turn = tttState.turn === 1 ? 2 : 1;
      renderTttBoard();
      updateTttStatus();
      if (tttState.mode === 'ai' && tttState.turn === 2) {
        triggerTttAiTurn();
      }
      return;
    }

    if (tttState.cells.every(Boolean)) {
      tttState.score += 300;
      renderTttBoard();
      finishTttBoard('Perfect Grid! All 9 Cells Solved!');
      return;
    }

    renderTttBoard();
    updateTttStatus();
  } else {
    SoundEffects.wrong();
    if (fb && fbIcon && fbText) {
      fb.className = 'feedback-banner is-error';
      fbIcon.textContent = '✕';
      fbText.textContent = `${player.name} does not match ${rowCat.value} × ${colCat.value}.`;
      fb.classList.remove('hidden');
    }
    if (tttState.mode === '2p' || tttState.mode === 'ai') {
      tttState.turn = tttState.turn === 1 ? 2 : 1;
      renderTttBoard();
      updateTttStatus();
      if (tttState.mode === 'ai' && tttState.turn === 2) {
        triggerTttAiTurn();
      }
    }
  }
}

function finishTttBoard(titleText) {
  tttState.finished = true;
  if (tttTimerId) clearInterval(tttTimerId);
  if (tttAiThinkTimerId) clearTimeout(tttAiThinkTimerId);

  const solvedCount = tttState.cells.filter(Boolean).length;
  const won =
    titleText.includes('You Win') ||
    titleText.includes('Player 1 Wins') ||
    solvedCount === 9;
  const prize = calculateArenaPrize('tictactoe', tttState.score, won);
  hubState.stats.tttPlayed += 1;
  if (won) hubState.stats.tttWins += 1;
  recordMatchResult('Football Tic-Tac-Toe', `${solvedCount}/9 cells`, tttState.score, prize.totalCoins, won);
  markDailyTask('ttt');

  const box = document.getElementById('tttResultBox');
  const title = document.getElementById('tttResultTitle');
  const txt = document.getElementById('tttResultText');
  if (box && title && txt) {
    title.textContent = titleText;
    txt.textContent = `Score: ${tttState.score} · ${prize.summaryText}`;
    box.classList.remove('hidden');
  }
  renderTttBoard();
  updateTttStatus();
}

/* ==========================================================================
   GAME C: GUESS FROM THE EYES (Verified Eye Visor)
   ========================================================================== */
const eyesState = {
  pool: [],
  round: 0,
  totalRounds: 10,
  score: 0,
  attempt: 1,
  resolved: false
};

function startEyesGame() {
  const verifiedPlayers = Object.keys(VERIFIED_PLAYER_CROPS)
    .filter((name) => Boolean(VERIFIED_PLAYER_CROPS[name]?.eye))
    .map(getPlayerByName)
    .filter(Boolean);
  eyesState.pool = shuffleArray(verifiedPlayers).slice(0, 10);
  eyesState.round = 0;
  eyesState.score = 0;
  document.getElementById('eyesStage')?.classList.remove('hidden');
  document.getElementById('eyesGameOver')?.classList.add('hidden');
  loadNextEyesRound();
}

function loadNextEyesRound() {
  if (eyesState.round >= eyesState.totalRounds || eyesState.round >= eyesState.pool.length) {
    const prize = calculateArenaPrize('eyes', eyesState.score, eyesState.score >= 300);
    recordMatchResult('Guess from the Eyes', `Score ${eyesState.score}`, eyesState.score, prize.totalCoins, eyesState.score >= 300);
    document.getElementById('eyesStage')?.classList.add('hidden');
    document.getElementById('eyesFinalScore').textContent = String(eyesState.score);
    document.getElementById('eyesFinalMsg').textContent = prize.summaryText;
    document.getElementById('eyesGameOver')?.classList.remove('hidden');
    return;
  }

  const p = eyesState.pool[eyesState.round];
  eyesState.round += 1;
  eyesState.attempt = 1;
  eyesState.resolved = false;

  const viewport = document.getElementById('eyesViewport');
  const canvas = document.getElementById('eyesCanvas');
  const clueBox = document.getElementById('eyesClueChips');
  const coords = VERIFIED_PLAYER_CROPS[p.name]?.eye;
  applyVisorTransform(viewport, canvas, coords, 'eyes', 1, false);
  renderVisorClues(clueBox, p, 1, false);

  applySafeImage(document.getElementById('eyesPlayerImg'), p.playerImageUrl, PLAYER_FALLBACK_SVG, 'Mystery footballer eyes');
  document.getElementById('eyesHintText').textContent = 'Attempt 1 of 3 · Eye visor';
  document.getElementById('eyesMeta').textContent = `Round ${eyesState.round} / ${eyesState.pool.length} · Score: ${eyesState.score}`;

  const input = /** @type {HTMLInputElement | null} */ (document.getElementById('eyesInput'));
  if (input) {
    input.value = '';
    input.disabled = false;
  }
  document.getElementById('eyesSuggestions')?.classList.add('hidden');
  const submitBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('eyesSubmitBtn'));
  if (submitBtn) submitBtn.disabled = false;
  document.getElementById('eyesSkipBtn')?.classList.remove('hidden');
  document.getElementById('eyesNextBtn')?.classList.add('hidden');
  document.getElementById('eyesFeedback')?.classList.add('hidden');
}

function submitEyesGuess(rawGuess) {
  if (eyesState.resolved) return;
  const p = eyesState.pool[eyesState.round - 1];
  const matched = resolveTypedPlayer(rawGuess, p);

  if (matched && matched.name === p.name) {
    const pts = Math.max(40, 120 - (eyesState.attempt - 1) * 30);
    eyesState.score += pts;
    SoundEffects.correct();
    resolveEyesRound(true, `Spot on! ${p.name} (+${pts} pts)`);
  } else {
    eyesState.attempt += 1;
    SoundEffects.wrong();
    if (eyesState.attempt > 3) {
      resolveEyesRound(false, `Out of attempts! It was ${p.name}.`);
    } else {
      const viewport = document.getElementById('eyesViewport');
      const canvas = document.getElementById('eyesCanvas');
      const clueBox = document.getElementById('eyesClueChips');
      const coords = VERIFIED_PLAYER_CROPS[p.name]?.eye;
      applyVisorTransform(viewport, canvas, coords, 'eyes', eyesState.attempt, false);
      renderVisorClues(clueBox, p, eyesState.attempt, false);

      document.getElementById('eyesHintText').textContent =
        eyesState.attempt === 2
          ? 'Attempt 2 of 3 · Country unlocked'
          : 'Attempt 3 of 3 · Country & position unlocked';
      const fb = document.getElementById('eyesFeedback');
      document.getElementById('eyesFeedbackIcon').textContent = '✕';
      document.getElementById('eyesFeedbackText').textContent = 'Not quite! New clue unlocked.';
      if (fb) {
        fb.className = 'feedback-banner is-error';
        fb.classList.remove('hidden');
      }
    }
  }
}

function resolveEyesRound(success, msg) {
  eyesState.resolved = true;
  const p = eyesState.pool[eyesState.round - 1];
  const viewport = document.getElementById('eyesViewport');
  const canvas = document.getElementById('eyesCanvas');
  const clueBox = document.getElementById('eyesClueChips');
  applyVisorTransform(viewport, canvas, null, 'eyes', 3, true);
  if (p) renderVisorClues(clueBox, p, 3, true);

  document.getElementById('eyesHintText').textContent = p ? `${p.name} · ${p.rating} OVR` : 'Revealed';
  document.getElementById('eyesMeta').textContent = `Round ${eyesState.round} / ${eyesState.pool.length} · Score: ${eyesState.score}`;

  const input = /** @type {HTMLInputElement | null} */ (document.getElementById('eyesInput'));
  if (input) input.disabled = true;
  const submitBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('eyesSubmitBtn'));
  if (submitBtn) submitBtn.disabled = true;
  document.getElementById('eyesSkipBtn')?.classList.add('hidden');
  document.getElementById('eyesNextBtn')?.classList.remove('hidden');

  const fb = document.getElementById('eyesFeedback');
  document.getElementById('eyesFeedbackIcon').textContent = success ? '✓' : '!';
  document.getElementById('eyesFeedbackText').textContent = msg;
  if (fb) {
    fb.className = `feedback-banner ${success ? 'is-success' : 'is-error'}`;
    fb.classList.remove('hidden');
  }
}

/* ==========================================================================
   GAME C2: GUESS THE PLAYER BY HAIR (Verified Hair Visor)
   ========================================================================== */
const hairState = {
  pool: [],
  round: 0,
  totalRounds: 10,
  score: 0,
  attempt: 1,
  resolved: false
};

function startHairGame() {
  const verifiedPlayers = Object.keys(VERIFIED_PLAYER_CROPS)
    .filter((name) => Array.isArray(VERIFIED_PLAYER_CROPS[name]?.hair))
    .map(getPlayerByName)
    .filter(Boolean);
  hairState.pool = shuffleArray(verifiedPlayers).slice(0, 10);
  hairState.round = 0;
  hairState.score = 0;
  document.getElementById('hairStage')?.classList.remove('hidden');
  document.getElementById('hairGameOver')?.classList.add('hidden');
  loadNextHairRound();
}

function loadNextHairRound() {
  if (hairState.round >= hairState.totalRounds || hairState.round >= hairState.pool.length) {
    const prize = calculateArenaPrize('guess-hair', hairState.score, hairState.score >= 300);
    recordMatchResult('Guess by Hair', `Score ${hairState.score}`, hairState.score, prize.totalCoins, hairState.score >= 300);
    document.getElementById('hairStage')?.classList.add('hidden');
    document.getElementById('hairFinalScore').textContent = String(hairState.score);
    document.getElementById('hairFinalMsg').textContent = prize.summaryText;
    document.getElementById('hairGameOver')?.classList.remove('hidden');
    return;
  }

  const p = hairState.pool[hairState.round];
  hairState.round += 1;
  hairState.attempt = 1;
  hairState.resolved = false;

  const viewport = document.getElementById('hairViewport');
  const canvas = document.getElementById('hairCanvas');
  const clueBox = document.getElementById('hairClueChips');
  const coords = VERIFIED_PLAYER_CROPS[p.name]?.hair;
  applyVisorTransform(viewport, canvas, coords, 'hair', 1, false);
  renderVisorClues(clueBox, p, 1, false);

  applySafeImage(document.getElementById('hairPlayerImg'), p.playerImageUrl, PLAYER_FALLBACK_SVG, 'Mystery footballer hairstyle');
  document.getElementById('hairHintText').textContent = 'Attempt 1 of 3 · Hairstyle crop';
  document.getElementById('hairMeta').textContent = `Round ${hairState.round} / ${hairState.pool.length} · Score: ${hairState.score}`;

  const input = /** @type {HTMLInputElement | null} */ (document.getElementById('hairInput'));
  if (input) {
    input.value = '';
    input.disabled = false;
  }
  document.getElementById('hairSuggestions')?.classList.add('hidden');
  const submitBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('hairSubmitBtn'));
  if (submitBtn) submitBtn.disabled = false;
  document.getElementById('hairSkipBtn')?.classList.remove('hidden');
  document.getElementById('hairNextBtn')?.classList.add('hidden');
  document.getElementById('hairFeedback')?.classList.add('hidden');
}

function submitHairGuess(rawGuess) {
  if (hairState.resolved) return;
  const p = hairState.pool[hairState.round - 1];
  const matched = resolveTypedPlayer(rawGuess, p);

  if (matched && matched.name === p.name) {
    const pts = Math.max(40, 120 - (hairState.attempt - 1) * 30);
    hairState.score += pts;
    SoundEffects.correct();
    resolveHairRound(true, `Spot on! ${p.name} (+${pts} pts)`);
  } else {
    hairState.attempt += 1;
    SoundEffects.wrong();
    if (hairState.attempt > 3) {
      resolveHairRound(false, `Out of attempts! It was ${p.name}.`);
    } else {
      const viewport = document.getElementById('hairViewport');
      const canvas = document.getElementById('hairCanvas');
      const clueBox = document.getElementById('hairClueChips');
      const coords = VERIFIED_PLAYER_CROPS[p.name]?.hair;
      applyVisorTransform(viewport, canvas, coords, 'hair', hairState.attempt, false);
      renderVisorClues(clueBox, p, hairState.attempt, false);

      document.getElementById('hairHintText').textContent =
        hairState.attempt === 2
          ? 'Attempt 2 of 3 · Country unlocked'
          : 'Attempt 3 of 3 · Country & position unlocked';
      const fb = document.getElementById('hairFeedback');
      document.getElementById('hairFeedbackIcon').textContent = '✕';
      document.getElementById('hairFeedbackText').textContent = 'Not quite! New clue unlocked.';
      if (fb) {
        fb.className = 'feedback-banner is-error';
        fb.classList.remove('hidden');
      }
    }
  }
}

function resolveHairRound(success, msg) {
  hairState.resolved = true;
  const p = hairState.pool[hairState.round - 1];
  const viewport = document.getElementById('hairViewport');
  const canvas = document.getElementById('hairCanvas');
  const clueBox = document.getElementById('hairClueChips');
  applyVisorTransform(viewport, canvas, null, 'hair', 3, true);
  if (p) renderVisorClues(clueBox, p, 3, true);

  document.getElementById('hairHintText').textContent = p ? `${p.name} · ${p.rating} OVR` : 'Revealed';
  document.getElementById('hairMeta').textContent = `Round ${hairState.round} / ${hairState.pool.length} · Score: ${hairState.score}`;

  const input = /** @type {HTMLInputElement | null} */ (document.getElementById('hairInput'));
  if (input) input.disabled = true;
  const submitBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('hairSubmitBtn'));
  if (submitBtn) submitBtn.disabled = true;
  document.getElementById('hairSkipBtn')?.classList.add('hidden');
  document.getElementById('hairNextBtn')?.classList.remove('hidden');

  const fb = document.getElementById('hairFeedback');
  document.getElementById('hairFeedbackIcon').textContent = success ? '✓' : '!';
  document.getElementById('hairFeedbackText').textContent = msg;
  if (fb) {
    fb.className = `feedback-banner ${success ? 'is-success' : 'is-error'}`;
    fb.classList.remove('hidden');
  }
}

/* ==========================================================================
   GAME D: WHO IS BETTER?
   ========================================================================== */
const betterState = {
  round: 0,
  totalRounds: 12,
  score: 0,
  streak: 0,
  leftPlayer: null,
  rightPlayer: null,
  resolved: false
};

function startBetterGame() {
  betterState.round = 0;
  betterState.score = 0;
  betterState.streak = 0;
  document.getElementById('betterStage')?.classList.remove('hidden');
  document.getElementById('betterGameOver')?.classList.add('hidden');
  loadNextBetterMatchup();
}

function loadNextBetterMatchup() {
  if (betterState.round >= betterState.totalRounds) {
    const prize = calculateArenaPrize('better', betterState.score, betterState.score >= 500);
    recordMatchResult('Who Is Better?', `Score ${betterState.score}`, betterState.score, prize.totalCoins, betterState.score >= 500);
    document.getElementById('betterStage')?.classList.add('hidden');
    document.getElementById('betterFinalScore').textContent = String(betterState.score);
    document.getElementById('betterFinalMsg').textContent = prize.summaryText;
    document.getElementById('betterGameOver')?.classList.remove('hidden');
    return;
  }

  betterState.round += 1;
  betterState.resolved = false;

  const minDiff = betterState.round <= 4 ? 7 : betterState.round <= 8 ? 3 : 1;
  const maxDiff = betterState.round <= 4 ? 18 : betterState.round <= 8 ? 8 : 4;

  let left = PLAYERS_DATABASE[Math.floor(Math.random() * PLAYERS_DATABASE.length)];
  let right = left;
  for (let tries = 0; tries < 80; tries += 1) {
    const cand = PLAYERS_DATABASE[Math.floor(Math.random() * PLAYERS_DATABASE.length)];
    const diff = Math.abs(left.rating - cand.rating);
    if (cand.name !== left.name && diff >= minDiff && diff <= maxDiff) {
      right = cand;
      break;
    }
  }
  if (right.name === left.name || right.rating === left.rating) {
    right = PLAYERS_DATABASE.find((p) => p.name !== left.name && p.rating !== left.rating) || PLAYERS_DATABASE[1];
  }

  betterState.leftPlayer = left;
  betterState.rightPlayer = right;
  renderBetterCards(true);
}

function renderBetterCards(hideRating) {
  const leftBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('betterLeftBtn'));
  const rightBtn = /** @type {HTMLButtonElement | null} */ (document.getElementById('betterRightBtn'));
  if (!leftBtn || !rightBtn) return;

  leftBtn.innerHTML = '';
  rightBtn.innerHTML = '';
  leftBtn.classList.remove('is-winner', 'is-loser');
  rightBtn.classList.remove('is-winner', 'is-loser');

  leftBtn.appendChild(createPlayerCardElement(betterState.leftPlayer, { hideRating, disableModal: true }));
  rightBtn.appendChild(createPlayerCardElement(betterState.rightPlayer, { hideRating, disableModal: true }));
  leftBtn.disabled = !hideRating;
  rightBtn.disabled = !hideRating;

  if (!hideRating) {
    const leftWon = betterState.leftPlayer.rating > betterState.rightPlayer.rating;
    leftBtn.classList.add(leftWon ? 'is-winner' : 'is-loser');
    rightBtn.classList.add(leftWon ? 'is-loser' : 'is-winner');
  }

  document.getElementById('betterMeta').textContent = `Round ${betterState.round} / ${betterState.totalRounds} · Score: ${betterState.score} · Streak: ${betterState.streak}`;
  if (hideRating) {
    document.getElementById('betterFeedback')?.classList.add('hidden');
    document.getElementById('betterNextBtn')?.classList.add('hidden');
  }
}

function pickBetterSide(side) {
  if (betterState.resolved) return;
  betterState.resolved = true;
  const chosen = side === 'left' ? betterState.leftPlayer : betterState.rightPlayer;
  const other = side === 'left' ? betterState.rightPlayer : betterState.leftPlayer;
  const correct = chosen.rating > other.rating;

  if (correct) {
    betterState.streak += 1;
    if (betterState.streak > hubState.stats.bestStreak) hubState.stats.bestStreak = betterState.streak;
    const pts = 60 + betterState.streak * 10;
    betterState.score += pts;
    SoundEffects.correct();
  } else {
    betterState.streak = 0;
    SoundEffects.wrong();
  }

  renderBetterCards(false);
  const fb = document.getElementById('betterFeedback');
  document.getElementById('betterFeedbackIcon').textContent = correct ? '✓' : '✕';
  document.getElementById('betterFeedbackText').textContent = `${betterState.leftPlayer.name} (${betterState.leftPlayer.rating}) vs ${betterState.rightPlayer.name} (${betterState.rightPlayer.rating})`;
  if (fb) {
    fb.className = `feedback-banner ${correct ? 'is-success' : 'is-error'}`;
    fb.classList.remove('hidden');
  }
  document.getElementById('betterNextBtn')?.classList.remove('hidden');
  checkAndUnlockAchievements();
}

/* ==========================================================================
   GAMES E/F/G: TRIVIA ARENA (GUESS THE CLUB, GUESS THE COUNTRY, CAREER QUIZ)
   ========================================================================== */
const triviaState = {
  type: 'guess-club',
  difficulty: 'easy',
  questions: [],
  index: 0,
  score: 0,
  resolved: false
};

function buildTriviaQuestions(type) {
  const qs = [];
  if (type === 'guess-club') {
    const clubKeys = shuffleArray(Object.keys(CLUBS)).slice(0, 10);
    for (const club of clubKeys) {
      const info = getClubInfo(club);
      const distractors = shuffleArray(Object.keys(CLUBS).filter((c) => c !== club)).slice(0, 3);
      qs.push({
        visualType: 'logo',
        visualSrc: info.logoUrl,
        prompt: `Which football club from ${info.league} uses this badge?`,
        answer: club,
        options: shuffleArray([club, ...distractors])
      });
    }
  } else if (type === 'guess-country') {
    const uniqueCountries = [...new Set(PLAYERS_DATABASE.map((p) => p.country))];
    const picked = shuffleArray(uniqueCountries).slice(0, 10);
    for (const country of picked) {
      const sample = PLAYERS_DATABASE.find((p) => p.country === country);
      const distractors = shuffleArray(uniqueCountries.filter((c) => c !== country)).slice(0, 3);
      qs.push({
        visualType: 'flag',
        visualSrc: sample?.flagUrl || FLAG_FALLBACK_SVG,
        prompt: 'Which national football team does this flag represent?',
        answer: country,
        options: shuffleArray([country, ...distractors])
      });
    }
  } else {
    const players = shuffleArray(PLAYERS_DATABASE).slice(0, 10);
    players.forEach((p, idx) => {
      const mod = idx % 3;
      if (mod === 0) {
        const allClubs = Object.keys(CLUBS).filter((c) => c !== p.club);
        qs.push({
          visualType: 'player',
          visualSrc: p.playerImageUrl,
          prompt: `Which club is ${p.name} associated with in the hub database?`,
          answer: p.club,
          options: shuffleArray([p.club, ...shuffleArray(allClubs).slice(0, 3)])
        });
      } else if (mod === 1) {
        const allCountries = [...new Set(PLAYERS_DATABASE.map((x) => x.country))].filter((c) => c !== p.country);
        qs.push({
          visualType: 'player',
          visualSrc: p.playerImageUrl,
          prompt: `Which national team does ${p.name} represent?`,
          answer: p.country,
          options: shuffleArray([p.country, ...shuffleArray(allCountries).slice(0, 3)])
        });
      } else {
        const jerseys = new Set([String(p.jerseyNumber)]);
        while (jerseys.size < 4) {
          jerseys.add(String(Math.floor(Math.random() * 29) + 1));
        }
        qs.push({
          visualType: 'player',
          visualSrc: p.playerImageUrl,
          prompt: `What jersey number does ${p.name} wear here?`,
          answer: String(p.jerseyNumber),
          options: shuffleArray([...jerseys])
        });
      }
    });
  }
  return qs;
}

function startTriviaGame(gameType) {
  triviaState.type = gameType;
  const diffSel = /** @type {HTMLSelectElement | null} */ (document.getElementById('triviaDifficultySelect'));
  triviaState.difficulty = diffSel?.value || 'easy';
  triviaState.questions = buildTriviaQuestions(gameType);
  triviaState.index = 0;
  triviaState.score = 0;
  document.getElementById('triviaStage')?.classList.remove('hidden');
  document.getElementById('triviaGameOver')?.classList.add('hidden');
  renderTriviaQuestion();
}

function renderTriviaQuestion() {
  if (triviaState.index >= triviaState.questions.length) {
    const label = GAMES_CATALOG.find((g) => g.id === triviaState.type)?.title || 'Trivia Quiz';
    const prize = calculateArenaPrize(triviaState.type, triviaState.score, triviaState.score >= 400);
    recordMatchResult(label, `Score ${triviaState.score}`, triviaState.score, prize.totalCoins, triviaState.score >= 400);
    document.getElementById('triviaStage')?.classList.add('hidden');
    document.getElementById('triviaOverTitle').textContent = `${label} Complete`;
    document.getElementById('triviaFinalScore').textContent = String(triviaState.score);
    document.getElementById('triviaFinalMsg').textContent = prize.summaryText;
    document.getElementById('triviaGameOver')?.classList.remove('hidden');
    return;
  }

  triviaState.resolved = false;
  const q = triviaState.questions[triviaState.index];
  document.getElementById('triviaMeta').textContent = `Question ${triviaState.index + 1} / ${triviaState.questions.length} · Score: ${triviaState.score}`;
  document.getElementById('triviaQuestionText').textContent = q.prompt;

  const visualBox = document.getElementById('triviaVisualBox');
  if (visualBox) {
    visualBox.innerHTML = '';
    if (q.visualType === 'logo') {
      const frame = document.createElement('div');
      frame.className = 'trivia-logo-frame';
      const img = document.createElement('img');
      applySafeImage(img, q.visualSrc, CREST_FALLBACK_SVG, 'Club crest');
      frame.appendChild(img);
      visualBox.appendChild(frame);
    } else if (q.visualType === 'flag') {
      const img = document.createElement('img');
      img.className = 'trivia-flag-big';
      applySafeImage(img, q.visualSrc, FLAG_FALLBACK_SVG, 'National flag');
      visualBox.appendChild(img);
    } else {
      const frame = document.createElement('div');
      frame.className = 'portrait-card';
      frame.style.width = '126px';
      const img = document.createElement('img');
      img.className = 'player-photo';
      applySafeImage(img, q.visualSrc, PLAYER_FALLBACK_SVG, 'Player');
      frame.appendChild(img);
      visualBox.appendChild(frame);
    }
  }

  const optsGrid = document.getElementById('triviaOptionsGrid');
  const hardForm = document.getElementById('triviaHardForm');
  const hardInput = /** @type {HTMLInputElement | null} */ (document.getElementById('triviaHardInput'));

  document.getElementById('triviaFeedback')?.classList.add('hidden');
  document.getElementById('triviaNextBtn')?.classList.add('hidden');

  if (triviaState.difficulty === 'hard') {
    optsGrid?.classList.add('hidden');
    hardForm?.classList.remove('hidden');
    if (hardInput) {
      hardInput.value = '';
      hardInput.disabled = false;
      hardInput.focus();
    }
  } else {
    hardForm?.classList.add('hidden');
    optsGrid?.classList.remove('hidden');
    if (optsGrid) {
      optsGrid.innerHTML = '';
      for (const opt of q.options) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'trivia-option-btn';
        btn.textContent = opt;
        btn.addEventListener('click', () => submitTriviaAnswer(opt, btn));
        optsGrid.appendChild(btn);
      }
    }
  }
}

function submitTriviaAnswer(userVal, clickedBtn = null) {
  if (triviaState.resolved) return;
  triviaState.resolved = true;
  const q = triviaState.questions[triviaState.index];
  const isCorrect = matchesTriviaAnswer(userVal, q.answer);
  const pts = triviaState.difficulty === 'hard' ? 120 : 80;

  if (isCorrect) {
    triviaState.score += pts;
    SoundEffects.correct();
  } else {
    SoundEffects.wrong();
  }

  const optsGrid = document.getElementById('triviaOptionsGrid');
  optsGrid?.querySelectorAll('button').forEach((btn) => {
    btn.disabled = true;
    if (normalizeText(btn.textContent) === normalizeText(q.answer)) {
      btn.classList.add('is-correct');
    } else if (btn === clickedBtn && !isCorrect) {
      btn.classList.add('is-wrong');
    }
  });

  const hardInput = /** @type {HTMLInputElement | null} */ (document.getElementById('triviaHardInput'));
  if (hardInput) hardInput.disabled = true;

  const fb = document.getElementById('triviaFeedback');
  document.getElementById('triviaFeedbackIcon').textContent = isCorrect ? '✓' : '✕';
  document.getElementById('triviaFeedbackText').textContent = isCorrect ? `Correct! +${pts} pts` : `Answer: ${q.answer}`;
  if (fb) {
    fb.className = `feedback-banner ${isCorrect ? 'is-success' : 'is-error'}`;
    fb.classList.remove('hidden');
  }
  document.getElementById('triviaMeta').textContent = `Question ${triviaState.index + 1} / ${triviaState.questions.length} · Score: ${triviaState.score}`;
  document.getElementById('triviaNextBtn')?.classList.remove('hidden');
}

/* ==========================================================================
   LEADERBOARD, PROFILE, ACHIEVEMENTS, SETTINGS
   ========================================================================== */
let activeLeaderboardTab = 'overall';

const RIVAL_MANAGERS = [
  { name: 'Pep Tactics', avatar: '🧠', points: 4250, auctionWins: 9, bestPower: 93.4, gamesPlayed: 38, winPct: 74 },
  { name: 'Klopp Press', avatar: '🔥', points: 3680, auctionWins: 7, bestPower: 91.8, gamesPlayed: 32, winPct: 68 },
  { name: 'Carlo Maestro', avatar: '👑', points: 3210, auctionWins: 6, bestPower: 92.2, gamesPlayed: 29, winPct: 65 },
  { name: 'Xabi Vision', avatar: '⚡', points: 2790, auctionWins: 5, bestPower: 90.4, gamesPlayed: 24, winPct: 63 },
  { name: 'Arteta Control', avatar: '🎯', points: 2150, auctionWins: 4, bestPower: 89.0, gamesPlayed: 21, winPct: 57 },
  { name: 'Zizou Legends', avatar: '⭐', points: 1740, auctionWins: 3, bestPower: 88.6, gamesPlayed: 18, winPct: 55 },
  { name: 'Rookie Scout', avatar: '⚽', points: 920, auctionWins: 1, bestPower: 85.2, gamesPlayed: 12, winPct: 42 }
];

function buildLeaderboardRows(tab) {
  const userWinPct =
    hubState.stats.gamesPlayed > 0 ? Math.round((hubState.stats.gamesWon / hubState.stats.gamesPlayed) * 100) : 0;
  const userRow = {
    name: `${hubState.username} (You)`,
    avatar: hubState.avatar,
    points:
      tab === 'guessing'
        ? hubState.stats.bestGuessScore
        : tab === 'tictactoe'
          ? hubState.stats.tttWins * 400
          : tab === 'auction'
            ? hubState.stats.auctionWins * 500
            : hubState.stats.totalPoints,
    auctionWins: hubState.stats.auctionWins,
    bestPower: Math.max(hubState.stats.bestTeamPower, computeLineupMetrics().avg),
    gamesPlayed: hubState.stats.gamesPlayed,
    winPct: userWinPct,
    isYou: true
  };

  const cloudEntries = (cloudLeaderboardRows || [])
    .filter((entry) => entry && entry.uid !== currentAuthUser?.uid)
    .map((entry) => ({
      name: `${entry.username} (Cloud)`,
      avatar: entry.avatar || '⚽',
      points:
        tab === 'guessing'
          ? Number(entry.bestGuessScore || 0)
          : tab === 'tictactoe'
            ? Number(entry.tttWins || 0) * 400
            : tab === 'auction'
              ? Number(entry.auctionWins || 0) * 500
              : Number(entry.points || 0),
      auctionWins: Number(entry.auctionWins || 0),
      bestPower: Number(entry.bestPower || 0),
      gamesPlayed: Number(entry.gamesPlayed || 0),
      winPct: Number(entry.winPct || 0),
      isYou: false
    }));

  const rows = [
    userRow,
    ...cloudEntries,
    ...RIVAL_MANAGERS.map((r) => ({
      ...r,
      points:
        tab === 'guessing'
          ? Math.round(r.points * 0.42)
          : tab === 'tictactoe'
            ? r.auctionWins * 320
            : tab === 'auction'
              ? r.auctionWins * 500
              : r.points,
      isYou: false
    }))
  ];

  rows.sort((a, b) => b.points - a.points || b.auctionWins - a.auctionWins);
  return rows;
}

function renderLeaderboardView() {
  const tbody = document.getElementById('leaderboardTableBody');
  if (!tbody) return;
  const rows = buildLeaderboardRows(activeLeaderboardTab);
  tbody.innerHTML = rows
    .map(
      (r, i) =>
        `<tr class="${r.isYou ? 'is-you' : ''}">` +
          `<td class="tabular-nums">#${i + 1}</td>` +
          `<td>${escapeHtml(r.avatar)} <strong>${escapeHtml(r.name)}</strong></td>` +
          `<td class="tabular-nums accent">${r.points.toLocaleString()}</td>` +
          `<td class="tabular-nums">${r.auctionWins}</td>` +
          `<td class="tabular-nums">${r.bestPower.toFixed(1)}</td>` +
          `<td class="tabular-nums">${r.gamesPlayed}</td>` +
          `<td class="tabular-nums">${r.winPct}%</td>` +
        `</tr>`
    )
    .join('');
}

function renderProfileView() {
  const nameInput = /** @type {HTMLInputElement | null} */ (document.getElementById('profileUsernameInput'));
  if (nameInput) nameInput.value = hubState.username;

  const avatarGrid = document.getElementById('avatarPickerGrid');
  if (avatarGrid) {
    avatarGrid.innerHTML = '';
    for (const emoji of AVATAR_CHOICES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `avatar-choice-btn${hubState.avatar === emoji ? ' is-selected' : ''}`;
      btn.textContent = emoji;
      btn.addEventListener('click', () => {
        hubState.avatar = emoji;
        saveState();
        syncGlobalHeader();
        renderProfileView();
        showToast('Avatar updated!');
      });
      avatarGrid.appendChild(btn);
    }
  }

  const statsGrid = document.getElementById('profileStatsGrid');
  if (statsGrid) {
    const uniqueCount = Object.keys(hubState.inventory).filter((k) => hubState.inventory[k] > 0).length;
    const stats = [
      ['Total Points', hubState.stats.totalPoints.toLocaleString()],
      ['Best Guess Score', hubState.stats.bestGuessScore.toLocaleString()],
      ['Unique Cards', `${uniqueCount} / ${PLAYERS_DATABASE.length}`],
      ['Packs Opened', String(hubState.stats.packsOpened)],
      ['Auction Wins', `${hubState.stats.auctionWins} / ${hubState.stats.auctionPlayed}`],
      ['Tic-Tac-Toe Wins', `${hubState.stats.tttWins} / ${hubState.stats.tttPlayed}`]
    ];
    statsGrid.innerHTML = stats
      .map(([lbl, val]) => `<div class="summary-stat"><span class="summary-label">${escapeHtml(lbl)}</span><strong class="summary-val">${escapeHtml(val)}</strong></div>`)
      .join('');
  }

  const achGrid = document.getElementById('profileAchievementsGrid');
  if (achGrid) {
    achGrid.innerHTML = ACHIEVEMENTS_CATALOG.map((ach) => {
      const unlocked = Boolean(hubState.achievements[ach.id]);
      return `<div class="ach-card${unlocked ? ' is-unlocked' : ''}"><strong>${escapeHtml(ach.title)} ${unlocked ? '✓' : ''}</strong><span>${escapeHtml(ach.desc)}</span></div>`;
    }).join('');
  }

  const histList = document.getElementById('profileHistoryList');
  if (histList) {
    if (hubState.matchHistory.length === 0) {
      histList.innerHTML = '<div class="compact-row"><span>No matches played yet. Jump into a game!</span></div>';
    } else {
      histList.innerHTML = hubState.matchHistory
        .map(
          (m) =>
            `<div class="compact-row">` +
              `<span><strong>${escapeHtml(m.mode)}</strong> · ${escapeHtml(m.result)} (${escapeHtml(m.date)})</span>` +
              `<strong class="tabular-nums accent">${m.score} pts · +${m.coins}c</strong>` +
            `</div>`
        )
        .join('');
    }
  }
}

/* ==========================================================================
   EVENT BINDINGS & BOOTSTRAP
   ========================================================================== */
function bindAllEvents() {
  document.addEventListener('click', (e) => {
    const target = /** @type {HTMLElement | null} */ (e.target);
    const navBtn = target?.closest('[data-nav]');
    if (navBtn) {
      e.preventDefault();
      SoundEffects.click();
      const dest = navBtn.getAttribute('data-nav');
      if (dest) navigateTo(dest);
      return;
    }

    const launchBtn = target?.closest('[data-launch-game]');
    if (launchBtn) {
      e.preventDefault();
      SoundEffects.click();
      const gId = launchBtn.getAttribute('data-launch-game');
      if (gId) launchGame(gId);
    }
  });

  document.getElementById('brandHomeLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo('home');
  });

  document.getElementById('backToGamesBtn')?.addEventListener('click', () => {
    SoundEffects.click();
    showGamesMenu();
  });

  const toggleSound = () => {
    hubState.muted = !hubState.muted;
    saveState();
    syncGlobalHeader();
    showToast(hubState.muted ? 'Sound effects muted' : 'Sound effects enabled');
  };
  document.getElementById('headerSoundBtn')?.addEventListener('click', toggleSound);
  document.getElementById('settingsSoundBtn')?.addEventListener('click', toggleSound);

  document.getElementById('claimDailyBtn')?.addEventListener('click', () => {
    const today = new Date().toDateString();
    if (hubState.dailyRewardLastDate === today) return;
    hubState.dailyRewardLastDate = today;
    awardCoins(250);
    SoundEffects.packOpen();
    showToast('+250 Daily Login Coins claimed!');
    renderHomeDashboard();
  });

  document.getElementById('revealNextCardBtn')?.addEventListener('click', revealNextPackCard);
  document.getElementById('revealAllCardsBtn')?.addEventListener('click', revealAllPackCards);
  document.getElementById('closePackStageBtn')?.addEventListener('click', () => {
    document.getElementById('packOpenStage')?.classList.add('hidden');
    document.getElementById('packStoreGrid')?.classList.remove('hidden');
  });

  ['invSearchInput', 'invRaritySelect', 'invPositionSelect', 'invCountrySelect', 'invLeagueSelect', 'invClubSelect', 'invSortSelect'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(id === 'invSearchInput' ? 'input' : 'change', renderInventoryView);
  });
  document.getElementById('invResetFiltersBtn')?.addEventListener('click', () => {
    const setVal = (id, val) => {
      const el = /** @type {HTMLInputElement | HTMLSelectElement | null} */ (document.getElementById(id));
      if (el) el.value = val;
    };
    setVal('invSearchInput', '');
    setVal('invRaritySelect', 'all');
    setVal('invPositionSelect', 'all');
    setVal('invCountrySelect', 'all');
    setVal('invLeagueSelect', 'all');
    setVal('invClubSelect', 'all');
    setVal('invSortSelect', 'power-desc');
    renderInventoryView();
  });
  document.getElementById('compareLineupBtn')?.addEventListener('click', openCompareLineupModal);
  document.getElementById('compareOpponentSelect')?.addEventListener('change', renderCompareResult);

  // Auction Controls (AI, 2P Local, and Live Online PvP)
  document.getElementById('startAiAuctionBtn')?.addEventListener('click', () => startAuctionMatch('ai'));
  document.getElementById('startLocalAuctionBtn')?.addEventListener('click', () => startAuctionMatch('local'));
  document.getElementById('aucQuickMatchBtn')?.addEventListener('click', () => {
    MultiplayerClient.send({ type: 'auc:quick_match', name: hubState.username });
  });
  document.getElementById('createRoomBtn')?.addEventListener('click', () => {
    MultiplayerClient.send({ type: 'auc:create', name: hubState.username });
  });
  document.getElementById('joinRoomBtn')?.addEventListener('click', () => {
    const code = /** @type {HTMLInputElement | null} */ (document.getElementById('joinRoomInput'))?.value.trim().toUpperCase();
    if (!code) {
      showToast('Enter an auction room code first.');
      return;
    }
    MultiplayerClient.send({ type: 'auc:join', roomCode: code, name: hubState.username });
  });
  document.getElementById('aucLeaveBtn')?.addEventListener('click', () => {
    if (auctionState.mode === 'online') {
      MultiplayerClient.send({ type: 'auc:leave' });
    }
    renderAuctionLobby();
  });

  document.querySelectorAll('.auc-open-btn').forEach((btn) => {
    btn.addEventListener('click', () => submitAuctionOpenBid(Number(btn.getAttribute('data-bid') || 1)));
  });
  document.getElementById('aucRaiseBtn')?.addEventListener('click', raiseAuctionBid);
  document.getElementById('aucPassBtn')?.addEventListener('click', passAuctionTurn);
  document.getElementById('aucNextRoundBtn')?.addEventListener('click', advanceAuctionOrFinish);
  document.getElementById('aucPlayAgainBtn')?.addEventListener('click', renderAuctionLobby);

  // Guess the Player Controls
  document.getElementById('gtpPlayTab')?.addEventListener('click', () => switchGtpTab('play'));
  document.getElementById('gtpBrowseTab')?.addEventListener('click', () => switchGtpTab('browse'));
  document.getElementById('gtpNewGameBtn')?.addEventListener('click', startGuessThePlayerGame);
  document.getElementById('gtpPlayAgainBtn')?.addEventListener('click', startGuessThePlayerGame);
  document.getElementById('gtpPoolModeSelect')?.addEventListener('change', startGuessThePlayerGame);
  document.getElementById('gtpRoundCountSelect')?.addEventListener('change', startGuessThePlayerGame);
  document.getElementById('gtpHintBtn')?.addEventListener('click', useGtpHint);
  document.getElementById('gtpSkipBtn')?.addEventListener('click', () => {
    if (gtpState.roundResolved) return;
    gtpState.streak = 0;
    SoundEffects.wrong();
    revealGtpPlayer(false, `Skipped! The player was ${gtpState.currentPlayer.name}.`);
  });
  document.getElementById('gtpNextBtn')?.addEventListener('click', loadNextGtpRound);

  const gtpInput = /** @type {HTMLInputElement | null} */ (document.getElementById('gtpGuessInput'));
  const gtpSugg = document.getElementById('gtpSuggestions');
  if (gtpInput && gtpSugg) {
    setupAutocomplete(gtpInput, gtpSugg, (player) => submitGtpGuess(player.name));
  }
  document.getElementById('gtpGuessForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    submitGtpGuess(gtpInput?.value || '');
  });

  // Guess the Player Directory filters
  document.getElementById('dirSearchInput')?.addEventListener('input', renderPlayerDirectory);
  document.getElementById('dirStatusSelect')?.addEventListener('change', renderPlayerDirectory);
  document.getElementById('dirLeagueSelect')?.addEventListener('change', renderPlayerDirectory);
  document.getElementById('dirResetBtn')?.addEventListener('click', () => {
    const s = /** @type {HTMLInputElement | null} */ (document.getElementById('dirSearchInput'));
    const st = /** @type {HTMLSelectElement | null} */ (document.getElementById('dirStatusSelect'));
    const lg = /** @type {HTMLSelectElement | null} */ (document.getElementById('dirLeagueSelect'));
    if (s) s.value = '';
    if (st) st.value = 'all';
    if (lg) lg.value = 'all';
    dirSelectedLetter = 'ALL';
    document.querySelectorAll('#dirAlphabetBar .alpha-btn').forEach((b, i) => b.classList.toggle('is-active', i === 0));
    renderPlayerDirectory();
  });

  // Tic-Tac-Toe Controls (Solo, Vs AI, 2P Local, Online PvP)
  document.getElementById('tttSoloBtn')?.addEventListener('click', () => {
    if (tttState.mode === 'online') MultiplayerClient.send({ type: 'ttt:leave' });
    tttState.mode = 'solo';
    tttState.onlineRoom = null;
    startTttGame();
  });
  document.getElementById('tttAiBtn')?.addEventListener('click', () => {
    if (tttState.mode === 'online') MultiplayerClient.send({ type: 'ttt:leave' });
    tttState.mode = 'ai';
    tttState.onlineRoom = null;
    startTttGame();
  });
  document.getElementById('ttt2PBtn')?.addEventListener('click', () => {
    if (tttState.mode === 'online') MultiplayerClient.send({ type: 'ttt:leave' });
    tttState.mode = '2p';
    tttState.onlineRoom = null;
    startTttGame();
  });
  document.getElementById('tttOnlineBtn')?.addEventListener('click', () => {
    tttState.mode = 'online';
    startTttGame();
  });
  document.getElementById('tttQuickMatchBtn')?.addEventListener('click', () => {
    MultiplayerClient.send({ type: 'ttt:quick_match', name: hubState.username });
  });
  document.getElementById('tttCreateRoomBtn')?.addEventListener('click', () => {
    MultiplayerClient.send({ type: 'ttt:create', name: hubState.username });
  });
  document.getElementById('tttJoinRoomBtn')?.addEventListener('click', () => {
    const code = /** @type {HTMLInputElement | null} */ (document.getElementById('tttRoomCodeInput'))?.value.trim().toUpperCase();
    if (!code) {
      showToast('Enter a room code or click Quick Match.');
      return;
    }
    MultiplayerClient.send({ type: 'ttt:join', roomCode: code, name: hubState.username });
  });
  document.getElementById('tttLeaveRoomBtn')?.addEventListener('click', () => {
    MultiplayerClient.send({ type: 'ttt:leave' });
    tttState.onlineRoom = null;
    startTttGame();
  });
  document.getElementById('tttNewGameBtn')?.addEventListener('click', () => {
    if (tttState.mode === 'online' && tttState.onlineRoom) {
      MultiplayerClient.send({ type: 'ttt:rematch' });
    } else {
      startTttGame();
    }
  });
  document.getElementById('tttPlayAgainBtn')?.addEventListener('click', () => {
    if (tttState.mode === 'online' && tttState.onlineRoom) {
      MultiplayerClient.send({ type: 'ttt:rematch' });
    } else {
      startTttGame();
    }
  });
  document.getElementById('tttPickerInput')?.addEventListener('input', (e) => {
    renderTttPickerList(/** @type {HTMLInputElement} */ (e.target).value);
  });
  document.getElementById('tttPickerInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const firstAvail = document.querySelector('#tttPickerList [data-available-player]');
      const pName = firstAvail?.getAttribute('data-available-player');
      const p = pName ? getPlayerByName(pName) : null;
      if (p) submitTttChoice(p);
    }
  });

  // Guess from the Eyes Controls
  const eyesInput = /** @type {HTMLInputElement | null} */ (document.getElementById('eyesInput'));
  const eyesSugg = document.getElementById('eyesSuggestions');
  if (eyesInput && eyesSugg) {
    setupAutocomplete(eyesInput, eyesSugg, (player) => submitEyesGuess(player.name));
  }
  document.getElementById('eyesForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    submitEyesGuess(eyesInput?.value || '');
  });
  document.getElementById('eyesSkipBtn')?.addEventListener('click', () => {
    if (eyesState.resolved) return;
    const p = eyesState.pool[eyesState.round - 1];
    SoundEffects.wrong();
    resolveEyesRound(false, `Skipped! It was ${p.name}.`);
  });
  document.getElementById('eyesNextBtn')?.addEventListener('click', loadNextEyesRound);
  document.getElementById('eyesRestartBtn')?.addEventListener('click', startEyesGame);
  document.getElementById('eyesPlayAgainBtn')?.addEventListener('click', startEyesGame);

  // Guess the Player by Hair Controls
  const hairInput = /** @type {HTMLInputElement | null} */ (document.getElementById('hairInput'));
  const hairSugg = document.getElementById('hairSuggestions');
  if (hairInput && hairSugg) {
    setupAutocomplete(hairInput, hairSugg, (player) => submitHairGuess(player.name));
  }
  document.getElementById('hairForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    submitHairGuess(hairInput?.value || '');
  });
  document.getElementById('hairSkipBtn')?.addEventListener('click', () => {
    if (hairState.resolved) return;
    const p = hairState.pool[hairState.round - 1];
    SoundEffects.wrong();
    resolveHairRound(false, `Skipped! It was ${p.name}.`);
  });
  document.getElementById('hairNextBtn')?.addEventListener('click', loadNextHairRound);
  document.getElementById('hairRestartBtn')?.addEventListener('click', startHairGame);
  document.getElementById('hairPlayAgainBtn')?.addEventListener('click', startHairGame);

  // Who Is Better Controls
  document.getElementById('betterLeftBtn')?.addEventListener('click', () => pickBetterSide('left'));
  document.getElementById('betterRightBtn')?.addEventListener('click', () => pickBetterSide('right'));
  document.getElementById('betterNextBtn')?.addEventListener('click', loadNextBetterMatchup);
  document.getElementById('betterRestartBtn')?.addEventListener('click', startBetterGame);
  document.getElementById('betterPlayAgainBtn')?.addEventListener('click', startBetterGame);

  // Trivia Arena Controls
  document.getElementById('triviaDifficultySelect')?.addEventListener('change', () => startTriviaGame(triviaState.type));
  document.getElementById('triviaRestartBtn')?.addEventListener('click', () => startTriviaGame(triviaState.type));
  document.getElementById('triviaPlayAgainBtn')?.addEventListener('click', () => startTriviaGame(triviaState.type));
  document.getElementById('triviaNextBtn')?.addEventListener('click', () => {
    triviaState.index += 1;
    renderTriviaQuestion();
  });
  document.getElementById('triviaHardForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = /** @type {HTMLInputElement | null} */ (document.getElementById('triviaHardInput'))?.value || '';
    submitTriviaAnswer(val);
  });

  // Leaderboard Tabs
  document.querySelectorAll('#leaderboardTabs [data-lb]').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      activeLeaderboardTab = tabBtn.getAttribute('data-lb') || 'overall';
      document.querySelectorAll('#leaderboardTabs .nav-tab').forEach((b) => b.classList.remove('is-active'));
      tabBtn.classList.add('is-active');
      renderLeaderboardView();
    });
  });

  // Profile Form
  document.getElementById('profileForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = /** @type {HTMLInputElement | null} */ (document.getElementById('profileUsernameInput'));
    const nextName = input?.value.trim();
    if (!nextName) return;
    hubState.username = nextName.slice(0, 20);
    saveState();
    syncGlobalHeader();
    showToast(`Manager name updated to ${hubState.username}`);
  });

  // Account Login & Cloud Sync Controls
  document.getElementById('headerAuthBtn')?.addEventListener('click', () => {
    updateAuthUi();
    document.getElementById('authModal')?.classList.remove('hidden');
  });
  document.getElementById('closeAuthModalBtn')?.addEventListener('click', closeAllModals);
  document.getElementById('authGoogleLoginBtn')?.addEventListener('click', handleGoogleLogin);
  document.getElementById('profileLoginBtn')?.addEventListener('click', handleGoogleLogin);
  document.getElementById('authLogoutBtn')?.addEventListener('click', handleLogout);
  document.getElementById('profileLogoutBtn')?.addEventListener('click', handleLogout);

  // Reset Modal & Modals Backdrop Close
  document.getElementById('openResetModalBtn')?.addEventListener('click', () => {
    document.getElementById('resetConfirmModal')?.classList.remove('hidden');
  });
  document.getElementById('cancelResetBtn')?.addEventListener('click', closeAllModals);
  document.getElementById('confirmResetBtn')?.addEventListener('click', async () => {
    localStorage.removeItem(STORAGE_KEY);
    if (currentAuthUser) {
      await clearCloudSave(currentAuthUser.uid).catch(() => {});
    }
    hubState = createDefaultState();
    saveState();
    closeAllModals();
    navigateTo('home');
    showToast('All club progress has been reset.');
  });

  document.getElementById('closePackPreviewBtn')?.addEventListener('click', closeAllModals);
  document.getElementById('closeCardModalBtn')?.addEventListener('click', closeAllModals);
  document.getElementById('closeCompareModalBtn')?.addEventListener('click', closeAllModals);
  document.getElementById('closeTttPickerBtn')?.addEventListener('click', closeAllModals);

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
    if (
      (e.key === 'm' || e.key === 'M') &&
      activeGameId === 'guess-player' &&
      !document.getElementById('gtpPlayArea')?.classList.contains('hidden')
    ) {
      const tag = document.activeElement?.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        const input = /** @type {HTMLInputElement | null} */ (document.getElementById('gtpGuessInput'));
        if (input && !input.disabled) {
          input.focus();
          input.value = 'M';
          input.dispatchEvent(new Event('input'));
        }
      }
    }
  });
}

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  bindAllEvents();
  initFirebaseAuth();
  checkAndUnlockAchievements();
  navigateTo('home');
});
