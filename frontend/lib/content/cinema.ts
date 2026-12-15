// DWASP ratings, from Aniruddha's notes (Dec 2026). Scores are out of 10.
// score null = watched but not rated yet: listed, never ranked.
// Titles he couldn't finish, and his to-watch lists, are deliberately left out.
// Posters, directors, creators and cast come from TMDB, looked up by title and year (scripts in the design scratchpad),
// and the poster files live in public/cinema/posters.

export type Medal = "gold" | "silver";

export type Title = {
  title: string;
  kind: "F" | "S";
  year: number;
  genre: string;
  score: number | null;
  medal: Medal | null;
  rewatchable: boolean;
  /** Short qualifier, such as "Season 1". */
  note: string | null;
  /** A line from the film, shown on its poster. */
  quote: string | null;
  /** Films. */
  director: string | null;
  /** Series. */
  creator: string | null;
  /** Up to two leads. Empty for anime. */
  cast: string[];
  /** Path under public/, or null when there is no poster yet. */
  poster: string | null;
};

export const TITLES: Title[] = [
  { title: "Fullmetal Alchemist", kind: "S", year: 2009, genre: "Anime", score: 6.9, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Hiromu Arakawa", cast: [], poster: "/cinema/posters/s-fullmetal-alchemist.jpg" },
  { title: "Attack on Titan", kind: "S", year: 2013, genre: "Anime", score: 9.1, medal: "gold", rewatchable: true, note: null, quote: null, director: null, creator: "Hajime Isayama", cast: [], poster: "/cinema/posters/s-attack-on-titan.jpg" },
  { title: "Death Note", kind: "S", year: 2006, genre: "Anime", score: 9.2, medal: "gold", rewatchable: true, note: null, quote: null, director: null, creator: "Tsugumi Ohba, Takeshi Obata", cast: [], poster: "/cinema/posters/s-death-note.jpg" },
  { title: "Chainsaw Man", kind: "S", year: 2022, genre: "Anime", score: 6.8, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Tatsuki Fujimoto", cast: [], poster: "/cinema/posters/s-chainsaw-man.jpg" },
  { title: "One-Punch Man", kind: "S", year: 2015, genre: "Anime", score: 8.5, medal: "silver", rewatchable: false, note: null, quote: null, director: null, creator: "ONE", cast: [], poster: "/cinema/posters/s-one-punch-man.jpg" },
  { title: "Vinland Saga", kind: "S", year: 2019, genre: "Anime", score: null, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Makoto Yukimura", cast: [], poster: "/cinema/posters/s-vinland-saga.jpg" },
  { title: "Farzi", kind: "S", year: 2023, genre: "Hindi", score: 7.4, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Raj Nidimoru, Krishna D.K.", cast: ["Shahid Kapoor", "Vijay Sethupathi"], poster: "/cinema/posters/s-farzi.jpg" },
  { title: "The Ba***ds of Bollywood", kind: "S", year: 2025, genre: "Hindi", score: 6.9, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Aryan Khan, Bilal Siddiqi", cast: ["Lakshya", "Bobby Deol"], poster: "/cinema/posters/s-the-ba-ds-of-bollywood.jpg" },
  { title: "Mirzapur", kind: "S", year: 2018, genre: "Hindi", score: 8.8, medal: "gold", rewatchable: true, note: null, quote: null, director: null, creator: "Karan Anshuman, Puneet Krishna", cast: ["Pankaj Tripathi", "Ali Fazal"], poster: "/cinema/posters/s-mirzapur.jpg" },
  { title: "Paatal Lok", kind: "S", year: 2020, genre: "Hindi", score: 8.5, medal: "silver", rewatchable: true, note: null, quote: null, director: null, creator: "Sudip Sharma", cast: ["Jaideep Ahlawat", "Ishwak Singh"], poster: "/cinema/posters/s-paatal-lok.jpg" },
  { title: "Sacred Games", kind: "S", year: 2018, genre: "Hindi", score: 9.18, medal: "gold", rewatchable: true, note: null, quote: null, director: null, creator: "Vikramaditya Motwane", cast: ["Saif Ali Khan", "Nawazuddin Siddiqui"], poster: "/cinema/posters/s-sacred-games.jpg" },
  { title: "Arcane", kind: "S", year: 2021, genre: "Animated", score: 7.6, medal: null, rewatchable: false, note: "Season 1: 8.8 · Season 2: 6.4", quote: null, director: null, creator: "Christian Linke, Alex Yee", cast: ["Hailee Steinfeld", "Ella Purnell"], poster: "/cinema/posters/s-arcane.jpg" },
  { title: "Rick and Morty", kind: "S", year: 2013, genre: "Animated", score: 8.65, medal: "gold", rewatchable: false, note: null, quote: null, director: null, creator: "Dan Harmon, Justin Roiland", cast: ["Justin Roiland", "Chris Parnell"], poster: "/cinema/posters/s-rick-and-morty.jpg" },
  { title: "Beef", kind: "S", year: 2023, genre: "Drama", score: 8.6, medal: "gold", rewatchable: true, note: null, quote: null, director: null, creator: "Lee Sung Jin", cast: ["Steven Yeun", "Oscar Isaac"], poster: "/cinema/posters/s-beef.jpg" },
  { title: "Succession", kind: "S", year: 2018, genre: "Drama", score: 9.3, medal: "gold", rewatchable: true, note: null, quote: null, director: null, creator: "Jesse Armstrong", cast: ["Brian Cox", "Jeremy Strong"], poster: "/cinema/posters/s-succession.jpg" },
  { title: "Sex Education", kind: "S", year: 2019, genre: "Comedy drama", score: 8.3, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Laurie Nunn", cast: ["Asa Butterfield", "Gillian Anderson"], poster: "/cinema/posters/s-sex-education.jpg" },
  { title: "Brooklyn Nine-Nine", kind: "S", year: 2013, genre: "Comedy", score: 7.7, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Daniel J. Goor, Michael Schur", cast: ["Andy Samberg", "Andre Braugher"], poster: "/cinema/posters/s-brooklyn-nine-nine.jpg" },
  { title: "The Big Bang Theory", kind: "S", year: 2007, genre: "Comedy", score: 6.7, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Chuck Lorre, Bill Prady", cast: ["Johnny Galecki", "Jim Parsons"], poster: "/cinema/posters/s-the-big-bang-theory.jpg" },
  { title: "Young Sheldon", kind: "S", year: 2017, genre: "Comedy", score: 6.72, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Steven Molaro, Chuck Lorre", cast: ["Iain Armitage", "Zoe Perry"], poster: "/cinema/posters/s-young-sheldon.jpg" },
  { title: "Peacemaker", kind: "S", year: 2022, genre: "Action comedy", score: 6.5, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "James Gunn", cast: ["John Cena", "Danielle Brooks"], poster: "/cinema/posters/s-peacemaker.jpg" },
  { title: "Loki", kind: "S", year: 2021, genre: "Sci-fi", score: 7.7, medal: null, rewatchable: true, note: null, quote: null, director: null, creator: "Michael Waldron", cast: ["Tom Hiddleston", "Owen Wilson"], poster: "/cinema/posters/s-loki.jpg" },
  { title: "Barry", kind: "S", year: 2018, genre: "Dark comedy", score: 7.0, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Alec Berg, Bill Hader", cast: ["Bill Hader", "Sarah Goldberg"], poster: "/cinema/posters/s-barry.jpg" },
  { title: "Ted Lasso", kind: "S", year: 2020, genre: "Comedy", score: 6.36, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Jason Sudeikis, Bill Lawrence", cast: ["Jason Sudeikis", "Hannah Waddingham"], poster: "/cinema/posters/s-ted-lasso.jpg" },
  { title: "The Leftovers", kind: "S", year: 2014, genre: "Drama", score: 7.32, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Damon Lindelof, Tom Perrotta", cast: ["Justin Theroux", "Carrie Coon"], poster: "/cinema/posters/s-the-leftovers.jpg" },
  { title: "The Rehearsal", kind: "S", year: 2022, genre: "Comedy", score: 7.0, medal: null, rewatchable: false, note: "Season 1", quote: null, director: null, creator: "Nathan Fielder", cast: [], poster: "/cinema/posters/s-the-rehearsal.jpg" },
  { title: "The Pitt", kind: "S", year: 2025, genre: "Drama", score: 7.4, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "R. Scott Gemmill", cast: ["Noah Wyle", "Tracy Ifeachor"], poster: "/cinema/posters/s-the-pitt.jpg" },
  { title: "Black Mirror", kind: "S", year: 2011, genre: "Sci-fi", score: null, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Charlie Brooker", cast: [], poster: "/cinema/posters/s-black-mirror.jpg" },
  { title: "Better Call Saul", kind: "S", year: 2015, genre: "Crime", score: null, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Vince Gilligan, Peter Gould", cast: ["Bob Odenkirk", "Jonathan Banks"], poster: "/cinema/posters/s-better-call-saul.jpg" },
  { title: "The Boys", kind: "S", year: 2019, genre: "Action", score: 8.6, medal: "silver", rewatchable: true, note: null, quote: null, director: null, creator: "Eric Kripke", cast: ["Karl Urban", "Jack Quaid"], poster: "/cinema/posters/s-the-boys.jpg" },
  { title: "Breaking Bad", kind: "S", year: 2008, genre: "Crime", score: 9.7, medal: "gold", rewatchable: false, note: null, quote: null, director: null, creator: "Vince Gilligan", cast: ["Bryan Cranston", "Aaron Paul"], poster: "/cinema/posters/s-breaking-bad.jpg" },
  { title: "Sherlock", kind: "S", year: 2010, genre: "Crime", score: 9.0, medal: "gold", rewatchable: true, note: null, quote: null, director: null, creator: "Mark Gatiss, Steven Moffat", cast: ["Benedict Cumberbatch", "Martin Freeman"], poster: "/cinema/posters/s-sherlock.jpg" },
  { title: "Dexter", kind: "S", year: 2006, genre: "Crime", score: 8.7, medal: "gold", rewatchable: false, note: null, quote: null, director: null, creator: "James Manos Jr.", cast: ["Michael C. Hall", "Julia Stiles"], poster: "/cinema/posters/s-dexter.jpg" },
  { title: "Dexter: New Blood", kind: "S", year: 2021, genre: "Crime", score: 7.07, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Clyde Phillips", cast: ["Michael C. Hall", "Jack Alcott"], poster: "/cinema/posters/s-dexter-new-blood.jpg" },
  { title: "Dexter: Original Sin", kind: "S", year: 2024, genre: "Crime", score: 6.15, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Clyde Phillips", cast: ["Patrick Gibson", "Christian Slater"], poster: "/cinema/posters/s-dexter-original-sin.jpg" },
  { title: "Dexter: Resurrection", kind: "S", year: 2025, genre: "Crime", score: 6.6, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Clyde Phillips", cast: ["Michael C. Hall", "Uma Thurman"], poster: "/cinema/posters/s-dexter-resurrection.jpg" },
  { title: "True Detective", kind: "S", year: 2014, genre: "Crime", score: 8.7, medal: "silver", rewatchable: true, note: null, quote: null, director: null, creator: "Nic Pizzolatto", cast: [], poster: "/cinema/posters/s-true-detective.jpg" },
  { title: "Fargo", kind: "S", year: 2014, genre: "Crime", score: 8.5, medal: "silver", rewatchable: true, note: null, quote: null, director: null, creator: "Noah Hawley", cast: [], poster: "/cinema/posters/s-fargo.jpg" },
  { title: "Mindhunter", kind: "S", year: 2017, genre: "Crime", score: 7.9, medal: null, rewatchable: true, note: null, quote: null, director: null, creator: "Joe Penhall", cast: ["Jonathan Groff", "Holt McCallany"], poster: "/cinema/posters/s-mindhunter.jpg" },
  { title: "Money Heist", kind: "S", year: 2017, genre: "Heist", score: 8.0, medal: null, rewatchable: false, note: "Season 1", quote: null, director: null, creator: "Álex Pina", cast: ["Úrsula Corberó", "Itziar Ituño"], poster: "/cinema/posters/s-money-heist.jpg" },
  { title: "Severance", kind: "S", year: 2022, genre: "Thriller", score: null, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Dan Erickson", cast: ["Adam Scott", "Britt Lower"], poster: "/cinema/posters/s-severance.jpg" },
  { title: "Utopia", kind: "S", year: 2013, genre: "Thriller", score: 8.8, medal: "gold", rewatchable: true, note: null, quote: null, director: null, creator: "Dennis Kelly", cast: ["Adeel Akhtar", "Paul Higgins"], poster: "/cinema/posters/s-utopia.jpg" },
  { title: "Mr Inbetween", kind: "S", year: 2018, genre: "Crime", score: 8.1, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Scott Ryan", cast: ["Scott Ryan", "Chika Yasumura"], poster: "/cinema/posters/s-mr-inbetween.jpg" },
  { title: "Daredevil", kind: "S", year: 2015, genre: "Action", score: 8.3, medal: null, rewatchable: true, note: null, quote: null, director: null, creator: "Drew Goddard", cast: ["Charlie Cox", "Deborah Ann Woll"], poster: "/cinema/posters/s-daredevil.jpg" },
  { title: "Squid Game", kind: "S", year: 2021, genre: "Thriller", score: 7.8, medal: null, rewatchable: false, note: null, quote: null, director: null, creator: "Hwang Dong-hyuk", cast: ["Lee Jung-jae", "Park Hae-soo"], poster: "/cinema/posters/s-squid-game.jpg" },
  { title: "Prison Break", kind: "S", year: 2005, genre: "Thriller", score: 8.43, medal: "silver", rewatchable: false, note: null, quote: null, director: null, creator: "Paul T. Scheuring", cast: ["Wentworth Miller", "Marshall Allman"], poster: "/cinema/posters/s-prison-break.jpg" },
  { title: "Hannibal", kind: "S", year: 2013, genre: "Crime", score: 8.9, medal: "gold", rewatchable: false, note: null, quote: null, director: null, creator: "Bryan Fuller", cast: ["Mads Mikkelsen", "Hugh Dancy"], poster: "/cinema/posters/s-hannibal.jpg" },
  { title: "Mr. Robot", kind: "S", year: 2015, genre: "Thriller", score: 6.8, medal: null, rewatchable: false, note: "Season 1", quote: null, director: null, creator: "Sam Esmail", cast: ["Rami Malek", "Christian Slater"], poster: "/cinema/posters/s-mr-robot.jpg" },
  { title: "Shutter Island", kind: "F", year: 2010, genre: "Thriller", score: 7.45, medal: null, rewatchable: false, note: null, quote: null, director: "Martin Scorsese", creator: null, cast: ["Leonardo DiCaprio", "Mark Ruffalo"], poster: "/cinema/posters/f-shutter-island.jpg" },
  { title: "The Departed", kind: "F", year: 2006, genre: "Crime", score: 8.6, medal: "gold", rewatchable: false, note: null, quote: null, director: "Martin Scorsese", creator: null, cast: ["Leonardo DiCaprio", "Matt Damon"], poster: "/cinema/posters/f-the-departed.jpg" },
  { title: "(500) Days of Summer", kind: "F", year: 2009, genre: "Romance", score: 8.0, medal: null, rewatchable: false, note: null, quote: null, director: "Marc Webb", creator: null, cast: ["Joseph Gordon-Levitt", "Zooey Deschanel"], poster: "/cinema/posters/f-500-days-of-summer.jpg" },
  { title: "Top Gun: Maverick", kind: "F", year: 2022, genre: "Action", score: 8.11, medal: null, rewatchable: false, note: null, quote: null, director: "Joseph Kosinski", creator: null, cast: ["Tom Cruise", "Miles Teller"], poster: "/cinema/posters/f-top-gun-maverick.jpg" },
  { title: "Ready Player One", kind: "F", year: 2018, genre: "Sci-fi", score: 8.37, medal: "silver", rewatchable: false, note: null, quote: null, director: "Steven Spielberg", creator: null, cast: ["Tye Sheridan", "Olivia Cooke"], poster: "/cinema/posters/f-ready-player-one.jpg" },
  { title: "Catch Me If You Can", kind: "F", year: 2002, genre: "Crime", score: 9.0, medal: "gold", rewatchable: false, note: null, quote: null, director: "Steven Spielberg", creator: null, cast: ["Leonardo DiCaprio", "Tom Hanks"], poster: "/cinema/posters/f-catch-me-if-you-can.jpg" },
  { title: "The Grand Budapest Hotel", kind: "F", year: 2014, genre: "Comedy", score: 8.2, medal: null, rewatchable: false, note: null, quote: null, director: "Wes Anderson", creator: null, cast: ["Ralph Fiennes", "F. Murray Abraham"], poster: "/cinema/posters/f-the-grand-budapest-hotel.jpg" },
  { title: "Parasite", kind: "F", year: 2019, genre: "Thriller", score: 7.9, medal: null, rewatchable: false, note: null, quote: null, director: "Bong Joon Ho", creator: null, cast: ["Song Kang-ho", "Lee Sun-kyun"], poster: "/cinema/posters/f-parasite.jpg" },
  { title: "One Battle After Another", kind: "F", year: 2025, genre: "Action", score: 9.4, medal: "gold", rewatchable: false, note: null, quote: null, director: "Paul Thomas Anderson", creator: null, cast: ["Leonardo DiCaprio", "Sean Penn"], poster: "/cinema/posters/f-one-battle-after-another.jpg" },
  { title: "Oppenheimer", kind: "F", year: 2023, genre: "Drama", score: 8.4, medal: "silver", rewatchable: false, note: null, quote: null, director: "Christopher Nolan", creator: null, cast: ["Cillian Murphy", "Emily Blunt"], poster: "/cinema/posters/f-oppenheimer.jpg" },
  { title: "Prisoners", kind: "F", year: 2013, genre: "Thriller", score: 8.0, medal: null, rewatchable: false, note: null, quote: null, director: "Denis Villeneuve", creator: null, cast: ["Hugh Jackman", "Jake Gyllenhaal"], poster: "/cinema/posters/f-prisoners.jpg" },
  { title: "Interstellar", kind: "F", year: 2014, genre: "Sci-fi", score: 9.6, medal: "gold", rewatchable: false, note: null, quote: "Do not go gentle into that good night. Rage, rage against the dying of the light.", director: "Christopher Nolan", creator: null, cast: ["Matthew McConaughey", "Anne Hathaway"], poster: "/cinema/posters/f-interstellar.jpg" },
  { title: "About Time", kind: "F", year: 2013, genre: "Romance", score: 8.7, medal: "gold", rewatchable: false, note: null, quote: null, director: "Richard Curtis", creator: null, cast: ["Domhnall Gleeson", "Rachel McAdams"], poster: "/cinema/posters/f-about-time.jpg" },
  { title: "10 Things I Hate About You", kind: "F", year: 1999, genre: "Romance", score: 6.3, medal: null, rewatchable: false, note: null, quote: null, director: "Gil Junger", creator: null, cast: ["Heath Ledger", "Julia Stiles"], poster: "/cinema/posters/f-10-things-i-hate-about-you.jpg" },
  { title: "Whiplash", kind: "F", year: 2014, genre: "Music drama", score: 8.8, medal: "gold", rewatchable: false, note: null, quote: null, director: "Damien Chazelle", creator: null, cast: ["Miles Teller", "J.K. Simmons"], poster: "/cinema/posters/f-whiplash.jpg" },
  { title: "No Country for Old Men", kind: "F", year: 2007, genre: "Crime", score: 5.9, medal: null, rewatchable: false, note: null, quote: null, director: "Joel Coen, Ethan Coen", creator: null, cast: ["Javier Bardem", "Tommy Lee Jones"], poster: "/cinema/posters/f-no-country-for-old-men.jpg" },
  { title: "The Matrix", kind: "F", year: 1999, genre: "Sci-fi", score: 8.08, medal: null, rewatchable: false, note: null, quote: null, director: "Lana Wachowski, Lilly Wachowski", creator: null, cast: ["Keanu Reeves", "Laurence Fishburne"], poster: "/cinema/posters/f-the-matrix.jpg" },
  { title: "Die Hard", kind: "F", year: 1988, genre: "Action", score: 8.45, medal: "silver", rewatchable: false, note: null, quote: null, director: "John McTiernan", creator: null, cast: ["Bruce Willis", "Alan Rickman"], poster: "/cinema/posters/f-die-hard.jpg" },
  { title: "The Shawshank Redemption", kind: "F", year: 1994, genre: "Drama", score: 8.8, medal: "gold", rewatchable: false, note: null, quote: null, director: "Frank Darabont", creator: null, cast: ["Tim Robbins", "Morgan Freeman"], poster: "/cinema/posters/f-the-shawshank-redemption.jpg" },
  { title: "Good Will Hunting", kind: "F", year: 1997, genre: "Drama", score: 8.4, medal: "silver", rewatchable: false, note: null, quote: null, director: "Gus Van Sant", creator: null, cast: ["Matt Damon", "Robin Williams"], poster: "/cinema/posters/f-good-will-hunting.jpg" },
  { title: "Ocean's Eleven", kind: "F", year: 2001, genre: "Heist", score: 8.2, medal: "silver", rewatchable: false, note: null, quote: null, director: "Steven Soderbergh", creator: null, cast: ["George Clooney", "Brad Pitt"], poster: "/cinema/posters/f-ocean-s-eleven.jpg" },
  { title: "Kill Bill: Vol. 1", kind: "F", year: 2003, genre: "Action", score: 6.72, medal: null, rewatchable: false, note: null, quote: null, director: "Quentin Tarantino", creator: null, cast: ["Uma Thurman", "Lucy Liu"], poster: "/cinema/posters/f-kill-bill-vol-1.jpg" },
  { title: "Mad Max: Fury Road", kind: "F", year: 2015, genre: "Action", score: 8.6, medal: "gold", rewatchable: false, note: null, quote: "Witness me.", director: "George Miller", creator: null, cast: ["Tom Hardy", "Charlize Theron"], poster: "/cinema/posters/f-mad-max-fury-road.jpg" },
  { title: "The Batman", kind: "F", year: 2022, genre: "Crime", score: 7.34, medal: null, rewatchable: false, note: null, quote: null, director: "Matt Reeves", creator: null, cast: ["Robert Pattinson", "Zoë Kravitz"], poster: "/cinema/posters/f-the-batman.jpg" },
  { title: "Ludo", kind: "F", year: 2020, genre: "Dark comedy", score: 8.42, medal: "gold", rewatchable: false, note: null, quote: null, director: "Anurag Basu", creator: null, cast: ["Pankaj Tripathi", "Abhishek Bachchan"], poster: "/cinema/posters/f-ludo.jpg" },
  { title: "Scarface", kind: "F", year: 1983, genre: "Crime", score: 7.22, medal: null, rewatchable: false, note: null, quote: null, director: "Brian De Palma", creator: null, cast: ["Al Pacino", "Steven Bauer"], poster: "/cinema/posters/f-scarface.jpg" },
  { title: "Fight Club", kind: "F", year: 1999, genre: "Drama", score: 6.87, medal: null, rewatchable: false, note: null, quote: null, director: "David Fincher", creator: null, cast: ["Edward Norton", "Brad Pitt"], poster: "/cinema/posters/f-fight-club.jpg" },
  { title: "Bullet Train", kind: "F", year: 2022, genre: "Action", score: 8.14, medal: "silver", rewatchable: false, note: null, quote: null, director: "David Leitch", creator: null, cast: ["Brad Pitt", "Joey King"], poster: "/cinema/posters/f-bullet-train.jpg" },
  { title: "Zodiac", kind: "F", year: 2007, genre: "Thriller", score: 7.07, medal: null, rewatchable: false, note: null, quote: null, director: "David Fincher", creator: null, cast: ["Jake Gyllenhaal", "Mark Ruffalo"], poster: "/cinema/posters/f-zodiac.jpg" },
  { title: "War Dogs", kind: "F", year: 2016, genre: "Comedy", score: 5.9, medal: null, rewatchable: false, note: null, quote: null, director: "Todd Phillips", creator: null, cast: ["Miles Teller", "Jonah Hill"], poster: "/cinema/posters/f-war-dogs.jpg" },
  { title: "Django Unchained", kind: "F", year: 2012, genre: "Western", score: 8.8, medal: "gold", rewatchable: false, note: null, quote: null, director: "Quentin Tarantino", creator: null, cast: ["Jamie Foxx", "Christoph Waltz"], poster: "/cinema/posters/f-django-unchained.jpg" },
  { title: "The Truman Show", kind: "F", year: 1998, genre: "Drama", score: 8.2, medal: "silver", rewatchable: false, note: null, quote: null, director: "Peter Weir", creator: null, cast: ["Jim Carrey", "Ed Harris"], poster: "/cinema/posters/f-the-truman-show.jpg" },
  { title: "Inside Man", kind: "F", year: 2006, genre: "Heist", score: 7.21, medal: null, rewatchable: false, note: null, quote: null, director: "Spike Lee", creator: null, cast: ["Denzel Washington", "Clive Owen"], poster: "/cinema/posters/f-inside-man.jpg" },
  { title: "The Prestige", kind: "F", year: 2006, genre: "Thriller", score: 7.55, medal: null, rewatchable: false, note: null, quote: null, director: "Christopher Nolan", creator: null, cast: ["Hugh Jackman", "Christian Bale"], poster: "/cinema/posters/f-the-prestige.jpg" },
  { title: "Pulp Fiction", kind: "F", year: 1994, genre: "Crime", score: 8.26, medal: "silver", rewatchable: false, note: null, quote: null, director: "Quentin Tarantino", creator: null, cast: ["John Travolta", "Samuel L. Jackson"], poster: "/cinema/posters/f-pulp-fiction.jpg" },
  { title: "Inglourious Basterds", kind: "F", year: 2009, genre: "War", score: 8.34, medal: "silver", rewatchable: false, note: null, quote: null, director: "Quentin Tarantino", creator: null, cast: ["Brad Pitt", "Mélanie Laurent"], poster: "/cinema/posters/f-inglourious-basterds.jpg" },
  { title: "The Big Lebowski", kind: "F", year: 1998, genre: "Comedy", score: 6.27, medal: null, rewatchable: false, note: null, quote: null, director: "Joel Coen, Ethan Coen", creator: null, cast: ["Jeff Bridges", "John Goodman"], poster: "/cinema/posters/f-the-big-lebowski.jpg" },
  { title: "Kiss Kiss Bang Bang", kind: "F", year: 2005, genre: "Action comedy", score: 5.2, medal: null, rewatchable: false, note: null, quote: null, director: "Shane Black", creator: null, cast: ["Robert Downey Jr.", "Val Kilmer"], poster: "/cinema/posters/f-kiss-kiss-bang-bang.jpg" },
  { title: "Reservoir Dogs", kind: "F", year: 1992, genre: "Crime", score: null, medal: null, rewatchable: false, note: null, quote: null, director: "Quentin Tarantino", creator: null, cast: ["Harvey Keitel", "Tim Roth"], poster: "/cinema/posters/f-reservoir-dogs.jpg" },
  { title: "The Godfather", kind: "F", year: 1972, genre: "Crime", score: 6.6, medal: null, rewatchable: false, note: null, quote: null, director: "Francis Ford Coppola", creator: null, cast: ["Marlon Brando", "Al Pacino"], poster: "/cinema/posters/f-the-godfather.jpg" },
  { title: "Dead Poets Society", kind: "F", year: 1989, genre: "Drama", score: 8.85, medal: "gold", rewatchable: false, note: null, quote: "Carpe diem. Seize the day.", director: "Peter Weir", creator: null, cast: ["Robin Williams", "Robert Sean Leonard"], poster: "/cinema/posters/f-dead-poets-society.jpg" },
  { title: "The Revenant", kind: "F", year: 2015, genre: "Drama", score: 8.36, medal: "silver", rewatchable: false, note: null, quote: null, director: "Alejandro G. Iñárritu", creator: null, cast: ["Leonardo DiCaprio", "Tom Hardy"], poster: "/cinema/posters/f-the-revenant.jpg" },
  { title: "Inception", kind: "F", year: 2010, genre: "Sci-fi", score: 7.27, medal: null, rewatchable: false, note: null, quote: null, director: "Christopher Nolan", creator: null, cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt"], poster: "/cinema/posters/f-inception.jpg" },
  { title: "Nightcrawler", kind: "F", year: 2014, genre: "Thriller", score: 8.16, medal: "silver", rewatchable: false, note: null, quote: null, director: "Dan Gilroy", creator: null, cast: ["Jake Gyllenhaal", "Rene Russo"], poster: "/cinema/posters/f-nightcrawler.jpg" },
];

/** Hand-picked awards. A category can have joint winners. */
export const AWARDS: { films: { award: string; winners: string[] }[]; series: { award: string; winners: string[] }[] } = {
  films: [
    { award: "Best direction", winners: ["One Battle After Another", "The Revenant"] },
    { award: "The deepest watch", winners: ["Interstellar"] },
    { award: "Best visual effects", winners: ["Interstellar"] },
    { award: "Best crime thriller", winners: ["The Departed"] },
    { award: "Best romance", winners: ["About Time"] },
    { award: "Best introspective drama", winners: ["Dead Poets Society"] },
    { award: "Best music film", winners: ["Whiplash"] },
    { award: "Best heist", winners: ["Ocean's Eleven"] },
    { award: "Best action", winners: ["Die Hard", "Mad Max: Fury Road"] },
    { award: "Best sci-fi", winners: ["Interstellar", "Ready Player One"] },
    { award: "Best war film", winners: ["Inglourious Basterds"] },
    { award: "Best feel-good", winners: ["The Shawshank Redemption"] },
    { award: "Best easy watch", winners: ["Catch Me If You Can", "Bullet Train"] },
    { award: "Best western", winners: ["Django Unchained"] },
  ],
  series: [
    { award: "Best direction", winners: ["Hannibal", "Breaking Bad"] },
    { award: "Best anime", winners: ["Attack on Titan", "Death Note"] },
    { award: "Best crime", winners: ["Hannibal", "Dexter (season 4)", "Fargo"] },
    { award: "Best drama", winners: ["Succession"] },
    { award: "Best thriller", winners: ["Breaking Bad"] },
    { award: "Best production", winners: ["Succession"] },
    { award: "Best animated", winners: ["Rick and Morty"] },
  ],
};

/** Shown as "Watching now". */
export const WATCHING: string[] = ["Game of Thrones"];

/** Score as he wrote it: 7 → "7.0", 9.18 → "9.18". */
export const formatScore = (s: number) => (Number.isInteger(s) ? s.toFixed(1) : String(s));

/** Rated titles of one kind, best first. Ties keep the order of his notes. */
export const ranked = (kind: "F" | "S") =>
  TITLES.filter((t) => t.kind === kind && t.score !== null).sort((a, b) => b.score! - a.score!);
