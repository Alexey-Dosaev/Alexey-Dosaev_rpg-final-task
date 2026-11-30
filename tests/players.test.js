const {
  Player,
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge
} = require('../src/players');
const {
  Arm,
  Knife,
  Sword,
  Axe,
  LongBow,
  StormStaff
} = require('../src/weapons');

// Подменяем Math.random, чтобы удача была предсказуемой
function setRandom(value) {
  jest.spyOn(Math, 'random').mockReturnValue(value);
}

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Класс Player', () => {
  test('начальные значения', () => {
    let player = new Player(10, 'Бэтмен');
    expect(player.life).toBe(100);
    expect(player.magic).toBe(20);
    expect(player.speed).toBe(1);
    expect(player.attack).toBe(10);
    expect(player.agility).toBe(5);
    expect(player.luck).toBe(10);
    expect(player.description).toBe('Игрок');
    expect(player.weapon).toBeInstanceOf(Arm);
    expect(player.position).toBe(10);
    expect(player.name).toBe('Бэтмен');
  });

  test('getLuck считает (random + luck) / 100', () => {
    setRandom(0.5);
    let player = new Player(10, 'Бэтмен');
    expect(player.getLuck()).toBeCloseTo(0.6);
  });

  test('getDamage учитывает дальность оружия', () => {
    setRandom(0.5);
    let player = new Player(10, 'Человек паук');
    expect(player.getDamage(1)).toBeCloseTo(6.6);
    expect(player.getDamage(2)).toBe(0);
    expect(player.getDamage(4)).toBe(0);
  });

  test('takeDamage и isDead', () => {
    let player = new Player(10, 'Хоббит');
    player.takeDamage(10);
    expect(player.life).toBe(90);
    player.takeDamage(80);
    expect(player.life).toBe(10);
    expect(player.isDead()).toBe(false);
    player.takeDamage(90);
    expect(player.life).toBe(0);
    expect(player.isDead()).toBe(true);
  });

  test('движение ограничено скоростью', () => {
    let player = new Warrior(6, 'Алёша Попович');
    player.moveLeft(5);
    expect(player.position).toBe(4);
    player.moveRight(2);
    expect(player.position).toBe(6);
    player.moveRight(1);
    expect(player.position).toBe(7);
    player.move(-3);
    expect(player.position).toBe(5);
    player.move(3);
    expect(player.position).toBe(7);
  });

  test('isAttackBlocked и dodged', () => {
    let player = new Warrior(6, 'Алёша Попович');
    setRandom(0.95);
    expect(player.isAttackBlocked()).toBe(true);
    expect(player.dodged()).toBe(true);
    jest.restoreAllMocks();
    setRandom(0.1);
    expect(player.isAttackBlocked()).toBe(false);
    expect(player.dodged()).toBe(false);
  });

  test('takeAttack: блок, уклонение, урон', () => {
    let player = new Player(0, 'Тест');

    jest.spyOn(player, 'isAttackBlocked').mockReturnValue(true);
    player.takeAttack(10);
    expect(player.life).toBe(100);

    player.isAttackBlocked.mockReturnValue(false);
    jest.spyOn(player, 'dodged').mockReturnValue(true);
    player.takeAttack(10);
    expect(player.life).toBe(100);

    player.dodged.mockReturnValue(false);
    player.takeAttack(10);
    expect(player.life).toBe(90);
  });

  test('блок наносит урон оружию', () => {
    let warrior = new Warrior(0, 'Воин');
    jest.spyOn(warrior, 'isAttackBlocked').mockReturnValue(true);
    warrior.takeAttack(100);
    expect(warrior.weapon.durability).toBe(400);
  });

  test('checkWeapon меняет оружие по цепочке', () => {
    let warrior = new Warrior(0, 'Воин');
    warrior.checkWeapon();
    expect(warrior.weapon).toBeInstanceOf(Sword);
    warrior.weapon.takeDamage(1000);
    warrior.checkWeapon();
    expect(warrior.weapon).toBeInstanceOf(Knife);
    warrior.weapon.takeDamage(1000);
    warrior.checkWeapon();
    expect(warrior.weapon).toBeInstanceOf(Arm);
  });

  test('tryAttack: не достаёт, обычный и двойной удар', () => {
    let warrior = new Warrior(0, 'Алёша Попович');
    let archer = new Archer(2, 'Леголас');
    jest.spyOn(archer, 'takeAttack');
    setRandom(0.5);

    warrior.tryAttack(archer);
    expect(archer.takeAttack).not.toHaveBeenCalled();

    warrior.moveRight(1);
    warrior.tryAttack(archer);
    expect(archer.takeAttack).toHaveBeenCalledWith(warrior.getDamage(1));
    expect(warrior.weapon.durability).toBe(494);

    warrior.moveRight(1);
    warrior.tryAttack(archer);
    expect(archer.position).toBe(3);
    expect(archer.takeAttack).toHaveBeenLastCalledWith(warrior.getDamage(1) * 2);
  });

  test('chooseEnemy выбирает живого с минимальной жизнью', () => {
    let warrior = new Warrior(0, 'Воин');
    let archer = new Archer(5, 'Лучник');
    let mage = new Mage(8, 'Маг');
    let deadPlayer = new Player(3, 'Мёртвый');
    deadPlayer.life = 0;
    expect(warrior.chooseEnemy([warrior, archer, mage, deadPlayer])).toBe(mage);
    expect(warrior.chooseEnemy([warrior])).toBeNull();
  });

  test('moveToEnemy двигает в сторону врага', () => {
    let warrior = new Warrior(5, 'Воин');
    warrior.moveToEnemy(new Player(10, 'Справа'));
    expect(warrior.position).toBe(7);
    warrior.moveToEnemy(new Player(0, 'Слева'));
    expect(warrior.position).toBe(5);
  });

  test('turn: выбор врага, движение, атака', () => {
    let warrior = new Warrior(0, 'Воин');
    let mage = new Mage(2, 'Маг');
    jest.spyOn(warrior, 'tryAttack');
    warrior.turn([warrior, mage]);
    expect(warrior.position).toBe(2);
    expect(warrior.tryAttack).toHaveBeenCalledWith(mage);

    warrior.tryAttack.mockClear();
    warrior.turn([warrior]);
    expect(warrior.tryAttack).not.toHaveBeenCalled();
  });
});

describe('Классы бойцов', () => {
  test('Warrior, Archer, Mage', () => {
    let warrior = new Warrior(0, 'Воин');
    expect([warrior.life, warrior.speed, warrior.attack, warrior.description]).toEqual([120, 2, 10, 'Воин']);
    let archer = new Archer(0, 'Лучник');
    expect([archer.life, archer.magic, archer.attack, archer.agility]).toEqual([80, 35, 5, 10]);
    let mage = new Mage(0, 'Маг');
    expect([mage.life, mage.magic, mage.attack, mage.agility]).toEqual([70, 100, 5, 8]);
  });

  test('Dwarf, Crossbowman, Demiurge', () => {
    let dwarf = new Dwarf(0, 'Гном');
    expect(dwarf).toBeInstanceOf(Warrior);
    expect(dwarf.weapon).toBeInstanceOf(Axe);
    expect([dwarf.life, dwarf.attack, dwarf.luck, dwarf.speed]).toEqual([130, 15, 20, 2]);

    let crossbowman = new Crossbowman(0, 'Арбалетчик');
    expect(crossbowman).toBeInstanceOf(Archer);
    expect(crossbowman.weapon).toBeInstanceOf(LongBow);
    expect([crossbowman.life, crossbowman.attack, crossbowman.agility, crossbowman.luck]).toEqual([85, 8, 20, 15]);

    let demiurge = new Demiurge(0, 'Демиург');
    expect(demiurge).toBeInstanceOf(Mage);
    expect(demiurge.weapon).toBeInstanceOf(StormStaff);
    expect([demiurge.life, demiurge.magic, demiurge.attack, demiurge.luck]).toEqual([80, 120, 6, 12]);
  });

  test('Warrior.takeDamage переносит урон в ману', () => {
    let warrior = new Warrior(10, 'Алёша Попович');
    setRandom(0.9);
    warrior.takeDamage(50);
    warrior.takeDamage(20);
    expect([warrior.life, warrior.magic]).toEqual([50, 20]);
    warrior.takeDamage(5);
    expect([warrior.life, warrior.magic]).toEqual([50, 15]);
    warrior.takeDamage(20);
    expect([warrior.life, warrior.magic]).toEqual([45, 0]);
    warrior.takeDamage(10);
    expect([warrior.life, warrior.magic]).toEqual([35, 0]);
  });

  test('Warrior.takeDamage при плохой удаче бьёт по здоровью', () => {
    let warrior = new Warrior(10, 'Алёша Попович');
    setRandom(0.1);
    warrior.takeDamage(70);
    warrior.takeDamage(7);
    expect([warrior.life, warrior.magic]).toEqual([43, 20]);
  });

  test('Mage.takeDamage из примера', () => {
    let mage = new Mage(10, 'Гендальф');
    let steps = [
      [50, 45, 88],
      [20, 35, 76],
      [10, 30, 64],
      [20, 20, 52],
      [20, 10, 40],
      [10, 0, 40]
    ];
    steps.forEach((step) => {
      mage.takeDamage(step[0]);
      expect([mage.life, mage.magic]).toEqual([step[1], step[2]]);
    });
  });

  test('Archer.getDamage растёт с расстоянием', () => {
    setRandom(0.5);
    let archer = new Archer(0, 'Леголас');
    expect(archer.getDamage(3)).toBeCloseTo(9);
    expect(archer.getDamage(1)).toBeCloseTo(3);
    expect(archer.getDamage(4)).toBe(0);
  });

  test('Dwarf.takeDamage: каждый шестой удар вдвое слабее', () => {
    setRandom(0.5);
    let dwarf = new Dwarf(0, 'Гимли');
    for (let i = 0; i < 5; i++) {
      dwarf.takeDamage(10);
    }
    expect(dwarf.life).toBe(80);
    dwarf.takeDamage(10);
    expect(dwarf.life).toBe(75);
  });

  test('Demiurge.getDamage в 1.5 раза выше при мане и удаче', () => {
    setRandom(0.6);
    let demiurge = new Demiurge(0, 'Саруман');
    let mage = new Mage(0, 'Маг');
    mage.weapon = new StormStaff();
    mage.attack = 6;
    mage.luck = 12;
    expect(demiurge.getDamage(1)).toBeCloseTo(mage.getDamage(1) * 1.5);
    demiurge.magic = 0;
    expect(demiurge.getDamage(1)).toBeCloseTo(mage.getDamage(1));
  });
});
