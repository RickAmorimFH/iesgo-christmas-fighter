import json

from playwright.sync_api import sync_playwright

from browser_support import CAPTURE_FIGHT, ROOT, browser_options, button, enter_arena, static_site


COMBAT_CHECKS = """() => {
    const checks = [];
    const assert = (name, ok) => {
        if (!ok) throw new Error(name);
        checks.push(name);
    };
    const step = (fight, seconds) => {
        for (let t = 0; t < seconds; t += 1 / 120) fight.update(1 / 120);
    };
    const setup = (stage = 0) => {
        const fight = new CF.Combat(stage, 1000, () => .99);
        fight.ready = 0;
        fight.e.decision = 9999;
        fight.p.x = 500;
        fight.e.x = 600;
        return fight;
    };

    let g = setup();
    g.key('KeyJ');
    step(g, .18);
    assert('soco rápido causa 57 de dano', g.e.hp === 943);

    g = setup();
    g.keys.add('KeyS');
    g.key('KeyJ');
    step(g, .3);
    assert('S + J causa 112 de dano', g.e.hp === 888);

    g = setup();
    g.key('KeyK');
    step(g, .25);
    assert('chute causa 86 de dano', g.e.hp === 914);

    for (const key of ['KeyJ', 'KeyK']) {
        g = setup();
        g.p.y = CF.cfg.floor - 105;
        g.key(key);
        assert(key + ' no ar seleciona ataque aéreo', g.p.attack.kind === 'air');
        step(g, .2);
        assert(key + ' no ar causa 90 de dano', g.e.hp === 910);
    }

    g = setup();
    g.e.block = true;
    g.key('KeyJ');
    step(g, .2);
    assert('defesa reduz dano a 17%, arredondado', g.e.hp === 990);

    g = setup();
    g.e.x = 584;
    g.e.block = true;
    g.key('KeyU');
    step(g, .22);
    assert('agarrão ignora defesa e arremessa', g.e.hp === 885 && g.e.vy < 0 && g.e.x > 650);

    g = setup();
    g.e.x = 640;
    g.key('KeyJ');
    step(g, .2);
    assert('soco fora do alcance não acerta', g.e.hp === 1000);

    g = setup();
    g.p.energy = 100;
    g.keys.add('KeyS');
    g.key('KeyL');
    step(g, 1.3);
    assert('supremo tem três impactos e custa 100 EX',
        g.hits === 3 && g.e.hp === 680 && g.p.energy < 2);

    g = setup();
    g.p.energy = 50;
    g.e.x = 800;
    g.key('KeyL');
    assert('especial custa 35 EX', g.p.energy === 15);
    step(g, 1);
    assert('projétil causa 175 de dano', g.e.hp === 825);

    for (const stage of [2, 3]) {
        g = setup(stage);
        g.e.hp = stage === 2 ? 600 : 690;
        step(g, .008);
        assert('pendrive ativa com quatro segundos na fase ' + stage, g.e.vulnerable === 4);
        const hp = g.e.hp;
        g.key('KeyJ');
        step(g, .2);
        assert('chefão vulnerável recebe dano na fase ' + stage,
            g.e.hp === hp - 57 && !g.e.block && !g.e.attack);
        step(g, 3.7);
        assert('pendrive ainda abre oportunidade na fase ' + stage, g.e.vulnerable > 0);
        step(g, .14);
        assert('pendrive termina na fase ' + stage, g.e.vulnerable === 0);
    }

    g = setup(2);
    g.e.hp = 650;
    step(g, .02);
    assert('primeiro limiar de Sandir é 63%', g.e.vulnerable === 0);
    g.e.hp = 630;
    step(g, .02);
    assert('primeiro limiar de Sandir dispara em 63%', g.e.vulnerable > 3.9);
    step(g, 4.1);
    g.e.hp = 300;
    step(g, .02);
    assert('segunda janela de Sandir em 30%', g.e.vulnerable > 3.9);

    for (const [player, enemy, outcome] of [[1000, 800, 'win'], [800, 1000, 'loss'], [800, 800, 'loss']]) {
        g = setup();
        g.time = .01;
        g.p.hp = player;
        g.e.hp = enemy;
        step(g, .05);
        assert('resultado por tempo ' + [player, enemy, outcome], g.done === outcome);
    }

    g = setup();
    g.e.hp = 10;
    g.key('KeyJ');
    step(g, .2);
    assert('KO vitória', g.done === 'win');
    g = setup();
    g.p.hp = 10;
    g.start(g.e, 'jab');
    step(g, .2);
    assert('KO derrota', g.done === 'loss');
    g = setup(3);
    assert('Super Sandir tem 1450 HP', g.e.hp === 1450);
    g.start(g.e, 'overload');
    step(g, 1.04);
    assert('Overclock dispara três projéteis', g.e.attack.hits === 3);

    g = setup();
    g.key('KeyD');
    step(g, .1);
    g.key('KeyD');
    assert('esquiva com toque duplo', g.p.dodge > 0);

    g = setup();
    g.key('KeyJ');
    step(g, .3);
    g.key('KeyK');
    step(g, .4);
    assert('combo J + K encadeado', g.p.combo === 2);
    return checks;
}"""


def keyboard_checks(page):
    enter_arena(page)
    page.evaluate("testFight.e.decision = 9999")
    before = page.evaluate("testFight.p.x")
    page.evaluate("""() => {
        for (const code of ['KeyA', 'KeyD']) dispatchEvent(new KeyboardEvent('keydown', {code}));
    }""")
    page.wait_for_timeout(125)
    assert page.evaluate("testFight.p.x") == before
    page.keyboard.up('a')
    page.wait_for_function("testFight.p.x > 345")
    page.keyboard.up('d')
    page.keyboard.down('a')
    page.wait_for_function("testFight.p.x < 338")
    page.keyboard.up('a')
    page.wait_for_function("testFight.can(testFight.p)")
    page.keyboard.press('w')
    page.wait_for_function("testFight.p.y < CF.cfg.floor - 20")
    page.wait_for_function("testFight.p.y === CF.cfg.floor")
    page.keyboard.down('s')
    page.wait_for_function("testFight.p.crouch")
    page.keyboard.press('j')
    page.wait_for_function("testFight.p.attack?.kind === 'heavy'")
    page.keyboard.up('s')
    page.wait_for_function("!testFight.p.attack")
    page.keyboard.down('Space')
    page.wait_for_function("testFight.p.block")
    page.keyboard.press('Escape')
    time = page.evaluate('CF.inspect().combat.time')
    page.wait_for_timeout(250)
    assert page.evaluate('CF.inspect().combat.time') == time
    page.keyboard.up('Space')
    button(page, 'CONTINUAR').click()
    page.wait_for_function('(time) => testFight.time < time', arg=time)
    assert page.evaluate('!testFight.p.block')


if __name__ == '__main__':
    with sync_playwright() as playwright, static_site() as address:
        browser = playwright.chromium.launch(**browser_options())
        page = browser.new_page(viewport={'width': 1440, 'height': 900})
        page.add_init_script(CAPTURE_FIGHT)
        errors, requests, request_errors = [], [], []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('request', lambda request: requests.append(request.url))
        page.on('requestfailed', lambda request: request_errors.append(request.url))
        page.on('response', lambda response: request_errors.append(response.url) if not response.ok else None)
        page.goto(address)
        keyboard_checks(page)
        combat = page.evaluate(COMBAT_CHECKS)
        assert all(url.startswith(address) for url in requests), requests
        assert not request_errors, request_errors

        standalone = browser.new_page()
        standalone.on('pageerror', lambda error: errors.append(str(error)))
        standalone.goto((ROOT / 'jogar.html').as_uri())
        enter_arena(standalone)
        standalone.keyboard.press('Escape')
        assert button(standalone, 'CONTINUAR').is_visible()

        narrow = browser.new_page(viewport={'width': 390, 'height': 740})
        narrow.on('pageerror', lambda error: errors.append(str(error)))
        narrow.goto(address)
        start = button(narrow, 'INICIAR CAMPANHA')
        assert start.bounding_box()['height'] >= 24
        assert narrow.evaluate('document.documentElement.scrollWidth <= innerWidth')
        start.click()
        assert button(narrow, 'ENTRAR NA ARENA').is_visible()
        browser.close()
        assert not errors, errors
        print(json.dumps({
            'browser': ['static prefix', 'offline standalone', '390 px menu', 'A + D neutral', 'A / D / W / S',
                        'S + J', 'Space', 'Esc, pause and resume'],
            'combat': combat,
            'page_errors': errors
        }, ensure_ascii=True))
