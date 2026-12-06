import React, { Suspense, lazy } from 'react';

const AdminLoginModal = lazy(() => import('../admin/AdminLoginModal'));
const ProductDetailModal = lazy(() => import('../catalog/ProductDetailModal'));
const FullStoryModal = lazy(() => import('../home/FullStoryModal'));
const CheckoutModal = lazy(() => import('../checkout/CheckoutModal'));
const OrderTrackingModal = lazy(() => import('./OrderTrackingModal'));
const InfoModal = lazy(() => import('./InfoModal'));

export const StoreModals = ({
  isCheckoutOpen,
  setIsCheckoutOpen,
  isDetailModalOpen,
  setIsDetailModalOpen,
  selectedDetailProduct,
  handleSelectProduct,
  isTrackingModalOpen,
  setIsTrackingModalOpen,
  infoModalTopic,
  setInfoModalTopic,
  isFullStoryOpen,
  setIsFullStoryOpen,
  ourStory,
  isLoginModalOpen,
  setIsLoginModalOpen,
  setAuthUser,
  handleOpenAdminPanel,
  storeSettings,
  activeLegalPolicies
}) => (
  <>
    <Suspense fallback={null}>
      {isCheckoutOpen && (
        <CheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          storeSettings={storeSettings}
          legalPolicies={activeLegalPolicies}
          onOpenLegalDoc={setInfoModalTopic}
        />
      )}
    </Suspense>

    <Suspense fallback={null}>
      {isDetailModalOpen && (
        <ProductDetailModal
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            if (
              typeof window !== 'undefined' &&
              (window.location.pathname.toLowerCase().startsWith('/producto/') ||
                window.location.hash.startsWith('#producto-') ||
                new URLSearchParams(window.location.search).has('producto'))
            ) {
              window.history.pushState(null, '', '/');
            }
          }}
          product={selectedDetailProduct}
          storeSettings={storeSettings}
          legalPolicies={activeLegalPolicies}
          onOpenLegalDoc={setInfoModalTopic}
          onSelectRelated={(p) => handleSelectProduct(p)}
          onBuyNow={() => setIsCheckoutOpen(true)}
        />
      )}
    </Suspense>

    <Suspense fallback={null}>
      {isTrackingModalOpen && (
        <OrderTrackingModal
          isOpen={isTrackingModalOpen}
          onClose={() => {
            setIsTrackingModalOpen(false);
            if (window.location.hash === '#seguimiento') {
              window.history.pushState(null, '', window.location.pathname);
            }
          }}
        />
      )}
    </Suspense>

    <Suspense fallback={null}>
      {infoModalTopic && (
        <InfoModal
          isOpen={!!infoModalTopic}
          topic={infoModalTopic}
          storeSettings={storeSettings}
          legalPolicies={activeLegalPolicies}
          onClose={() => {
            setInfoModalTopic(null);
            if (
              ['#envios', '#faq', '#terminos', '#privacidad', '#reembolsos', '#cookies'].includes(
                window.location.hash
              )
            ) {
              window.history.pushState(null, '', window.location.pathname);
            }
          }}
        />
      )}
    </Suspense>

    <Suspense fallback={null}>
      {isFullStoryOpen && (
        <FullStoryModal
          isOpen={isFullStoryOpen}
          onClose={() => setIsFullStoryOpen(false)}
          storyData={ourStory}
        />
      )}
    </Suspense>

    <Suspense fallback={null}>
      {isLoginModalOpen && (
        <AdminLoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onLoginSuccess={(user) => {
            setAuthUser(user);
            if (user.role === 'ADMIN' || user.role === 'STAFF') {
              handleOpenAdminPanel();
            }
          }}
        />
      )}
    </Suspense>
  </>
);

export default StoreModals;
