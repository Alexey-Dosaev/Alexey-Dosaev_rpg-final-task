// Королевская битва: игроки ходят по очереди, пока не останется один живой
function play(players) {
  let maxRounds = 1000;
  let round = 1;
  let alivePlayers = players.filter((player) => !player.isDead());

  while (alivePlayers.length > 1 && round <= maxRounds) {
    console.log(`--- Раунд ${round} ---`);
    for (let i = 0; i < alivePlayers.length; i++) {
      let player = alivePlayers[i];
      if (!player.isDead()) {
        player.turn(alivePlayers);
      }
    }

    alivePlayers = alivePlayers.filter((player) => !player.isDead());
    round++;
  }

  if (alivePlayers.length === 1) {
    let winner = alivePlayers[0];
    console.log(`Победитель: ${winner.name} (${winner.description}), жизнь: ${winner.life.toFixed(2)}`);
    return winner;
  }

  console.log('Победителя нет');
  return null;
}

module.exports = { play };
