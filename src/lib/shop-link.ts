export const DEMO_SHOP_TITLE = 'Demoproduct';

export const DEMO_SHOP_BODY =
  'Dit is geen echte winkel. Er is nog geen officiële winkel gekoppeld, dus je kunt hier niets kopen.';

export type ShopLinkProduct = {
  isDemo: boolean;
  productUrl: string | null;
};

export type ShopLinkAction = { kind: 'open'; url: string } | { kind: 'demo' };

export function shopLinkAction(product: ShopLinkProduct): ShopLinkAction {
  const url = product.productUrl?.trim() ?? '';
  if (!product.isDemo && url.toLowerCase().startsWith('https://')) {
    return { kind: 'open', url };
  }
  return { kind: 'demo' };
}

export function openShopLink(
  product: ShopLinkProduct,
  deps: {
    alert: (title: string, body: string) => void;
    openUrl: (url: string) => void;
  },
): void {
  const action = shopLinkAction(product);
  if (action.kind === 'open') {
    deps.openUrl(action.url);
    return;
  }
  deps.alert(DEMO_SHOP_TITLE, DEMO_SHOP_BODY);
}
