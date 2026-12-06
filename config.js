// Public Supabase settings. The publishable key is safe to ship in the browser:
// the tables are locked down and players can only call the three game functions.
window.SKY_CONFIG = {
  supabaseUrl: "https://sxoxfhneolkoshsaldyi.supabase.co",
  supabaseKey: "sb_publishable_F6ncMjz2eS2OFi2FchHteA_PEDvufSz",
  secondsPerPrompt: 25,
  dailyLength: 7,
  endlessLives: 1,
  // How many real answers it takes before player data outweighs the built-in estimate.
  priorWeight: 100,
};
