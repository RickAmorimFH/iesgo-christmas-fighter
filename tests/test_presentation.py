import json

from playwright.sync_api import sync_playwright

from browser_support import CAPTURE_FIGHT, ROOT, browser_options, button, static_site


SPEECH_FIXTURE = """
const speechState = {
    voices: [
        {name: 'Maria', localService: true, lang: 'pt-BR'},
        {name: 'Antônio', localService: true, lang: 'pt-BR'},
        {name: 'Duarte', localService: true, lang: 'pt-PT'},
        {name: 'Ricardo', localService: false, lang: 'pt-BR'}
    ],
    calls: [],
    active: null,
    cancelCount: 0,
    finish() {
        const utterance = this.active;
        this.active = null;
        utterance.onend();
    }
};
window.testSpeech = speechState;
window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
Object.defineProperty(window, 'speechSynthesis', {value: {
    getVoices: () => speechState.voices,
    speak(utterance) {
        if (speechState.active) throw new Error('Overlapping utterances');
        speechState.active = utterance;
        speechState.calls.push(utterance);
        utterance.onstart();
    },
    cancel() {
        speechState.active = null;
        speechState.cancelCount++;
    }
}});
"""

ART_CHECKS = """() => {
    const checks = [];
    const assert = (name, ok) => {
        if (!ok) throw new Error(name);
        checks.push(name);
    };
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    const frame = (fighter, crop) => {
        ctx.clearRect(0, 0, 1280, 720);
        CF.art.fighter(ctx, fighter, .4);
        return ctx.getImageData(...crop).data;
    };
    const changed = (a, b) => a.some((value, index) => value !== b[index]);
    const nath = new CF.Fighter('nath', 550);
    const face = [480, 315, 150, 130];
    const healthy = frame(nath, face);
    nath.hp = 100;
    assert('low HP changes facial expression', changed(healthy, frame(nath, face)));
    nath.hp = 1000;
    const body = [460, 405, 290, 200];
    const stance = frame(nath, body);
    const move = CF.moves.kick;
    nath.attack = { kind: 'kick', move, t: move.wind + .01, total: move.wind + move.active + move.rec };
    assert('kick has a distinct pose', changed(stance, frame(nath, body)));
    nath.attack = null;
    nath.victory = true;
    assert('victory has a distinct pose', changed(stance, frame(nath, body)));

    const translations = [], labels = [], scale = [], fills = [];
    const capture = (method, record) => {
        const original = ctx[method].bind(ctx);
        ctx[method] = (...args) => {
            record(args);
            return original(...args);
        };
    };
    capture('translate', args => translations.push(args));
    capture('strokeText', args => labels.push(args[0]));
    capture('scale', args => scale.push(args[0]));
    capture('fillRect', () => fills.push(ctx.fillStyle));
    const setup = stage => {
        const fight = new CF.Combat(stage, 1000, () => .99);
        fight.ready = 0;
        fight.e.decision = 9999;
        fight.p.x = 500;
        fight.e.x = 600;
        return fight;
    };
    const paint = fight => {
        translations.length = labels.length = scale.length = fills.length = 0;
        CF.art.render(ctx, fight, 1);
    };

    const audio = CF.audio.fx;
    const speech = CF.audio.say;
    const hits = [];
    let fight;
    CF.audio.fx = name => hits.push({name, hp: fight?.e.hp});
    CF.audio.say = () => {};
    try {
        fight = setup(0);
        fight.start(fight.p, 'jab');
        fight.update(.09);
        assert('no impact sound during preparation', !hits.length && fight.e.hp === 1000);
        fight.update(.02);
        assert('jab impact sound and damage share one combat tick', hits[0].name === 'jab' && hits[0].hp === 943);
        fight.p.x += 7;
        const timer = fight.time;
        CF.art.update(fight, .01);
        fight.update(.01);
        paint(fight);
        assert('hit stop holds rendered pose while the clock advances',
            translations.some(([x, y]) => x === 500 && y === CF.cfg.floor) && fight.time < timer);
        CF.art.update(fight, .12);
        paint(fight);
        assert('held pose gives way to current position',
            translations.some(([x, y]) => x === 507 && y === CF.cfg.floor));

        for (const [stage, kind] of [[0, 'special'], [1, 'special'], [2, 'wave'], [3, 'overload']]) {
            fight = setup(stage);
            fight.e.energy = 70;
            fight.start(fight.e, kind);
            CF.art.update(fight, .25);
            paint(fight);
            assert('cinematic title and zoom ' + fight.def.id,
                labels.includes(fight.def.special) && scale[0] > 1);
            fight.reducedEffects = true;
            paint(fight);
            assert('reduced effects keep title without zoom ' + fight.def.id,
                labels.includes(fight.def.special) && scale[0] === 1);
        }
        fight = setup(0);
        fight.p.energy = 100;
        fight.start(fight.p, 'ultimate');
        CF.art.update(fight, .3);
        paint(fight);
        assert('Fúria Acadêmica title rendered', labels.some(label => label.startsWith('FÚRIA ACADÊMICA')));
        CF.art.update(fight, 1.5);
        paint(fight);
        assert('cinematic returns to neutral', !labels.length && scale[0] === 1);

        fight = setup(2);
        fight.e.hp = 600;
        fight.update(.01);
        CF.art.update(fight, .02);
        paint(fight);
        assert('pendrive starts out of sight', !fills.includes('#dba93f'));
        for (let i = 0; i < 30; i++) {
            fight.update(.03);
            CF.art.update(fight, .03);
        }
        paint(fight);
        assert('gold pendrive visible during vulnerability', fills.includes('#dba93f') && fight.e.vulnerable > 0);
        for (let i = 0; i < 120; i++) {
            fight.update(.03);
            CF.art.update(fight, .03);
        }
        paint(fight);
        assert('pendrive disappears after vulnerability', !fills.includes('#dba93f') && fight.e.vulnerable === 0);
    } finally {
        CF.audio.fx = audio;
        CF.audio.say = speech;
    }
    return checks;
}"""


def audio_checks(page):
    button(page, 'INICIAR CAMPANHA').click()
    page.wait_for_function("CF.audio.ctx?.state === 'running'")
    base = page.evaluate('CF.audio.settings.music')
    button(page, 'OUVIR DIÁLOGO').click()
    assert page.evaluate("testSpeech.calls.length === 1 && testSpeech.active.voice.name === 'Antônio'")
    assert page.evaluate("testSpeech.active.text.startsWith('Rô! Rô! Rô!')")
    assert 'PAPAI NOEL' in page.locator('.speaking').inner_text()
    page.wait_for_function("(base) => CF.audio.buses.music.gain.value < base * .5", arg=base)
    page.evaluate("CF.audio.say('Golpe concorrente', {id: 'nath', priority: 'special'})")
    assert page.evaluate("testSpeech.calls.length === 1")

    page.evaluate("testSpeech.finish()")
    page.wait_for_function("testSpeech.calls.length === 2")
    assert page.evaluate("""testSpeech.active.voice.name === 'Maria' &&
        testSpeech.calls[0].pitch < testSpeech.calls[1].pitch &&
        testSpeech.calls[0].rate < testSpeech.calls[1].rate""")
    assert 'NATH' in page.locator('.speaking').inner_text()
    button(page, 'ENTRAR NA ARENA').click()
    assert page.evaluate("!testSpeech.active && testSpeech.cancelCount === 1")
    page.wait_for_function("(base) => CF.audio.buses.music.gain.value > base * .9", arg=base)


def input_checks(page):
    page.wait_for_function("testFight.ready === 0")
    page.evaluate("""() => {
        testFight.e.decision = 9999;
        testFight.e.aiMove = 0;
        for (const code of ['KeyJ', 'KeyS']) dispatchEvent(new KeyboardEvent('keydown', {code}));
    }""")
    page.wait_for_function("testFight.history[0]?.kind === 'heavy'")
    page.evaluate("""() => {
        dispatchEvent(new KeyboardEvent('keyup', {code: 'KeyS'}));
        dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyJ', repeat: true}));
    }""")
    page.wait_for_function("!testFight.p.attack")
    page.evaluate("""() => dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyJ', repeat: true}))""")
    page.wait_for_timeout(100)
    assert page.evaluate("testFight.history.length === 1")
    page.evaluate("""() => {
        dispatchEvent(new KeyboardEvent('keyup', {code: 'KeyJ'}));
        dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyD'}));
        dispatchEvent(new KeyboardEvent('blur'));
    }""")
    assert page.evaluate("CF.inspect().paused && testFight.keys.size === 0 && !testFight.p.buffer")
    button(page, 'CONTINUAR').click()
    pos = page.evaluate("testFight.p.x")
    page.wait_for_timeout(150)
    assert page.evaluate("testFight.p.x") == pos


def preference_and_fallback(page):
    page.keyboard.press('Escape')
    button(page, 'MENU PRINCIPAL').click()
    button(page, 'ÁUDIO E CRÉDITOS').click()
    page.locator('#reduced-effects').check()
    assert page.evaluate("CF.inspect().reducedEffects")
    for channel, value in [('music', .1), ('fx', .2), ('voice', .3)]:
        page.locator(f'#vol-{channel}').evaluate("""(slider, value) => {
            slider.value = value;
            slider.dispatchEvent(new Event('input', {bubbles: true}));
        }""", value)
    page.reload()
    page.evaluate('CF.voiceClips = null')
    assert page.evaluate("CF.inspect().reducedEffects && CF.audio.settings.music === .1 && "
                         "CF.audio.settings.fx === .2 && CF.audio.settings.voice === .3")
    page.evaluate("testSpeech.voices = testSpeech.voices.filter(voice => !voice.localService)")
    button(page, 'INICIAR CAMPANHA').click()
    button(page, 'OUVIR DIÁLOGO').click()
    assert 'recuperação!' in page.locator('[data-spoken-line]').first.inner_text()
    assert page.evaluate("testSpeech.calls.length === 0")
    button(page, 'PULAR / LUTAR').click()
    page.wait_for_function("testFight.ready === 0 && testFight.reducedEffects")


def bundled_audio(browser, errors):
    page = browser.new_page()
    page.add_init_script(SPEECH_FIXTURE)
    page.add_init_script("""
        window.clipPlayback = [];
        const start = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function (...args) {
            if (this.buffer.duration > .7) {
                const played = {duration: this.buffer.duration, ended: false};
                clipPlayback.push(played);
                this.addEventListener('ended', () => { played.ended = true; });
            }
            return start.apply(this, args);
        };
    """)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto((ROOT / 'jogar.html').as_uri())
    page.context.set_offline(True)
    assert page.evaluate('Object.values(CF.voiceClips).flatMap(Object.values).length === 21')
    button(page, 'INICIAR CAMPANHA').click()
    button(page, 'OUVIR DIÁLOGO').click()
    page.wait_for_function("clipPlayback.length === 1 && document.querySelector('.speaking')")
    assert 'PAPAI NOEL' in page.locator('.speaking').inner_text()
    assert page.evaluate('testSpeech.calls.length === 0')
    page.wait_for_function("clipPlayback.length === 2")
    assert 'NATH' in page.locator('.speaking').inner_text()
    button(page, 'ENTRAR NA ARENA').click()
    page.wait_for_function('clipPlayback[1].ended')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as playwright, static_site() as address:
        browser = playwright.chromium.launch(**browser_options())
        page = browser.new_page()
        page.add_init_script(CAPTURE_FIGHT)
        page.add_init_script(SPEECH_FIXTURE)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(address)
        page.evaluate('CF.voiceClips = null')
        audio_checks(page)
        input_checks(page)
        preference_and_fallback(page)
        art = page.evaluate(ART_CHECKS)
        page.close()
        bundled_audio(browser, errors)
        browser.close()
        assert not errors, errors
        print(json.dumps({
            'audio': ['PT-BR local voice profiles', 'sequential dialogue and caption highlighting',
                      'priority, music ducking and restoration', 'scene skip cancels playback',
                      'caption fallback when local TTS unavailable',
                      'bundled MP3 playback is sequenced and interrupted offline'],
            'input': ['reverse-order S + J in one physics step', 'ignore duplicate key repeat',
                      'blur pauses and clears pressed and pending commands'],
            'preferences': ['separate volumes and reduced effects persisted'],
            'render_and_sync': art,
            'page_errors': errors
        }))
