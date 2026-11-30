const {
  Player,
  Warrior,
  Archer,
  Mage
} = require('../src/players');
const { play } = require('../src/game');

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Функция play', () => {
  test('в битве остаётся один победитель', () => {
    let players = [
      new Warrior(0, 'Алёша Попович'),
      new Archer(4, 'Леголас'),
      new Mage(8, 'Гендальф')
    ];
    let winner = play(players);
    let alivePlayers = players.filter((player) => !player.isDead());
    expect(alivePlayers.length).toBe(1);
    expect(winner).toBe(alivePlayers[0]);
  });

  test('если живых меньше двух, битвы нет', () => {
    let player = new Player(0, 'Одиночка');
    expect(play([player])).toBe(player);
    player.life = 0;
    expect(play([player])).toBeNull();
  });
});
