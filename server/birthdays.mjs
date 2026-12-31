// Índice editorial por mes y día. El nombre solo orienta la búsqueda.
// Antes de mostrar la efeméride se verifica la fecha completa en TMDB.
const months = [
  "Morris Chestnut|Cuba Gooding Jr.|Florence Pugh|Dafne Keen|Bradley Cooper|Eddie Redmayne|Nicolas Cage|Cynthia Erivo|J.K. Simmons|Hrithik Roshan|Amanda Peet|Issa Rae|Orlando Bloom|Jason Bateman|Regina King|Lin-Manuel Miranda|Jim Carrey|Kevin Costner|Logan Lerman|Evan Peters|Geena Davis|Diane Lane|Mariska Hargitay|Ed Helms|Ariana DeBose|David Strathairn|Rosamund Pike|Elijah Wood|Oprah Winfrey|Olivia Colman|Kerry Washington",
  "Michael C. Hall|Gemma Arterton|Isla Fisher|Hannibal Buress|Michael Sheen|Charlie Heaton|Chris Rock|Seth Green|Tom Hiddleston|Laura Dern|Jennifer Aniston|Christina Ricci|Stockard Channing|Freddie Highmore|Jane Seymour|Elizabeth Olsen|Joseph Gordon-Levitt|John Travolta|Benicio del Toro|Miles Teller|Elliot Page|Drew Barrymore|Emily Blunt|Daniel Kaluuya|Sean Astin|Teresa Palmer|Kate Mara|John Turturro|Antonio Sabàto Jr.",
  "Lupita Nyong'o|Daniel Craig|Jessica Biel|Catherine O'Hara|Eva Mendes|Connie Britton|Bryan Cranston|Freddie Prinze Jr.|Oscar Isaac|Jon Hamm|Jodie Comer|Aaron Eckhart|William H. Macy|Michael Caine|Eva Longoria|Alexandra Daddario|Kurt Russell|Lily Collins|Glenn Close|Holly Hunter|Gary Oldman|Reese Witherspoon|Michelle Monaghan|Jessica Chastain|Sarah Jessica Parker|Keira Knightley|Nathan Fillion|Vince Vaughn|Brendan Gleeson|Céline Dion|Ewan McGregor",
  "Asa Butterfield|Pedro Pascal|Eddie Murphy|Robert Downey Jr.|Hayley Atwell|Paul Rudd|Jackie Chan|Robin Wright|Kristen Stewart|Daisy Ridley|Jennifer Esposito|Saoirse Ronan|Ron Perlman|Adrien Brody|Emma Watson|Anya Taylor-Joy|Jennifer Garner|David Tennant|Kate Hudson|Jessica Lange|James McAvoy|Jack Nicholson|Dev Patel|Barbra Streisand|Al Pacino|Channing Tatum|Sally Hawkins|Penélope Cruz|Michelle Pfeiffer|Gal Gadot",
  "Jamie Dornan|Dwayne Johnson|Christina Hendricks|Will Arnett|Henry Cavill|George Clooney|Breckin Meyer|Stephen Amell|Rosario Dawson|Kenan Thompson|Lana Condor|Rami Malek|Robert Pattinson|Cate Blanchett|Chazz Palminteri|Megan Fox|Nikki Reed|Tina Fey|Rebecca Hall|Timothy Olyphant|Lisa Edelstein|Ginnifer Goodwin|Drew Carey|John C. Reilly|Cillian Murphy|Helena Bonham Carter|Paul Bettany|Carey Mulligan|Annette Bening|Idina Menzel|Clint Eastwood",
  "Tom Holland|Awkwafina|Imogen Poots|Angelina Jolie|Mark Wahlberg|Paul Giamatti|Liam Neeson|Julianna Margulies|Natalie Portman|Elizabeth Hurley|Peter Dinklage|Dave Franco|Chris Evans|Lucy Hale|Courteney Cox|John Cho|KJ Apa|Richard Madden|Zoe Saldaña|Nicole Kidman|Chris Pratt|Meryl Streep|Frances McDormand|Mindy Kaling|Linda Cardellini|Aubrey Plaza|Tobey Maguire|Kathy Bates|Camila Mendes|Vincent D'Onofrio",
  "Liv Tyler|Margot Robbie|Tom Cruise|Eva Marie Saint|Edie Falco|Sylvester Stallone|Ringo Starr|Kevin Bacon|Tom Hanks|Sofía Vergara|Sela Ward|Michelle Rodriguez|Harrison Ford|Jane Lynch|Forest Whitaker|Will Ferrell|Billie Lourd|Kristen Bell|Benedict Cumberbatch|Sandra Oh|Josh Hartnett|Willem Dafoe|Daniel Radcliffe|Jennifer Lopez|Matt LeBlanc|Sandra Bullock|Maya Rudolph|John David Washington|Stephen Dorff|Hilary Swank|Wesley Snipes",
  "Jason Momoa|Sam Worthington|Evangeline Lilly|Greta Gerwig|Mark Strong|Michelle Yeoh|Charlize Theron|Dustin Hoffman|Anna Kendrick|Antonio Banderas|Chris Hemsworth|Cara Delevingne|Sebastian Stan|Halle Berry|Jennifer Lawrence|Steve Carell|Robert De Niro|Edward Norton|John Stamos|Amy Adams|Carrie-Anne Moss|Kristen Wiig|Scott Caan|Rupert Grint|Blake Lively|Chris Pine|Aaron Paul|Jack Black|Lea Michele|Cameron Diaz|Richard Gere",
  "Zendaya|Salma Hayek|Charlie Sheen|Wes Bentley|Michael Keaton|Idris Elba|Evan Rachel Wood|Martin Freeman|Adam Sandler|Colin Firth|Taraji P. Henson|Sydney Sweeney|Ben Savage|Andrew Lincoln|Tom Hardy|Amy Poehler|Danielle Brooks|Jason Sudeikis|Jeremy Irons|Jon Bernthal|Bill Murray|Tom Felton|Anthony Mackie|Ben Platt|Will Smith|Linda Hamilton|Jenna Ortega|Naomi Watts|Zachary Levi|Marion Cotillard",
  "Brie Larson|Camilla Belle|Tessa Thompson|Alicia Silverstone|Kate Winslet|Elisabeth Shue|Holland Roden|Matt Damon|Tony Shalhoub|Mario Lopez|Emily Deschanel|Hugh Jackman|Sacha Baron Cohen|Ben Whishaw|Dominic West|Tim Robbins|Felicity Jones|Zac Efron|John Lithgow|Viggo Mortensen|Glen Powell|Jeff Goldblum|Ryan Reynolds|Kevin Kline|Mia Goth|Seth MacFarlane|John Cleese|Julia Roberts|Winona Ryder|Gael García Bernal|Letitia Wright",
  "Toni Collette|David Schwimmer|Dolph Lundgren|Matthew McConaughey|Tilda Swinton|Emma Stone|Adam DeVine|Alfre Woodard|Eric Dane|Ellen Pompeo|Leonardo DiCaprio|Anne Hathaway|Whoopi Goldberg|Josh Duhamel|Shailene Woodley|Maggie Gyllenhaal|Rachel McAdams|Owen Wilson|Jodie Foster|Joel McHale|Goldie Hawn|Scarlett Johansson|Miley Cyrus|Katherine Heigl|Christina Applegate|Rita Ora|Alison Pill|Karen Gillan|Anna Faris|Ben Stiller",
  "Zoë Kravitz|Lucy Liu|Julianne Moore|Marisa Tomei|Paula Patton|Judd Apatow|Nicholas Hoult|Kim Basinger|Judi Dench|Kenneth Branagh|Hailee Steinfeld|Jennifer Connelly|Jamie Foxx|Vanessa Hudgens|Adam Brody|Theo James|Milla Jovovich|Brad Pitt|Jake Gyllenhaal|Jonah Hill|Samuel L. Jackson|Ralph Fiennes|Finn Wolfhard|Ricky Martin|Sissy Spacek|Kit Harington|Timothée Chalamet|Denzel Washington|Diego Luna|Eliza Dushku|Anthony Hopkins",
];
export async function birthday(query, day) {
  const [, month, d] = day.split("-").map(Number);
  const name = months[month - 1].split("|")[d - 1];
  const found = await query("search/person", {
    query: name,
    include_adult: "false",
  });
  const match = found.results.find((v) => !v.adult && Number.isInteger(v.id));
  if (!match) return null;
  const actor = await query("person/" + match.id);
  if (!actor.birthday?.endsWith(day.slice(4)) || actor.deathday || actor.adult)
    return null;
  return {
    ...actor,
    job: "Cumpleaños · " + actor.birthday.slice(0, 4),
  };
}
