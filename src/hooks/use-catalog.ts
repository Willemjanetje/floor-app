import { useCallback, useEffect, useState } from 'react';

import { toUserMessage } from '@/lib/app-error';
import { loadCatalog } from '@/services/retailers/demo-provider';
import type { Product } from '@/types/product';

export function useCatalog() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let alive = true;
    loadCatalog()
      .then((list) => {
        if (alive) setProducts(list);
      })
      .catch((caught: unknown) => {
        if (!alive) return;
        setProducts([]);
        setError(toUserMessage(caught));
      });
    return () => {
      alive = false;
    };
  }, [nonce]);

  const reload = useCallback(() => {
    setError(null);
    setProducts(null);
    setNonce((value) => value + 1);
  }, []);

  return { products, error, reload, loading: products === null && error === null };
}
