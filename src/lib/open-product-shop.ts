import { Alert, Linking, Platform } from 'react-native';

import { openShopLink, type ShopLinkProduct } from '@/lib/shop-link';

function showShopMessage(title: string, body: string): void {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${body}`);
    return;
  }
  Alert.alert(title, body);
}

export function openProductShop(product: ShopLinkProduct): void {
  openShopLink(product, {
    alert: showShopMessage,
    openUrl: (url) => {
      void Linking.openURL(url);
    },
  });
}
