"""Sample frame intervals for an active fight. Run without other browser tests."""

import argparse
import json
from pathlib import Path
from statistics import median

from playwright.sync_api import sync_playwright

from browser_support import CAPTURE_FIGHT, ROOT, browser_options, enter_arena, static_site


FRAME_SAMPLE = """() => new Promise(resolve => {
    const fight = testFight;
    fight.p.x = 550;
    fight.e.x = 700;
    fight.p.energy = 100;
    fight.e.decision = 9999;
    fight.e.aiMove = 0;
    fight.e.attack = null;
    fight.e.block = false;
    const events = [
        [0, 'KeyS', true], [0, 'KeyL', true], [20, 'KeyL', false], [20, 'KeyS', false],
        [1900, 'KeyD', true], [2200, 'KeyD', false],
        [2350, 'KeyJ', true], [2370, 'KeyJ', false],
        [2670, 'KeyK', true], [2690, 'KeyK', false],
        [3350, 'Space', true], [4100, 'Space', false],
        [4200, 'KeyA', true], [4700, 'KeyA', false],
        [4750, 'KeyW', true], [4800, 'KeyW', false],
        [4910, 'KeyK', true], [4930, 'KeyK', false],
        [5500, 'KeyD', true], [5950, 'KeyD', false],
        [6080, 'KeyU', true], [6110, 'KeyU', false],
    ];
    const intervals = [];
    let start, previous;
    function sample(now) {
        start ??= now;
        if (previous !== undefined) intervals.push(now - previous);
        previous = now;
        const elapsed = now - start;
        while (events.length && events[0][0] <= elapsed) {
            const [, code, down] = events.shift();
            if (down && ['KeyJ', 'KeyK', 'KeyU'].includes(code)) {
                fight.e.x = fight.p.x + (code === 'KeyU' ? 84 : 100);
            }
            dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', {code}));
        }
        if (elapsed < 7400) requestAnimationFrame(sample);
        else resolve({intervals, combatSeconds: 99 - fight.time, hits: fight.hits});
    }
    requestAnimationFrame(sample);
})"""


def benchmark(browser, root):
    with static_site(root) as address:
        page = browser.new_page(viewport={'width': 1440, 'height': 900})
        page.add_init_script(CAPTURE_FIGHT)
        page.add_init_script("""window.testRandom = (() => {
            let seed = 1;
            return () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
        })()""")
        page.goto(address)
        enter_arena(page)
        page.evaluate('CF.audio.settings.voice = 0')
        result = page.evaluate(FRAME_SAMPLE)
        page.close()

    intervals = sorted(result['intervals'])
    return {
        'frames': len(intervals),
        'mean_fps': round(1000 * len(intervals) / sum(intervals), 1),
        'median_ms': round(median(intervals), 1),
        'p95_ms': round(intervals[int(.95 * (len(intervals) - 1))], 1),
        'frames_over_25_ms': sum(interval > 25 for interval in intervals),
        'combat_seconds': round(result['combatSeconds'], 2),
        'hits': result['hits'],
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--baseline', type=Path, help='Path to an extracted reference version')
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(**browser_options())
        results = {}
        if args.baseline:
            results['baseline'] = benchmark(browser, args.baseline)
        results['current'] = benchmark(browser, ROOT)
        print(json.dumps({'browser': browser.version, **results}))
        browser.close()
