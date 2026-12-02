import assert from 'node:assert/strict';
import test from 'node:test';

import { DEMO_SHOP_BODY, DEMO_SHOP_TITLE, openShopLink, shopLinkAction } from './shop-link';

test('a real https link is the page to open', () => {
  assert.deepEqual(
    shopLinkAction({ isDemo: false, productUrl: '  https://winkel.example/vloer  ' }),
    { kind: 'open', url: 'https://winkel.example/vloer' },
  );
});

test('a demo product never opens a link', () => {
  assert.deepEqual(shopLinkAction({ isDemo: true, productUrl: 'https://winkel.example/vloer' }), {
    kind: 'demo',
  });
  assert.deepEqual(shopLinkAction({ isDemo: true, productUrl: null }), { kind: 'demo' });
});

test('a missing or non-https link stays a demo message', () => {
  assert.deepEqual(shopLinkAction({ isDemo: false, productUrl: null }), { kind: 'demo' });
  assert.deepEqual(shopLinkAction({ isDemo: false, productUrl: 'http://winkel.example/vloer' }), {
    kind: 'demo',
  });
});

test('opening a shop either follows the https link or shows the demo message', () => {
  const opened: string[] = [];
  const alerts: string[] = [];
  const deps = {
    alert: (title: string, body: string) => {
      alerts.push(`${title}: ${body}`);
    },
    openUrl: (url: string) => {
      opened.push(url);
    },
  };

  openShopLink({ isDemo: false, productUrl: 'https://winkel.example/vloer' }, deps);
  openShopLink({ isDemo: true, productUrl: null }, deps);

  assert.deepEqual(opened, ['https://winkel.example/vloer']);
  assert.deepEqual(alerts, [`${DEMO_SHOP_TITLE}: ${DEMO_SHOP_BODY}`]);
});
