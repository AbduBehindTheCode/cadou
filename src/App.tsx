import { FormEvent, useEffect, useState } from 'react';
import type { Product } from './data/sampleData';
import { supabase } from './lib/supabase';

type ReservationState = {
  productId: string | null;
  reserverName: string;
  message: string;
};

const HIDDEN_DELIVERY_NOTES = new Set([
  'livraison à la maison',
  'pratique pour le voyage',
  'pour la maison',
]);

const DELIVERY_META: Record<
  Product['delivery_type'],
  { label: string; explanation: string; tone: 'pink' | 'peach' | 'lavender' | 'neutral' }
> = {
  small_travel_item: {
    label: 'Dans nos bagages jusqu’à Vienne',
    explanation: 'Comme ce petit article se transporte facilement, nous le rapporterons avec nous de Tunisie à Vienne.',
    tone: 'pink',
  },
  large_home_delivery: {
    label: 'Livraison à Vienne',
    explanation: 'Comme cet article est encombrant, le plus simple est de le faire livrer directement chez nous à Vienne.',
    tone: 'peach',
  },
  europe_only: {
    label: 'Disponibilité Europe',
    explanation: 'Cet article est plus facile à trouver ou à acheter en Europe.',
    tone: 'lavender',
  },
  general: {
    label: 'À voir',
    explanation: 'Nous verrons ensemble la meilleure façon de nous procurer cet article.',
    tone: 'neutral',
  },
};

const PRODUCT_ORDER = new Map<string, number>([
  [
    'https://www.vertbaudet.at/fu-sack-fur-kinderwagen-babyschale-wetterfest-nachtblau.htm?ProductId=703210193&FiltreCouleur=6399',
    0,
  ],
  [
    'https://de.momcozy.com/products/ergonomic-cozy-and-lightweight-baby-carrier?variant=49682118639856',
    1,
  ],
  ['https://de.momcozy.com/products/momcozy-electric-baby-nail-file', 2],
  ['https://www.babymarkt.com/at/p/chicco-3-tlg-mahlzeiten-set-silikon-rosa-8450544/', 3],
  [
    'https://www.chicco.de/produkte/schwangerschaft-und-geburt/geburt/mobiles/next2dreams-mobile-nachtlicht-musik-baby-8058664089789-00007627100000.html',
    4,
  ],
]);

const DADDY_BIRTHDAY_GIFTS = [
  {
    image: '/dad-phone.jpg',
    category: 'Une belle surprise',
    name: 'Samsung Galaxy S26 Ultra',
    note: 'Capture des photos très nettes.',
    url: 'https://www.mediamarkt.at/de/product/_samsung-galaxy-s26-ultra-512-gb-black-dual-sim-2066029.html',
  },
  {
    image: '/dad-flight.jpg',
    category: 'Un voyage à rêver',
    name: 'Vol Vienne – New York',
    note: 'Voyager vers New York.',
    url: 'https://www.austrian.com/lhg/at/en/o-d/cy-cy/vienna-new-york',
  },
  {
    image: '/dad-bike.jpg',
    category: 'Pour prendre la route',
    name: 'Vélo électrique KTM Macina Tour CX 510',
    note: 'Parcourir la ville sans effort.',
    url: 'https://rebike.at/products/ktm-macina-tour-cx-510-trekking-e-bike-309894',
  },
];

function getProductImageUrl(imageUrl: string): string {
  if (/^(https?:)?\/\//i.test(imageUrl) || imageUrl.startsWith('data:')) {
    return imageUrl;
  }

  const basePath = import.meta.env.BASE_URL;
  const cleanBasePath = basePath.replace(/^\/+|\/+$/g, '');
  const cleanImagePath = imageUrl.replace(/^\/+/, '');
  const relativeImagePath = cleanImagePath.startsWith(`${cleanBasePath}/`)
    ? cleanImagePath.slice(cleanBasePath.length + 1)
    : cleanImagePath;

  return `${basePath}${relativeImagePath}`;
}

async function loadProducts(): Promise<Product[]> {
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase.from('products').select('*').order('created_at', {
    ascending: true,
  });

  if (error) {
    console.error(error);
    return [];
  }

  const deliveryNotes: Record<Product['delivery_type'], string> = {
    small_travel_item:
      'Petit article facile à transporter dans nos bagages.',
    large_home_delivery:
      'Article encombrant, plus simple à livrer directement chez nous à Vienne.',
    europe_only:
      'Cet article est plus facile à trouver ou à acheter en Europe.',
    general:
      'Nous verrons ensemble la meilleure façon de nous procurer cet article.',
  };

  return (data ?? [])
    .map((product) => ({
      ...(product as Product),
      delivery_note:
        (product as Product).delivery_note || deliveryNotes[(product as Product).delivery_type],
    }))
    .sort(
      (a, b) =>
        (PRODUCT_ORDER.get(a.product_url) ?? PRODUCT_ORDER.size) -
        (PRODUCT_ORDER.get(b.product_url) ?? PRODUCT_ORDER.size),
    );
}

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productLinkPreview, setProductLinkPreview] = useState<Product | null>(null);
  const [reserveState, setReserveState] = useState<ReservationState>({
    productId: null,
    reserverName: '',
    message: '',
  });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [deliveryInfo, setDeliveryInfo] = useState<string | null>(null);
  const [reservationThanks, setReservationThanks] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadingStartedAt = Date.now();
    let loadingTimer: ReturnType<typeof setTimeout>;

    setIsLoading(true);

    loadProducts().then((loadedProducts) => {
      if (!active) {
        return;
      }
      setProducts(loadedProducts);

      const remainingLoadingTime = Math.max(0, 5000 - (Date.now() - loadingStartedAt));
      loadingTimer = setTimeout(() => {
        if (active) {
          setIsLoading(false);
        }
      }, remainingLoadingTime);
    });

    return () => {
      active = false;
      clearTimeout(loadingTimer);
    };
  }, []);

  const handleReserveClick = (product: Product) => {
    if (product.status === 'reserved') {
      return;
    }

    setReserveState({
      productId: product.id,
      reserverName: '',
      message: '',
    });
    setSuccessMessage(null);
  };

  const handleSubmitReservation = async (event: FormEvent) => {
    event.preventDefault();

    if (!reserveState.productId) {
      return;
    }

    const productToUpdate = products.find((product) => product.id === reserveState.productId);

    if (!productToUpdate || productToUpdate.status === 'reserved') {
      setSuccessMessage('Cet article a déjà été réservé.');
      return;
    }

    const reservedBy = reserveState.reserverName.trim() || 'Anonyme';
    const nextValue: Product = {
      ...productToUpdate,
      status: 'reserved',
      reserved_by: reservedBy,
      reserved_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (supabase) {
      const { error } = await supabase
        .from('products')
        .update({
          status: 'reserved',
          reserved_by: reservedBy,
          reserved_at: nextValue.reserved_at,
          updated_at: nextValue.updated_at,
        })
        .eq('id', productToUpdate.id);

      if (error) {
        console.error(error);
        setSuccessMessage('Un problème est survenu. Veuillez réessayer.');
        return;
      }
    }

    setProducts((currentProducts) =>
      currentProducts.map((product) =>
        product.id === productToUpdate.id ? nextValue : product,
      ),
    );

    const confirmationText = `“${productToUpdate.name}” a bien été réservé avec amour.`;
    setSuccessMessage(confirmationText);
    setReservationThanks(productToUpdate.name);
    setReserveState({ productId: null, reserverName: '', message: '' });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-block">
          <span className="tag">Baby Girl el 7alazouna</span>
        </div>
      </header>

      {successMessage ? (
        <div className="toast" role="status" aria-live="polite">
          {successMessage}
        </div>
      ) : null}

      {isLoading ? (
        <main className="loading-shell" aria-live="polite" aria-busy="true">
          <div className="baby-loader">
            <div className="swing-frame">
              <div className="swing-seat">
                <span className="baby-face">◡</span>
              </div>
              <div className="swing-rope rope-left" />
              <div className="swing-rope rope-right" />
            </div>
            <div className="loader-text-wrap">
              <p className="loader-label">Baby Girl 7alazouna</p>
              <h2>Un instant, bébé fait sa sélection…</h2>
              <div className="loading-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </main>
      ) : (
        <>
          <main className="product-list">
            {products.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">♡</div>
                <h2>Notre liste se prépare</h2>
                <p>Nous ajoutons les premiers petits trésors pour 7alazouna.</p>
              </div>
            ) : null}

          {products.map((product) => {
            const meta = DELIVERY_META[product.delivery_type];
            const isReserved = product.status === 'reserved';
            const shortNote = product.short_note?.trim();
            const normalizedShortNote = shortNote?.toLocaleLowerCase('fr');
            const displayShortNote =
              shortNote &&
              shortNote !== meta.label &&
              !HIDDEN_DELIVERY_NOTES.has(normalizedShortNote ?? '')
                ? shortNote
                : '';

            return (
              <article
                key={product.id}
                className={`product-card ${isReserved ? 'reserved' : 'available'}`}
              >
              <div className="image-wrap">
                <img src={getProductImageUrl(product.image_url)} alt={product.name} />
                <span className={`status-badge ${isReserved ? 'reserved' : 'available'}`}>
                  {isReserved ? 'Réservé' : 'Disponible'}
                </span>
              </div>

              <div className="card-body">
                <div className="card-header-row">
                  <h2>{product.name}</h2>
                  <button
                    type="button"
                    className="mini-info"
                    onClick={() =>
                      setDeliveryInfo((current) =>
                        current === product.id ? null : product.id,
                      )
                    }
                    aria-label={`Plus d’informations sur ${product.name}`}
                  >
                    i
                  </button>
                </div>

                {displayShortNote ? <p className="short-note">{displayShortNote}</p> : null}

                <div className={`delivery-tag ${meta.tone}`}>
                  {meta.label}
                </div>

                {deliveryInfo === product.id ? (
                  <div className="delivery-info-box">
                    <strong>Pourquoi ce mode d’arrivée ?</strong>
                    <p>{meta.explanation}</p>
                  </div>
                ) : null}

                <div className="card-actions">
                  <button
                    type="button"
                    className="shop-link"
                    onClick={() => setProductLinkPreview(product)}
                  >
                    Voir l’article
                  </button>

                  <button
                    type="button"
                    className="details-button"
                    onClick={() => setSelectedProduct(product)}
                  >
                    Détails
                  </button>

                  <button
                    type="button"
                    className="reserve-button"
                    onClick={() => handleReserveClick(product)}
                    disabled={isReserved}
                  >
                    {isReserved ? 'Déjà pris' : 'Réserver'}
                  </button>
                </div>
              </div>
            </article>
            );
            })}
          </main>

          <section className="birthday-section" aria-labelledby="birthday-title">
            <div className="birthday-heading">
              <span className="birthday-eyebrow">Une occasion spéciale</span>
              <h2 id="birthday-title">Anniversaire de papa</h2>
              <p>8 février</p>
            </div>
            <div className="birthday-gifts">
              {DADDY_BIRTHDAY_GIFTS.map((gift) => (
                <article className="birthday-gift" key={gift.name}>
                  <img
                    className="birthday-gift-image"
                    src={getProductImageUrl(gift.image)}
                    alt={gift.name}
                  />
                  <div className="birthday-gift-copy">
                    <span className="birthday-gift-category">{gift.category}</span>
                    <h3>{gift.name}</h3>
                    <p>{gift.note}</p>
                  </div>
                  <a
                    className="birthday-gift-link"
                    href={gift.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Voir ${gift.name} dans la boutique`}
                  >
                    Voir <span aria-hidden="true">↗</span>
                  </a>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {selectedProduct ? (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="close-button" onClick={() => setSelectedProduct(null)}>
              ×
            </button>
            <div className="modal-image-wrap">
              <img src={getProductImageUrl(selectedProduct.image_url)} alt={selectedProduct.name} />
            </div>
            <div className="modal-body">
              <span className={`status-badge ${selectedProduct.status === 'reserved' ? 'reserved' : 'available'}`}>
                {selectedProduct.status === 'reserved' ? 'Réservé' : 'Disponible'}
              </span>
              <h3>{selectedProduct.name}</h3>
              <p>{selectedProduct.description}</p>
              <div className={`delivery-tag ${DELIVERY_META[selectedProduct.delivery_type].tone}`}>
                {DELIVERY_META[selectedProduct.delivery_type].label}
              </div>
              <p className="delivery-explanation">
                {selectedProduct.delivery_note}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {productLinkPreview ? (
        <div className="modal-overlay" onClick={() => setProductLinkPreview(null)}>
          <section
            className="modal-card link-preview-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="link-preview-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="close-button"
              onClick={() => setProductLinkPreview(null)}
              aria-label="Fermer"
            >
              ×
            </button>
            <div className="link-preview-icon" aria-hidden="true">↗</div>
            <h3 id="link-preview-title">Un exemple, tout simplement</h3>
            <p>
              Le lien montre une idée du cadeau. Le modèle exact ou la boutique
              pourront être différents de ceux que nous choisirons.
            </p>
            <a
              className="confirm-button link-preview-action"
              href={productLinkPreview.product_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setProductLinkPreview(null)}
            >
              Voir l’exemple en boutique
            </a>
          </section>
        </div>
      ) : null}

      {reservationThanks ? (
        <div
          className="modal-overlay"
          onClick={() => setReservationThanks(null)}
        >
          <div className="modal-card success-modal" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="close-button" onClick={() => setReservationThanks(null)}>
              ×
            </button>
            <div className="success-icon">✓</div>
            <h3>Merci !</h3>
            <p className="success-message">
              {reservationThanks} a bien été réservé pour vous.
            </p>
            <p className="success-note">
              Si vous avez une question, n’hésitez pas à nous contacter.
            </p>
            <button type="button" className="confirm-button" onClick={() => setReservationThanks(null)}>
              Fermer
            </button>
          </div>
        </div>
      ) : null}

      {reserveState.productId ? (
        <div className="modal-overlay" onClick={() => setReserveState({ productId: null, reserverName: '', message: '' })}>
          <div className="modal-card reserve-modal" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="close-button"
              onClick={() => setReserveState({ productId: null, reserverName: '', message: '' })}
            >
              ×
            </button>

            <h3>Réserver ce cadeau</h3>
            <p className="reserve-intro">
              Dites-nous qui réserve cet article.
            </p>

            <form onSubmit={handleSubmitReservation}>
              <label>
                Nom
                <input
                  type="text"
                  value={reserveState.reserverName}
                  onChange={(event) =>
                    setReserveState((current) => ({
                      ...current,
                      reserverName: event.target.value,
                    }))
                  }
                  placeholder="Votre nom"
                  required
                />
              </label>

              <label>
                Message (optionnel)
                <textarea
                  value={reserveState.message}
                  onChange={(event) =>
                    setReserveState((current) => ({
                      ...current,
                      message: event.target.value,
                    }))
                  }
                  placeholder="Un petit mot pour la famille"
                  rows={3}
                />
              </label>

              <button type="submit" className="confirm-button">
                Confirmer la réservation
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default App;
