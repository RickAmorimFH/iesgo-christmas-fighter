import json
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

from browser_support import CAPTURE_FIGHT, browser_options, button, static_site


def inspect(page):
    return page.evaluate('CF.inspect()')


def force_result(page, win, hp):
    page.evaluate("""([win, hp]) => {
        testFight.ready = 0;
        testFight.p.hp = win ? hp : 0;
        testFight.e.hp = win ? 0 : 1000;
        testFight.update(1 / 60);
    }""", [win, hp])
    page.wait_for_function("CF.inspect().mode === 'result'")


def run_campaign(page):
    assert button(page, 'REVANCHE / SUPER SANDIR').is_disabled()
    page.locator('#nickname').fill('QA NATH')
    button(page, 'INICIAR CAMPANHA').click()
    button(page, 'ENTRAR NA ARENA').click()
    force_result(page, True, 430)
    button(page, 'PRÓXIMA BATALHA').click()
    status = inspect(page)
    assert status['checkpoint'] == 830 and status['stage'] == 1

    button(page, 'ENTRAR NA ARENA').click()
    force_result(page, False, 0)
    button(page, 'TENTAR NOVAMENTE').click()
    status = inspect(page)
    assert status['combat']['player']['hp'] == 830
    assert status['stage'] == 1 and status['run']['losses'] == 1
    force_result(page, True, 780)
    button(page, 'PRÓXIMA BATALHA').click()
    status = inspect(page)
    assert status['checkpoint'] == 1000 and status['stage'] == 2

    button(page, 'ENTRAR NA ARENA').click()
    force_result(page, True, 510)
    button(page, 'VER RESULTADO FINAL').click()
    status = inspect(page)
    assert status['unlocked'] and status['run']['beaten'] == 3
    assert page.evaluate("CF.storage.get('ranking', [])[0].name") == 'QA NATH'

    button(page, 'SUPER SANDIR / REVANCHE').click()
    button(page, 'ACEITAR DESAFIO').click()
    button(page, 'ENTRAR NA ARENA').click()
    status = inspect(page)
    assert status['stage'] == 3 and status['combat']['enemy']['hp'] == 1450
    force_result(page, True, 250)
    button(page, 'VER RESULTADO FINAL').click()
    button(page, 'RANKING').click()
    assert page.get_by_text('QA NATH', exact=False).count() == 2
    assert page.evaluate("CF.storage.get('ranking', []).length") == 2


def verify_after_restart(page, address):
    page.goto(address)
    assert button(page, 'REVANCHE / SUPER SANDIR').is_enabled()
    button(page, 'RANKING LOCAL').click()
    assert page.get_by_text('QA NATH', exact=False).count() == 2
    button(page, 'VOLTAR').click()
    button(page, 'INICIAR CAMPANHA').click()
    assert button(page, 'PULAR / LUTAR').is_enabled()


if __name__ == '__main__':
    with sync_playwright() as playwright, static_site() as address, TemporaryDirectory() as profile:
        options = browser_options()
        errors = []
        browser = playwright.chromium.launch_persistent_context(profile, **options)
        try:
            page = browser.pages[0]
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.add_init_script(CAPTURE_FIGHT)
            page.goto(address)
            run_campaign(page)
        finally:
            browser.close()

        browser = playwright.chromium.launch_persistent_context(profile, **options)
        try:
            page = browser.pages[0]
            page.on('pageerror', lambda error: errors.append(str(error)))
            verify_after_restart(page, address)
        finally:
            browser.close()
        assert not errors, errors
        print(json.dumps({'campaign': '3 wins, defeat and retry, +400 HP capped at 1000',
                          'rematch': 'initially locked, unlocked, 1450 HP, recorded separately',
                          'storage': 'ranking, unlock and watched intro persisted across browser restart',
                          'page_errors': errors}))
