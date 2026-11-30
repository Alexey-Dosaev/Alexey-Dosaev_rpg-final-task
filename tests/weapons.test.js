const {
  Weapon,
  Arm,
  Bow,
  Sword,
  Knife,
  Staff,
  LongBow,
  Axe,
  StormStaff
} = require('../src/weapons');

describe('Класс Weapon', () => {
  test('конструктор задаёт свойства и initDurability', () => {
    let weapon = new Weapon('Старый меч', 20, 10, 1);
    expect(weapon).toEqual({
      name: 'Старый меч',
      attack: 20,
      durability: 10,
      initDurability: 10,
      range: 1
    });
  });

  test('takeDamage уменьшает прочность, но не ниже 0', () => {
    let weapon = new Weapon('Старый меч', 20, 10, 1);
    weapon.takeDamage(5);
    expect(weapon.durability).toBe(5);
    weapon.takeDamage(50);
    expect(weapon.durability).toBe(0);
  });

  test('getDamage зависит от износа', () => {
    let bow = new Bow();
    expect(bow.getDamage()).toBe(10);
    bow.takeDamage(100);
    expect(bow.getDamage()).toBe(10);
    bow.takeDamage(50);
    expect(bow.getDamage()).toBe(5);
    bow.takeDamage(150);
    expect(bow.getDamage()).toBe(0);
    expect(bow.durability).toBe(0);
  });

  test('isBroken показывает сломанное оружие', () => {
    let knife = new Knife();
    expect(knife.isBroken()).toBe(false);
    knife.takeDamage(300);
    expect(knife.isBroken()).toBe(true);
  });
});

describe('Классы оружия', () => {
  test('рука не изнашивается', () => {
    let arm = new Arm();
    expect(arm).toEqual({
      name: 'Рука',
      attack: 1,
      durability: Infinity,
      initDurability: Infinity,
      range: 1
    });
    arm.takeDamage(20);
    expect(arm.durability).toBe(Infinity);
    expect(arm.isBroken()).toBe(false);
  });

  test('меч и лук из примера', () => {
    let sword = new Sword();
    sword.takeDamage(20);
    expect(sword.durability).toBe(480);
    sword.takeDamage(100);
    expect(sword.durability).toBe(380);

    let bow = new Bow();
    expect(bow.range).toBe(3);
    bow.takeDamage(10);
    expect(bow.durability).toBe(190);
  });

  test('нож и посох', () => {
    let knife = new Knife();
    let staff = new Staff();
    expect([knife.name, knife.attack, knife.durability, knife.range]).toEqual(['Нож', 5, 300, 1]);
    expect([staff.name, staff.attack, staff.durability, staff.range]).toEqual(['Посох', 8, 300, 2]);
  });

  test('улучшенное оружие наследует свойства родителя', () => {
    let longBow = new LongBow();
    expect(longBow).toBeInstanceOf(Bow);
    expect([longBow.name, longBow.attack, longBow.durability, longBow.range]).toEqual(['Длинный лук', 15, 200, 4]);

    let axe = new Axe();
    expect(axe).toBeInstanceOf(Sword);
    expect([axe.name, axe.attack, axe.durability, axe.initDurability, axe.range]).toEqual(['Секира', 27, 800, 800, 1]);

    let stormStaff = new StormStaff();
    expect(stormStaff).toBeInstanceOf(Staff);
    expect([stormStaff.name, stormStaff.attack, stormStaff.durability, stormStaff.range]).toEqual(['Посох Бури', 10, 300, 3]);
  });
});
